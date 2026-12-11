using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;
using Services.Notifications;
using Services.Pagination;
using System.Text.RegularExpressions;

namespace Services.Social
{
    public class SocialService : ISocialService
    {
        private const int MaxAttachmentCount = 10;
        private const long MaxAttachmentBytes = 15 * 1024 * 1024;
        private const int MaxYouTubeLinks = 2;
        private static readonly Regex UrlPattern = new(
            @"https?://[^\s<>""']+",
            RegexOptions.IgnoreCase | RegexOptions.CultureInvariant,
            TimeSpan.FromMilliseconds(250));

        private static readonly HashSet<string> AllowedAttachmentContentTypes = new(StringComparer.OrdinalIgnoreCase)
        {
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-powerpoint",
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/zip",
            "application/x-zip-compressed",
            "text/plain",
            "image/png",
            "image/jpeg",
            "image/gif",
            "image/webp",
            "video/mp4",
            "video/webm"
        };

        private readonly OneItbContext _context;
        private readonly INotificationService _notificationService;
        private readonly ILogger<SocialService> _logger;

        public SocialService(
            OneItbContext context,
            INotificationService notificationService,
            ILogger<SocialService> logger)
        {
            _context = context;
            _notificationService = notificationService;
            _logger = logger;
        }

        // Filtros y cursor -> cuenta y pagina por desplazamiento con tope de 25 -> InquiryPage
        public async Task<InquiryPage> GetInquiriesPageAsync(
            Guid? currentUserId,
            string? searchTerm,
            int? careerId,
            int[]? careerIds,
            int[]? subjectIds,
            int first,
            string? after,
            Guid? inquiryId = null,
            Guid? authorId = null,
            CancellationToken cancellationToken = default)
        {
            int pageSize = Math.Clamp(first, 1, 25);
            int offset = OffsetCursor.Decode(after);
            cancellationToken.ThrowIfCancellationRequested();

            IQueryable<Inquiry> query = BuildInquiriesQuery(
                currentUserId,
                searchTerm,
                careerId,
                careerIds,
                subjectIds,
                inquiryId,
                authorId);
            int totalCount = await query.CountAsync(cancellationToken);
            List<Inquiry> pageItems = await query
                .Skip(offset)
                .Take(pageSize + 1)
                .ToListAsync(cancellationToken);

            bool hasNextPage = pageItems.Count > pageSize;
            if (hasNextPage)
            {
                pageItems.RemoveAt(pageItems.Count - 1);
            }

            return new InquiryPage
            {
                Items = pageItems,
                HasNextPage = hasNextPage,
                NextCursor = hasNextPage ? OffsetCursor.Encode(offset + pageItems.Count) : string.Empty,
                TotalCount = totalCount
            };
        }

        // Usuario y materia -> valida permiso, alcance y contenido -> Inquiry guardada con adjuntos
        public async Task<Inquiry> AddInquiryAsync(
            Guid userId,
            int subjectId,
            string title,
            string content,
            string? fileUrl = null,
            IReadOnlyList<SocialAttachmentInput>? attachments = null,
            bool preferAttachmentCover = false,
            CancellationToken cancellationToken = default)
        {
            await EnsureUserCanCreateContentAsync(userId, "publicar", cancellationToken);
            string normalizedTitle = RequireText(title, 200, "El título");
            string normalizedContent = RequireText(content, 10000, "El contenido");
            EnsureYouTubeLinkLimit(normalizedContent);

            string role = await _context.Users
                .AsNoTracking()
                .Where(user => user.Id == userId && user.IsActive)
                .Select(user => user.Role)
                .SingleAsync(cancellationToken);

            var subjectScope = await _context.Subjects
                .AsNoTracking()
                .Where(subject => subject.Id == subjectId && subject.IsActive && subject.Career.IsActive)
                .Select(subject => new { subject.Id, subject.CareerId })
                .SingleOrDefaultAsync(cancellationToken);
            if (subjectScope is null)
                throw new InvalidOperationException("La materia seleccionada no existe o esta inactiva.");

            if (!role.Equals("Administrador", StringComparison.OrdinalIgnoreCase))
            {
                bool belongsToCareer = await _context.UserCareers
                    .AsNoTracking()
                    .AnyAsync(link => link.UserId == userId && link.CareerId == subjectScope.CareerId, cancellationToken);
                if (!belongsToCareer)
                    throw new InvalidOperationException("Solo podes publicar en materias de tus carreras.");
            }

            Guid inquiryId = Guid.NewGuid();
            List<SocialAttachment> normalizedAttachments = NormalizeAttachments(
                attachments,
                fileUrl,
                inquiryId,
                null);

            var inquiry = new Inquiry
            {
                Id = inquiryId,
                UserId = userId,
                SubjectId = subjectId,
                Title = normalizedTitle,
                Content = normalizedContent,
                FileUrl = normalizedAttachments.FirstOrDefault()?.FileUrl,
                PublishDate = DateTime.UtcNow,
                IsActive = true,
                PreferAttachmentCover = preferAttachmentCover && normalizedAttachments.Count > 0,
                Attachments = normalizedAttachments
            };

            _context.Inquiries.Add(inquiry);
            await _context.SaveChangesAsync(cancellationToken);
            return await LoadInquiryGraphAsync(inquiry.Id, cancellationToken);
        }

        // URL opcional -> valida longitud y ruta /uploads/ o Cloudinary HTTPS -> URL recortada
        private static string? NormalizeFileUrl(string? fileUrl)
        {
            if (string.IsNullOrWhiteSpace(fileUrl))
                return null;

            string normalized = fileUrl.Trim();
            if (normalized.Length > 500 ||
                normalized.Contains("..", StringComparison.Ordinal) ||
                (!normalized.StartsWith("/uploads/", StringComparison.Ordinal) &&
                 !IsAllowedCloudinaryUrl(normalized)))
            {
                throw new InvalidOperationException("La URL del archivo adjunto no es valida.");
            }

            return normalized;
        }

        // URL -> exige HTTPS absoluto y subdominio de cloudinary.com -> indicador
        private static bool IsAllowedCloudinaryUrl(string value)
        {
            return Uri.TryCreate(value, UriKind.Absolute, out Uri? parsed) &&
                parsed.Scheme == Uri.UriSchemeHttps &&
                (parsed.Host.Equals("res.cloudinary.com", StringComparison.OrdinalIgnoreCase) ||
                 parsed.Host.EndsWith(".cloudinary.com", StringComparison.OrdinalIgnoreCase));
        }

        // Adjuntos o URL previa -> valida destino único, orden y límites -> lista de SocialAttachment
        private static List<SocialAttachment> NormalizeAttachments(
            IReadOnlyList<SocialAttachmentInput>? inputs,
            string? legacyFileUrl,
            Guid? inquiryId,
            Guid? commentId)
        {
            if (inquiryId.HasValue == commentId.HasValue)
                throw new InvalidOperationException("El adjunto debe pertenecer a una publicacion o comentario.");

            IReadOnlyList<SocialAttachmentInput> normalizedInputs = inputs ?? Array.Empty<SocialAttachmentInput>();
            if (normalizedInputs.Count == 0 && !string.IsNullOrWhiteSpace(legacyFileUrl))
            {
                string normalizedLegacyUrl = NormalizeFileUrl(legacyFileUrl)!;
                normalizedInputs = new[]
                {
                    new SocialAttachmentInput(
                        normalizedLegacyUrl,
                        GetFileNameFromUrl(normalizedLegacyUrl),
                        InferLegacyContentType(normalizedLegacyUrl),
                        0,
                        0)
                };
            }

            if (normalizedInputs.Count > MaxAttachmentCount)
                throw new InvalidOperationException($"No podes adjuntar mas de {MaxAttachmentCount} archivos.");

            int[] sortOrders = normalizedInputs.Select(input => input.SortOrder).ToArray();
            if (sortOrders.Any(order => order < 0 || order >= MaxAttachmentCount) ||
                sortOrders.Distinct().Count() != sortOrders.Length)
            {
                throw new InvalidOperationException("El orden de los archivos adjuntos no es valido.");
            }

            long aggregateSize = 0;
            var urls = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var result = new List<SocialAttachment>(normalizedInputs.Count);

            foreach (SocialAttachmentInput input in normalizedInputs.OrderBy(item => item.SortOrder))
            {
                string normalizedUrl = NormalizeFileUrl(input.FileUrl)
                    ?? throw new InvalidOperationException("La URL del archivo adjunto es obligatoria.");
                if (!urls.Add(normalizedUrl))
                    throw new InvalidOperationException("No se puede adjuntar el mismo archivo mas de una vez.");

                string originalFileName = Path.GetFileName(input.OriginalFileName?.Trim()) ?? string.Empty;
                if (string.IsNullOrWhiteSpace(originalFileName) ||
                    originalFileName.Length > 255 ||
                    originalFileName.Any(char.IsControl))
                {
                    throw new InvalidOperationException("El nombre original del archivo no es valido.");
                }

                string contentType = input.ContentType?.Trim().ToLowerInvariant() ?? string.Empty;
                bool isLegacyInput = input.Size == 0 && normalizedInputs.Count == 1 && inputs is null;
                if (!isLegacyInput && !AllowedAttachmentContentTypes.Contains(contentType))
                    throw new InvalidOperationException("El tipo del archivo adjunto no esta permitido.");
                if (input.Size < 0 || input.Size > MaxAttachmentBytes || (!isLegacyInput && input.Size == 0))
                    throw new InvalidOperationException("El tamano del archivo adjunto no es valido.");

                aggregateSize = checked(aggregateSize + input.Size);
                if (aggregateSize > MaxAttachmentBytes)
                    throw new InvalidOperationException("Los archivos adjuntos superan el limite total de 15 MB.");

                result.Add(new SocialAttachment
                {
                    Id = Guid.NewGuid(),
                    InquiryId = inquiryId,
                    CommentId = commentId,
                    FileUrl = normalizedUrl,
                    OriginalFileName = originalFileName,
                    ContentType = isLegacyInput ? InferLegacyContentType(normalizedUrl) : contentType,
                    Size = input.Size,
                    SortOrder = input.SortOrder,
                    CreatedAt = DateTime.UtcNow
                });
            }

            return result;
        }

        // URL -> extrae y decodifica el nombre desde LocalPath si es absoluta -> nombre de archivo
        private static string GetFileNameFromUrl(string fileUrl)
        {
            if (Uri.TryCreate(fileUrl, UriKind.Absolute, out Uri? absolute))
                return Uri.UnescapeDataString(Path.GetFileName(absolute.LocalPath));

            return Uri.UnescapeDataString(Path.GetFileName(fileUrl));
        }

        // URL previa -> asigna MIME por extensión o usa application/octet-stream -> ContentType
        private static string InferLegacyContentType(string fileUrl)
        {
            string extension = Path.GetExtension(
                Uri.TryCreate(fileUrl, UriKind.Absolute, out Uri? absolute)
                    ? absolute.LocalPath
                    : fileUrl).ToLowerInvariant();

            return extension switch
            {
                ".pdf" => "application/pdf",
                ".png" => "image/png",
                ".jpg" or ".jpeg" => "image/jpeg",
                ".gif" => "image/gif",
                ".webp" => "image/webp",
                ".mp4" => "video/mp4",
                ".webm" => "video/webm",
                _ => "application/octet-stream"
            };
        }

        // Cambios -> exige autoría, valida contenido y reemplaza adjuntos si llegan -> Inquiry editada
        public async Task<Inquiry> EditInquiryAsync(
            Guid userId,
            Guid inquiryId,
            string newTitle,
            string newContent,
            IReadOnlyList<SocialAttachmentInput>? attachments = null,
            bool? preferAttachmentCover = null,
            CancellationToken cancellationToken = default)
        {
            Inquiry inquiry = await _context.Inquiries
                .IgnoreQueryFilters()
                .Include(item => item.Attachments)
                .SingleOrDefaultAsync(item => item.Id == inquiryId, cancellationToken)
                ?? throw new InvalidOperationException("La publicaciÃ³n no existe.");

            if (inquiry.UserId != userId)
                throw new InvalidOperationException("No tenÃ©s permisos para editar esta publicaciÃ³n.");

            if (inquiry.IsHiddenByModerator || inquiry.AppealStatus is not (null or "Approved"))
                throw new InvalidOperationException("Esta publicación solo se puede editar desde su apelación habilitada.");

            string normalizedTitle = RequireText(newTitle, 200, "El tÃ­tulo");
            string normalizedContent = RequireText(newContent, 10000, "El contenido");
            EnsureYouTubeLinkLimit(normalizedContent);

            inquiry.Title = normalizedTitle;
            inquiry.Content = normalizedContent;
            if (attachments is not null)
            {
                List<SocialAttachment> replacements = NormalizeAttachments(attachments, null, inquiry.Id, null);
                _context.SocialAttachments.RemoveRange(inquiry.Attachments);
                inquiry.Attachments = replacements;
                inquiry.FileUrl = replacements.FirstOrDefault()?.FileUrl;
            }

            if (preferAttachmentCover.HasValue)
                inquiry.PreferAttachmentCover = preferAttachmentCover.Value && inquiry.Attachments.Count > 0;

            inquiry.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
            return await LoadInquiryGraphAsync(inquiry.Id, cancellationToken);
        }

        // Contenido -> cuenta enlaces de YouTube con ID válido y rechaza más de dos -> texto admitido
        internal static void EnsureYouTubeLinkLimit(string content)
        {
            int count = 0;
            foreach (Match match in UrlPattern.Matches(content))
            {
                string candidate = match.Value.TrimEnd(')', ',', '.', '!', '?', ';', ':');
                if (!Uri.TryCreate(candidate, UriKind.Absolute, out Uri? uri))
                    continue;

                string host = uri.Host.ToLowerInvariant();
                string? videoId = null;
                if (host == "youtu.be")
                {
                    videoId = uri.AbsolutePath.Split('/', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault();
                }
                else if (host is "youtube.com" or "www.youtube.com" or "m.youtube.com")
                {
                    string[] segments = uri.AbsolutePath.Split('/', StringSplitOptions.RemoveEmptyEntries);
                    if (uri.AbsolutePath == "/watch")
                    {
                        videoId = uri.Query
                            .TrimStart('?')
                            .Split('&', StringSplitOptions.RemoveEmptyEntries)
                            .Select(part => part.Split('=', 2))
                            .Where(part => part.Length == 2 && part[0] == "v")
                            .Select(part => Uri.UnescapeDataString(part[1]))
                            .FirstOrDefault();
                    }
                    else if (segments.Length >= 2 && (segments[0] == "shorts" || segments[0] == "embed"))
                    {
                        videoId = segments[1];
                    }
                }

                if (videoId is null || videoId.Length != 11 || videoId.Any(character =>
                        !char.IsAsciiLetterOrDigit(character) && character is not '_' and not '-'))
                    continue;

                count++;
                if (count > MaxYouTubeLinks)
                    throw new InvalidOperationException("Cada publicacion admite como maximo 2 enlaces de YouTube.");
            }
        }

        // Publicación -> exige autoría y alterna IsActive para baja lógica o reactivación -> Inquiry
        public async Task<Inquiry> ToggleInquiryStatusAsync(
            Guid userId,
            Guid inquiryId,
            CancellationToken cancellationToken = default)
        {
            Inquiry inquiry = await _context.Inquiries
                .IgnoreQueryFilters()
                .SingleOrDefaultAsync(item => item.Id == inquiryId, cancellationToken)
                ?? throw new InvalidOperationException("La publicaciÃ³n no existe.");

            if (inquiry.UserId != userId)
                throw new InvalidOperationException("No tenÃ©s permisos para cambiar el estado de esta publicaciÃ³n.");

            if (inquiry.IsHiddenByModerator || inquiry.AppealStatus is not (null or "Approved"))
                throw new InvalidOperationException("Solo moderación puede cambiar el estado de esta publicación.");

            inquiry.IsActive = !inquiry.IsActive;
            inquiry.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
            return inquiry;
        }

        // Cambios -> exige autoría, valida texto y reemplaza adjuntos si llegan -> Comment editado
        public async Task<Comment> EditCommentAsync(
            Guid userId,
            Guid commentId,
            string newContent,
            IReadOnlyList<SocialAttachmentInput>? attachments = null,
            CancellationToken cancellationToken = default)
        {
            Comment comment = await _context.Comments
                .IgnoreQueryFilters()
                .Include(item => item.Attachments)
                .SingleOrDefaultAsync(item => item.Id == commentId, cancellationToken)
                ?? throw new InvalidOperationException("El comentario no existe.");

            if (comment.UserId != userId)
                throw new InvalidOperationException("No tenÃ©s permisos para editar este comentario.");

            if (comment.IsHiddenByModerator || !comment.IsActive)
                throw new InvalidOperationException("El comentario desactivado solo puede editarse mediante una apelación.");

            comment.Content = RequireText(newContent, 1000, "El comentario");
            if (attachments is not null)
            {
                List<SocialAttachment> replacements = NormalizeAttachments(attachments, null, null, comment.Id);
                _context.SocialAttachments.RemoveRange(comment.Attachments);
                comment.Attachments = replacements;
                comment.FileUrl = replacements.FirstOrDefault()?.FileUrl;
            }

            comment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
            return await LoadCommentGraphAsync(comment.Id, cancellationToken);
        }

        // Comentario -> exige autoría y alterna IsActive para baja lógica o reactivación -> Comment
        public async Task<Comment> ToggleCommentStatusAsync(
            Guid userId,
            Guid commentId,
            CancellationToken cancellationToken = default)
        {
            Comment comment = await _context.Comments
                .IgnoreQueryFilters()
                .SingleOrDefaultAsync(item => item.Id == commentId, cancellationToken)
                ?? throw new InvalidOperationException("El comentario no existe.");

            if (comment.UserId != userId)
                throw new InvalidOperationException("No tenÃ©s permisos para cambiar el estado de este comentario.");

            if (comment.IsHiddenByModerator || (!comment.IsActive &&
                comment.AppealStatus is "Pending" or "EditEnabled" or "Resubmitted" or "Rejected"))
                throw new InvalidOperationException("Moderación debe reactivar este comentario.");

            comment.IsActive = !comment.IsActive;
            comment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
            return comment;
        }

        // Hilo visible -> limita a dos niveles y avisa a autor y destinatario según el caso -> Comment
        public async Task<Comment> AddCommentAsync(
            Guid userId,
            Guid inquiryId,
            string content,
            Guid? parentCommentId,
            string? fileUrl = null,
            IReadOnlyList<SocialAttachmentInput>? attachments = null,
            Guid? replyTargetCommentId = null,
            CancellationToken cancellationToken = default)
        {
            await EnsureUserCanCreateContentAsync(userId, "comentar", cancellationToken);
            string normalizedContent = RequireText(content, 1000, "El comentario");

            Guid? inquiryOwnerId = await VisibleInquiries(_context.Inquiries.AsNoTracking(), userId)
                .Where(inquiry => inquiry.Id == inquiryId)
                .Select(inquiry => (Guid?)inquiry.UserId)
                .SingleOrDefaultAsync(cancellationToken);
            if (!inquiryOwnerId.HasValue)
                throw new InvalidOperationException("La publicación no existe.");

            if (!await _context.Users.AnyAsync(user => user.Id == userId && user.IsActive, cancellationToken))
                throw new InvalidOperationException("El usuario autenticado no está disponible.");

            Guid? replyToUserId = null;
            if (replyTargetCommentId.HasValue)
            {
                var replyTarget = await _context.Comments
                    .AsNoTracking()
                    .Where(comment =>
                        comment.Id == replyTargetCommentId.Value &&
                        comment.InquiryId == inquiryId &&
                        comment.Inquiry.IsActive &&
                        !comment.Inquiry.IsHiddenByModerator)
                    .Select(comment => new
                    {
                        comment.Id,
                        comment.UserId,
                        comment.ParentCommentId
                    })
                    .SingleOrDefaultAsync(cancellationToken)
                    ?? throw new InvalidOperationException("El comentario al que intentas responder no existe o no esta disponible.");

                Guid canonicalParentId = replyTarget.ParentCommentId ?? replyTarget.Id;
                if (parentCommentId.HasValue && parentCommentId.Value != canonicalParentId)
                    throw new InvalidOperationException("La respuesta dirigida no coincide con el hilo seleccionado.");

                parentCommentId = canonicalParentId;
                replyToUserId = replyTarget.UserId;
            }

            if (parentCommentId.HasValue)
            {
                var parent = await _context.Comments
                    .Where(comment => comment.Id == parentCommentId.Value)
                    .Select(comment => new { comment.InquiryId, comment.ParentCommentId, comment.UserId })
                    .SingleOrDefaultAsync(cancellationToken);

                if (parent is null)
                    throw new InvalidOperationException("El comentario al que intentas responder no existe.");

                if (parent.InquiryId != inquiryId)
                    throw new InvalidOperationException("La respuesta debe pertenecer a la misma publicación.");
                if (parent.ParentCommentId.HasValue)
                    throw new InvalidOperationException("Los comentarios permiten un maximo de dos niveles.");

                replyToUserId ??= parent.UserId;
            }

            Guid commentId = Guid.NewGuid();
            List<SocialAttachment> normalizedAttachments = NormalizeAttachments(
                attachments,
                fileUrl,
                null,
                commentId);

            var comment = new Comment
            {
                Id = commentId,
                InquiryId = inquiryId,
                UserId = userId,
                ParentCommentId = parentCommentId,
                ReplyToUserId = replyToUserId,
                Content = normalizedContent,
                FileUrl = normalizedAttachments.FirstOrDefault()?.FileUrl,
                CreatedAt = DateTime.UtcNow,
                Attachments = normalizedAttachments
            };

            _context.Comments.Add(comment);
            await _context.SaveChangesAsync(cancellationToken);

            string commentActionUrl = $"/feed?inquiryId={inquiryId:D}&commentId={comment.Id:D}";

            if (replyToUserId.HasValue && replyToUserId.Value != userId)
            {
                await TryNotifyGroupedAsync(
                    replyToUserId.Value,
                    NotificationType.SocialComment,
                    inquiryId,
                    $"social-mention:inquiry:{inquiryId:D}:user:{replyToUserId.Value:D}",
                    "Te mencionaron en una conversación.",
                    "Te mencionaron {count} veces en una conversación.",
                    commentActionUrl,
                    cancellationToken);
            }

            if (inquiryOwnerId.Value != userId && inquiryOwnerId.Value != replyToUserId)
            {
                await TryNotifyGroupedAsync(
                    inquiryOwnerId.Value,
                    NotificationType.SocialComment,
                    inquiryId,
                    $"social-comment:inquiry:{inquiryId:D}",
                    "Tu publicación recibió un comentario.",
                    "Tu publicación recibió {count} comentarios.",
                    commentActionUrl,
                    cancellationToken);
            }

            return await LoadCommentGraphAsync(comment.Id, cancellationToken);
        }

        // Publicación visible -> alterna reacción propia y avisa al agregar si el autor es otro -> total
        public async Task<ToggleReactionPayload> ToggleReactionAsync(
            Guid userId,
            Guid inquiryId,
            CancellationToken cancellationToken = default)
        {
            await EnsureUserCanCreateContentAsync(userId, "reaccionar", cancellationToken);

            Guid? inquiryOwnerId = await VisibleInquiries(_context.Inquiries.AsNoTracking(), userId)
                .Where(inquiry => inquiry.Id == inquiryId)
                .Select(inquiry => (Guid?)inquiry.UserId)
                .SingleOrDefaultAsync(cancellationToken);
            if (!inquiryOwnerId.HasValue)
                throw new InvalidOperationException("La publicación no existe.");

            var existingReaction = await _context.Reactions
                .SingleOrDefaultAsync(
                    reaction => reaction.InquiryId == inquiryId && reaction.UserId == userId,
                    cancellationToken);

            bool isReacted;
            Guid? reactionId;
            if (existingReaction is null)
            {
                var reaction = new Reaction
                {
                    Id = Guid.NewGuid(),
                    InquiryId = inquiryId,
                    UserId = userId,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Reactions.Add(reaction);
                isReacted = true;
                reactionId = reaction.Id;
            }
            else
            {
                _context.Reactions.Remove(existingReaction);
                isReacted = false;
                reactionId = existingReaction.Id;
            }

            await _context.SaveChangesAsync(cancellationToken);

            if (isReacted && inquiryOwnerId.Value != userId)
            {
                await TryNotifyGroupedAsync(
                    inquiryOwnerId.Value,
                    NotificationType.SocialReaction,
                    inquiryId,
                    $"social-reaction:inquiry:{inquiryId:D}",
                    "Tu publicación recibió un Me gusta.",
                    "Tu publicación recibió {count} Me gusta.",
                    cancellationToken: cancellationToken);
            }

            int reactionCount = await _context.Reactions.CountAsync(
                reaction => reaction.InquiryId == inquiryId,
                cancellationToken);
            return new ToggleReactionPayload(inquiryId, isReacted, reactionCount, reactionId);
        }

        // Comentario visible -> alterna reacción propia y avisa al agregar si el autor es otro -> total
        public async Task<ToggleCommentReactionPayload> ToggleCommentReactionAsync(
            Guid userId,
            Guid commentId,
            CancellationToken cancellationToken = default)
        {
            await EnsureUserCanCreateContentAsync(userId, "reaccionar", cancellationToken);

            var visibleIds = VisibleInquiries(_context.Inquiries, userId).Select(inquiry => inquiry.Id);
            var target = await _context.Comments
                .AsNoTracking()
                .Where(comment => comment.Id == commentId && visibleIds.Contains(comment.InquiryId))
                .Select(comment => new { comment.UserId, comment.InquiryId })
                .SingleOrDefaultAsync(cancellationToken)
                ?? throw new InvalidOperationException("El comentario no existe.");

            CommentReaction? existingReaction = await _context.CommentReactions
                .SingleOrDefaultAsync(
                    reaction => reaction.CommentId == commentId && reaction.UserId == userId,
                    cancellationToken);

            bool isReacted;
            Guid? reactionId;
            if (existingReaction is null)
            {
                var reaction = new CommentReaction
                {
                    Id = Guid.NewGuid(),
                    CommentId = commentId,
                    UserId = userId,
                    CreatedAt = DateTime.UtcNow
                };
                _context.CommentReactions.Add(reaction);
                isReacted = true;
                reactionId = reaction.Id;
            }
            else
            {
                _context.CommentReactions.Remove(existingReaction);
                isReacted = false;
                reactionId = existingReaction.Id;
            }

            await _context.SaveChangesAsync(cancellationToken);

            if (isReacted && target.UserId != userId)
            {
                await TryNotifyGroupedAsync(
                    target.UserId,
                    NotificationType.SocialReaction,
                    target.InquiryId,
                    $"social-reaction:comment:{commentId:D}",
                    "Tu comentario recibió un Me gusta.",
                    "Tu comentario recibió {count} Me gusta.",
                    $"/feed?inquiryId={target.InquiryId:D}&commentId={commentId:D}",
                    cancellationToken);
            }

            int reactionCount = await _context.CommentReactions
                .CountAsync(
                    reaction => reaction.CommentId == commentId,
                    cancellationToken);
            return new ToggleCommentReactionPayload(commentId, isReacted, reactionCount, reactionId);
        }

        // Autor o moderación -> pagina por cursor de desplazamiento con tope de 50 -> ReactionUserPage
        public async Task<ReactionUserPage> GetInquiryReactionUsersPageAsync(
            Guid userId,
            bool canModerate,
            Guid inquiryId,
            int first,
            string? after,
            CancellationToken cancellationToken = default)
        {
            Guid? ownerId = await _context.Inquiries
                .AsNoTracking()
                .Where(inquiry => inquiry.Id == inquiryId)
                .Select(inquiry => (Guid?)inquiry.UserId)
                .SingleOrDefaultAsync(cancellationToken);
            if (!ownerId.HasValue)
                throw new InvalidOperationException("La publicación no existe.");
            if (ownerId.Value != userId && !canModerate)
                throw new InvalidOperationException("No tenes permisos para ver las reacciones de esta publicación.");

            int pageSize = Math.Clamp(first, 1, 50);
            int offset = OffsetCursor.Decode(after);
            IQueryable<Reaction> reactions = _context.Reactions
                .AsNoTracking()
                .Where(reaction => reaction.InquiryId == inquiryId)
                .OrderByDescending(reaction => reaction.CreatedAt)
                .ThenByDescending(reaction => reaction.Id);

            int totalCount = await reactions.CountAsync(cancellationToken);
            List<User> users = await reactions
                .Skip(offset)
                .Take(pageSize + 1)
                .Select(reaction => reaction.User)
                .ToListAsync(cancellationToken);

            bool hasNextPage = users.Count > pageSize;
            if (hasNextPage)
                users.RemoveAt(users.Count - 1);

            return new ReactionUserPage
            {
                Items = users,
                HasNextPage = hasNextPage,
                NextCursor = hasNextPage ? OffsetCursor.Encode(offset + users.Count) : string.Empty,
                TotalCount = totalCount
            };
        }

        // Acción guardada -> registra fallos y propaga cancelación solicitada -> aviso agrupado
        private async Task TryNotifyGroupedAsync(
            Guid recipientId,
            NotificationType type,
            Guid inquiryId,
            string groupKey,
            string singularMessage,
            string pluralMessageTemplate,
            string? actionUrl = null,
            CancellationToken cancellationToken = default)
        {
            try
            {
                await _notificationService.UpsertGroupedNotificationAsync(
                    recipientId,
                    type,
                    inquiryId,
                    groupKey,
                    singularMessage,
                    pluralMessageTemplate,
                    cancellationToken,
                    actionUrl);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Social action persisted but grouped notification failed for inquiry {InquiryId} and user {UserId}.",
                    inquiryId,
                    recipientId);
            }
        }

        // Usuario -> exige cuenta activa y sin silencio vigente -> acción social habilitada
        private async Task EnsureUserCanCreateContentAsync(
            Guid userId,
            string action,
            CancellationToken cancellationToken = default)
        {
            var userModerationState = await _context.Users
                .Where(user => user.Id == userId && user.IsActive)
                .Select(user => new { user.MutedUntil })
                .SingleOrDefaultAsync(cancellationToken);

            if (userModerationState is null)
                throw new InvalidOperationException("El usuario autenticado no esta disponible.");

            if (userModerationState.MutedUntil.HasValue && userModerationState.MutedUntil.Value > DateTime.UtcNow)
                throw new InvalidOperationException($"Tu cuenta esta silenciada temporalmente y no puede {action}.");
        }

        // Texto -> recorta y rechaza vacío o exceso de longitud -> texto validado
        internal static string RequireText(string value, int maxLength, string fieldName)
        {
            string normalized = value?.Trim() ?? string.Empty;
            if (normalized.Length == 0)
                throw new ArgumentException($"{fieldName} no puede estar vacío.");
            if (normalized.Length > maxLength)
                throw new ArgumentException($"{fieldName} no puede superar {maxLength} caracteres.");
            return normalized;
        }

        // inquiryId -> carga publicación y relaciones por ID sin seguimiento -> Inquiry
        private async Task<Inquiry> LoadInquiryGraphAsync(
            Guid inquiryId,
            CancellationToken cancellationToken = default)
        {
            return await _context.Inquiries
                .AsNoTracking()
                .AsSplitQuery()
                .Include(inquiry => inquiry.User)
                .ThenInclude(user => user.Account)
                .Include(inquiry => inquiry.Subject)
                .ThenInclude(subject => subject.Career)
                .Include(inquiry => inquiry.Attachments)
                .Include(inquiry => inquiry.Reactions)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.User)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.ReplyToUser)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.Attachments)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.Reactions)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.Replies)
                .ThenInclude(reply => reply.User)
                .SingleAsync(inquiry => inquiry.Id == inquiryId, cancellationToken);
        }

        // Comentario visible -> crea o reutiliza Pending, reconsulta tras DbUpdateException -> recibo
        public async Task<CommentReportReceipt> ReportCommentAsync(
            Guid reporterId,
            Guid commentId,
            string reason,
            CancellationToken cancellationToken = default)
        {
            string normalizedReason = reason?.Trim() ?? string.Empty;
            if (normalizedReason.Length == 0)
                throw new ArgumentException("El motivo del reporte no puede estar vacío.");
            if (normalizedReason.Length > 500)
                throw new ArgumentException("El motivo del reporte no puede superar 500 caracteres.");

            if (!await _context.Users.AnyAsync(
                    user => user.Id == reporterId && user.IsActive,
                    cancellationToken))
                throw new InvalidOperationException("El usuario autenticado no está disponible.");

            var visibleIds = VisibleInquiries(_context.Inquiries, reporterId).Select(inquiry => inquiry.Id);
            var comment = await _context.Comments
                .AsNoTracking()
                .Where(c => c.Id == commentId && visibleIds.Contains(c.InquiryId))
                .Select(c => new { c.Id, c.InquiryId, c.IsActive, c.IsHiddenByModerator })
                .SingleOrDefaultAsync(cancellationToken);

            if (comment is null || !comment.IsActive || comment.IsHiddenByModerator)
                throw new InvalidOperationException("El comentario no existe.");

            var existingReport = await _context.CommunityReports
                .AsNoTracking()
                .Where(r => r.ReporterId == reporterId && r.CommentId == commentId && r.Status == "Pending")
                .Select(r => new { r.Id, r.InquiryId, r.CommentId })
                .SingleOrDefaultAsync(cancellationToken);

            if (existingReport is not null)
            {
                return new CommentReportReceipt(existingReport.Id, existingReport.InquiryId, existingReport.CommentId!.Value);
            }

            var report = new CommunityReport
            {
                Id = Guid.NewGuid(),
                ReporterId = reporterId,
                InquiryId = comment.InquiryId,
                CommentId = comment.Id,
                Reason = normalizedReason,
                Status = "Pending",
                CreatedAt = DateTime.UtcNow
            };

            try
            {
                _context.CommunityReports.Add(report);
                await _context.SaveChangesAsync(cancellationToken);
                return new CommentReportReceipt(report.Id, report.InquiryId, report.CommentId.Value);
            }
            catch (DbUpdateException)
            {
                var raceReport = await _context.CommunityReports
                    .AsNoTracking()
                    .Where(r => r.ReporterId == reporterId && r.CommentId == commentId && r.Status == "Pending")
                    .Select(r => new { r.Id, r.InquiryId, r.CommentId })
                    .SingleOrDefaultAsync(cancellationToken);

                if (raceReport is not null)
                {
                    return new CommentReportReceipt(raceReport.Id, raceReport.InquiryId, raceReport.CommentId!.Value);
                }

                throw;
            }
        }

        // Filtros y usuario -> aplica texto, IDs y visibilidad, prioriza Follow sin búsqueda -> consulta
        private IQueryable<Inquiry> BuildInquiriesQuery(
            Guid? currentUserId,
            string? searchTerm,
            int? careerId,
            int[]? careerIds,
            int[]? subjectIds,
            Guid? inquiryId,
            Guid? authorId)
        {
            IQueryable<Inquiry> baseInquiries = inquiryId.HasValue && currentUserId.HasValue
                ? _context.Inquiries.IgnoreQueryFilters()
                : _context.Inquiries;

            IQueryable<Inquiry> query = baseInquiries
                .AsNoTracking()
                .AsSplitQuery()
                .Include(inquiry => inquiry.User)
                .ThenInclude(user => user.Account)
                .Include(inquiry => inquiry.Subject)
                .ThenInclude(subject => subject.Career)
                .Include(inquiry => inquiry.Attachments)
                .Include(inquiry => inquiry.Reactions)
                .Include(inquiry => inquiry.Comments.Where(comment => comment.IsActive && !comment.IsHiddenByModerator))
                .ThenInclude(comment => comment.User)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.ReplyToUser)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.Attachments)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.Reactions)
                .Include(inquiry => inquiry.Comments)
                .ThenInclude(comment => comment.Replies.Where(reply => reply.IsActive && !reply.IsHiddenByModerator))
                .ThenInclude(reply => reply.User);

            if (inquiryId.HasValue)
            {
                Guid selectedInquiryId = inquiryId.Value;
                if (currentUserId.HasValue)
                {
                    Guid viewerId = currentUserId.Value;
                    query = query.Where(inquiry =>
                        inquiry.Id == selectedInquiryId &&
                        ((inquiry.IsActive && !inquiry.IsHiddenByModerator) ||
                         (inquiry.UserId == viewerId && (inquiry.IsHiddenByModerator || inquiry.AppealCount > 0))));
                }
                else
                {
                    query = query.Where(inquiry => inquiry.Id == selectedInquiryId);
                }
            }

            if (authorId.HasValue)
            {
                Guid selectedAuthorId = authorId.Value;
                query = query.Where(inquiry => inquiry.UserId == selectedAuthorId);
            }

            string normalizedSearch = searchTerm?.Trim() ?? string.Empty;
            if (normalizedSearch.Length > 0)
            {
                string normalizedSearchLower = normalizedSearch.ToLower();
                query = query.Where(inquiry =>
                    inquiry.Title.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.Content.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.Subject.Name.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.Subject.Code.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.Subject.Career.Code.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.User.FirstName.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.User.LastName.ToLower().Contains(normalizedSearchLower) ||
                    (inquiry.User.FirstName + " " + inquiry.User.LastName).ToLower().Contains(normalizedSearchLower) ||
                    inquiry.User.Account.Email.ToLower().Contains(normalizedSearchLower) ||
                    inquiry.Comments.Any(comment => comment.IsActive && !comment.IsHiddenByModerator &&
                        (comment.Content.ToLower().Contains(normalizedSearchLower) ||
                         comment.User.FirstName.ToLower().Contains(normalizedSearchLower) ||
                         comment.User.LastName.ToLower().Contains(normalizedSearchLower) ||
                         (comment.User.FirstName + " " + comment.User.LastName).ToLower().Contains(normalizedSearchLower))));
            }

            int[] normalizedCareerIds = careerIds is { Length: > 0 }
                ? careerIds.Distinct().ToArray()
                : careerId.HasValue
                    ? new[] { careerId.Value }
                    : Array.Empty<int>();

            if (normalizedCareerIds.Length > 0)
            {
                query = query.Where(inquiry => normalizedCareerIds.Contains(inquiry.Subject.CareerId));
            }

            if (subjectIds is { Length: > 0 })
            {
                query = query.Where(inquiry => subjectIds.Contains(inquiry.SubjectId));
            }

            if (!currentUserId.HasValue)
            {
                return query
                    .Where(inquiry => false)
                    .OrderByDescending(inquiry => inquiry.PublishDate)
                    .ThenByDescending(inquiry => inquiry.Id);
            }

            Guid observerId = currentUserId.Value;
            IQueryable<Guid> followedUsers = _context.UserInteractions
                .Where(interaction =>
                    interaction.ObserverId == observerId &&
                    interaction.Type == InteractionType.Follow)
                .Select(interaction => interaction.TargetId);

            IQueryable<Inquiry> visibleQuery = VisibleInquiries(query, observerId);

            if (normalizedSearch.Length > 0)
            {
                return visibleQuery
                    .OrderByDescending(inquiry => inquiry.PublishDate)
                    .ThenByDescending(inquiry => inquiry.Id);
            }

            return visibleQuery
                .OrderByDescending(inquiry => followedUsers.Contains(inquiry.UserId))
                .ThenByDescending(inquiry => inquiry.PublishDate)
                .ThenByDescending(inquiry => inquiry.Id);
        }

        // Usuario -> aplica rol global o carrera activa y excluye autores con Mute o Block -> publicaciones
        private IQueryable<Inquiry> VisibleInquiries(IQueryable<Inquiry> inquiries, Guid observerId)
        {
            var globalObservers = _context.Users.Where(user => user.Id == observerId &&
                (user.Role == "Administrador" || user.Role == "Moderador"));
            var careers = _context.UserCareers.Where(link => link.UserId == observerId && link.Career.IsActive)
                .Select(link => link.CareerId);
            var excludedAuthors = _context.UserInteractions.Where(link => link.ObserverId == observerId &&
                (link.Type == InteractionType.Mute || link.Type == InteractionType.Block))
                .Select(link => link.TargetId);

            return inquiries.Where(inquiry => (globalObservers.Any() || careers.Contains(inquiry.Subject.CareerId)) &&
                !excludedAuthors.Contains(inquiry.UserId));
        }

        // commentId -> carga comentario y relaciones por ID sin seguimiento -> Comment
        private async Task<Comment> LoadCommentGraphAsync(
            Guid commentId,
            CancellationToken cancellationToken = default)
        {
            return await _context.Comments
                .AsNoTracking()
                .Include(comment => comment.User)
                .Include(comment => comment.ReplyToUser)
                .Include(comment => comment.Inquiry)
                .Include(comment => comment.Attachments)
                .Include(comment => comment.Reactions)
                .SingleAsync(comment => comment.Id == commentId, cancellationToken);
        }
    }
}
