using HotChocolate;
using HotChocolate.Data;
using HotChocolate.Authorization;
using HotChocolate.Types;
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Mail;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using Services.LinkPreviews;
using Services.Social;
using Services.Academic;
using Services.Notifications;
using Services.Jobs;
using Services.Support;
using Services.Users;
using OneITB.GraphQL.Messaging;

namespace GraphQL.GraphQL
{
    public class Query
    {
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        [UseProjection]
        public IQueryable<User> GetUsers([Service] IUsersService usersService)
        {
            return usersService.GetAllAsync().AsNoTracking();
        }

        // NameIdentifier -> busca al usuario activo por ID y carga cuenta, carreras y CV -> User
        [Authorize]
        public async Task<User> GetMe(
            [Service] OneItbContext context,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            Guid userId = GetAuthenticatedUserId(httpContextAccessor);
            return await context.Users
                .AsNoTracking()
                .Include(user => user.Account)
                .Include(user => user.UserCareers)
                .ThenInclude(link => link.Career)
                .Include(user => user.CvExperiences)
                .Include(user => user.CvEducations)
                .Include(user => user.CvProjects)
                .Include(user => user.CvSkills)
                .Include(user => user.CvLanguages)
                .AsSplitQuery()
                .SingleOrDefaultAsync(user => user.Id == userId && user.IsActive)
                ?? throw new GraphQLException("Usuario no encontrado.");
        }

        // Careers -> filtra las carreras activas y las ordena por nombre -> IQueryable<Career>
        [UseProjection]
        public IQueryable<Career> GetCareers([Service] OneItbContext context)
        {
            return context.Careers.AsNoTracking().Where(career => career.IsActive).OrderBy(career => career.Name);
        }

        // Administrador -> ordena carreras activas e inactivas por nombre -> catálogo administrativo
        [Authorize(Roles = new[] { "Administrador" })]
        [UseProjection]
        public IQueryable<Career> GetAdminCareers([Service] OneItbContext context)
        {
            return context.Careers.AsNoTracking().OrderBy(career => career.Name);
        }

        // UserCareers del usuario -> filtra carreras activas y ordena por nombre -> IQueryable<Career>
        [Authorize]
        [UseProjection]
        public IQueryable<Career> GetMyCareers(
            [Service] OneItbContext context,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            Guid userId = GetAuthenticatedUserId(httpContextAccessor);
            return context.UserCareers
                .AsNoTracking()
                .Where(link => link.UserId == userId && link.Career.IsActive)
                .Select(link => link.Career)
                .OrderBy(career => career.Name);
        }

        // careerId opcional -> filtra materias activas por carrera y ordena por nombre -> Subject
        [UseProjection]
        public IQueryable<Subject> GetSubjects(int? careerId, [Service] OneItbContext context)
        {
            IQueryable<Subject> query = context.Subjects
                .AsNoTracking()
                .Where(subject => subject.IsActive);

            if (careerId.HasValue)
            {
                int selectedCareerId = careerId.Value;
                query = query.Where(subject => subject.CareerId == selectedCareerId);
            }

            return query.OrderBy(subject => subject.Name);
        }

        // Administrador -> ordena materias activas e inactivas por nombre -> catálogo administrativo
        [Authorize(Roles = new[] { "Administrador" })]
        [UseProjection]
        public IQueryable<Subject> GetAdminSubjects([Service] OneItbContext context)
        {
            return context.Subjects.AsNoTracking().OrderBy(subject => subject.Name);
        }

        // Usuario autenticado -> consulta a ISocialGraphService -> IDs de usuarios seguidos
        [Authorize]
        public async Task<IReadOnlyList<Guid>> GetMyFollowedUserIds(
            [Service] ISocialGraphService socialGraphService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialGraphService.GetFollowedUserIdsAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // ID opcional, búsqueda y filtros -> pide página por cursor a ISocialService -> InquiryPage
        public async Task<InquiryPage> GetInquiriesPage(
            string? searchTerm,
            int? careerId,
            int[]? careerIds,
            int[]? subjectIds,
            Guid? inquiryId,
            Guid? authorId,
            int first,
            string? after,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid? currentUserId = TryGetAuthenticatedUserId(httpContextAccessor);
                return await socialService.GetInquiriesPageAsync(
                    currentUserId,
                    searchTerm,
                    careerId,
                    careerIds,
                    subjectIds,
                    first,
                    after,
                    inquiryId,
                    authorId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // inquiryId y cursor -> indica si el rol es Administrador o Moderador -> página de usuarios
        [Authorize]
        public async Task<ReactionUserPage> GetInquiryReactionUsersPage(
            Guid inquiryId,
            int first,
            string? after,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                string? role = GetAuthenticatedRole(httpContextAccessor);
                bool canModerate = role == "Administrador" || role == "Moderador";
                return await socialService.GetInquiryReactionUsersPageAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    canModerate,
                    inquiryId,
                    first,
                    after,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        [Authorize]
        public Task<LinkPreviewResult> GetLinkPreview(
            string url,
            [Service] ILinkPreviewService linkPreviewService,
            CancellationToken cancellationToken)
        {
            return linkPreviewService.GetPreviewAsync(url, cancellationToken);
        }

        // Perfil y actor -> acota métricas y aplica privacidad al CV y al teléfono -> resumen de perfil
        public async Task<PublicProfileSummary> GetPublicProfile(
            Guid userId,
            [Service] OneItbContext context,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            User user = await context.Users
                .AsNoTracking()
                .Include(item => item.Account)
                .Include(item => item.UserCareers)
                .ThenInclude(link => link.Career)
                .Include(item => item.CvExperiences)
                .Include(item => item.CvEducations)
                .Include(item => item.CvProjects)
                .Include(item => item.CvSkills)
                .Include(item => item.CvLanguages)
                .AsSplitQuery()
                .SingleOrDefaultAsync(
                    item => item.Id == userId && item.IsActive,
                    cancellationToken)
                ?? throw new GraphQLException("Usuario no encontrado.");

            IQueryable<Inquiry> publicationMetricsQuery = context.Inquiries
                .AsNoTracking()
                .Where(inquiry => inquiry.UserId == userId);

            IQueryable<Comment> commentMetricsQuery = context.Comments
                .AsNoTracking()
                .Where(comment => comment.UserId == userId);

            Guid? viewerId = TryGetAuthenticatedUserId(httpContextAccessor);
            string? viewerRole = await GetActiveViewerRoleAsync(context, viewerId, cancellationToken);
            if (viewerRole is null)
                viewerId = null;
            if (!viewerId.HasValue)
            {
                publicationMetricsQuery = publicationMetricsQuery.Where(inquiry => false);
                commentMetricsQuery = commentMetricsQuery.Where(comment => false);
            }
            else if (!GraphQlTypeConfiguration.IsModerationStaff((viewerId, viewerRole)))
            {
                IQueryable<int> viewerCareerIds = context.UserCareers.AsNoTracking()
                    .Where(link => link.UserId == viewerId.Value && link.Career.IsActive)
                    .Select(link => link.CareerId);

                publicationMetricsQuery = publicationMetricsQuery
                    .Where(inquiry => viewerCareerIds.Contains(inquiry.Subject.CareerId));
                commentMetricsQuery = commentMetricsQuery
                    .Where(comment => viewerCareerIds.Contains(comment.Inquiry.Subject.CareerId));
            }

            int totalPublications = await publicationMetricsQuery.CountAsync(cancellationToken);
            int totalComments = await commentMetricsQuery.CountAsync(cancellationToken);
            var actor = (viewerId, viewerRole);
            bool canViewSensitiveProfile = GraphQlTypeConfiguration.CanViewProfileFields(user, actor);
            int visibleLikesReceived = canViewSensitiveProfile && viewerId.HasValue && viewerId != user.Id &&
                !GraphQlTypeConfiguration.IsModerationStaff(actor)
                ? await context.Reactions.AsNoTracking()
                    .CountAsync(reaction => publicationMetricsQuery.Any(inquiry => inquiry.Id == reaction.InquiryId),
                        cancellationToken)
                : 0;

            EmployerProfileSummary? employer = null;
            if (user.Role == "Empleador")
            {
                string? companyName = await context.EmployerRequests.AsNoTracking()
                    .Where(request => request.ProvisionedUserId == userId && request.Status == EmployerRequestStatus.Approved)
                    .Select(request => request.CompanyName)
                    .FirstOrDefaultAsync(cancellationToken);

                var offerCounts = canViewSensitiveProfile
                    ? await context.JobOffers.AsNoTracking()
                        .Where(offer => offer.EmployerId == userId)
                        .GroupBy(offer => offer.EmployerId)
                        .Select(group => new { Published = group.Count(), Active = group.Count(offer => offer.IsActive) })
                        .SingleOrDefaultAsync(cancellationToken)
                    : null;
                employer = new EmployerProfileSummary(companyName, offerCounts?.Published ?? 0, offerCounts?.Active ?? 0);
            }

            return new PublicProfileSummary(
                user.Id,
                user.FirstName,
                user.LastName,
                $"{user.FirstName} {user.LastName}".Trim(),
                user.Role,
                viewerId == user.Id && user.Account.HasExternalIdentity,
                canViewSensitiveProfile ? user.Biography : null,
                canViewSensitiveProfile ? user.LinkedIn : null,
                canViewSensitiveProfile ? user.Facebook : null,
                canViewSensitiveProfile ? user.Instagram : null,
                GraphQlTypeConfiguration.CanViewPhone(user, actor) ? user.Phone : null,
                user.AvatarUrl,
                user.IsPublicProfile,
                GraphQlTypeConfiguration.CanViewModerationFields(user.Id, actor) ? user.IsPhonePublic : null,
                canViewSensitiveProfile,
                canViewSensitiveProfile ? MapExperiences(user.CvExperiences) : Array.Empty<CvExperienceDto>(),
                canViewSensitiveProfile ? MapEducations(user.CvEducations) : Array.Empty<CvEducationDto>(),
                canViewSensitiveProfile ? MapProjects(user.CvProjects) : Array.Empty<CvProjectDto>(),
                canViewSensitiveProfile ? MapSkills(user.CvSkills) : Array.Empty<CvSkillDto>(),
                canViewSensitiveProfile ? MapLanguages(user.CvLanguages) : Array.Empty<CvLanguageDto>(),
                canViewSensitiveProfile
                    ? user.UserCareers
                        .Where(link => link.Career.IsActive)
                        .Select(link => link.Career.Name)
                        .OrderBy(name => name)
                        .ToArray()
                    : Array.Empty<string>(),
                canViewSensitiveProfile ? totalPublications : 0,
                canViewSensitiveProfile ? totalComments : 0)
            {
                VisibleLikesReceived = visibleLikesReceived,
                Employer = employer
            };
        }

        // Actor autenticado y término -> acota el directorio y enmascara datos privados -> perfiles
        [Authorize]
        public async Task<IReadOnlyList<PublicProfileSearchResult>> SearchPublicProfiles(
            string? searchTerm,
            int first,
            [Service] OneItbContext context,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            int take = Math.Clamp(first, 1, 10);
            Guid viewerId = GetAuthenticatedUserId(httpContextAccessor);
            string? viewerRole = await GetActiveViewerRoleAsync(context, viewerId, cancellationToken);
            if (viewerRole is null)
                return Array.Empty<PublicProfileSearchResult>();

            List<User> users = await UserDirectorySearch.Search(context, searchTerm, viewerId)
                .Include(user => user.UserCareers)
                .ThenInclude(link => link.Career)
                .Take(take)
                .AsSplitQuery()
                .ToListAsync(cancellationToken);

            return users
                .Select(user =>
                {
                    bool canViewSensitiveProfile = GraphQlTypeConfiguration.CanViewProfileFields(
                        user, (viewerId, viewerRole));

                    return new PublicProfileSearchResult(
                        user.Id,
                        $"{user.FirstName} {user.LastName}".Trim(),
                        user.Role,
                        user.AvatarUrl,
                        user.IsPublicProfile,
                        canViewSensitiveProfile,
                        canViewSensitiveProfile
                            ? user.UserCareers
                                .Where(link => link.Career.IsActive)
                                .Select(link => link.Career.Name)
                                .OrderBy(name => name)
                                .ToArray()
                            : Array.Empty<string>());
                })
                .ToArray();
        }

        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        [UseProjection]
        public IQueryable<CommunityReport> GetCommunityReports([Service] IModerationService moderationService)
        {
            return moderationService.GetCommunityReports();
        }

        // Moderación -> aplica búsqueda y alcance del rol -> página de publicaciones por reportes
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        [UsePaging(MaxPageSize = 25, IncludeTotalCount = true)]
        public IQueryable<Inquiry> GetModerationInquiries(
            bool? visible, string? searchTerm,
            [Service] IModerationService moderationService, [Service] IHttpContextAccessor http) =>
            moderationService.GetModerationInquiries(visible, searchTerm,
                GetAuthenticatedUserId(http), GetAuthenticatedRole(http) == "Moderador");

        // Moderación -> aplica búsqueda y alcance del rol -> página de comentarios por reportes
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        [UsePaging(MaxPageSize = 25, IncludeTotalCount = true)]
        public IQueryable<Comment> GetModerationComments(
            bool? visible, string? searchTerm,
            [Service] IModerationService moderationService, [Service] IHttpContextAccessor http) =>
            moderationService.GetModerationComments(visible, searchTerm,
                GetAuthenticatedUserId(http), GetAuthenticatedRole(http) == "Moderador");

        // Publicación seleccionada -> omite filtros de visibilidad -> detalle y comentarios para moderación
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        public Task<ModerationPublicationDetail?> GetModerationPublication(
            Guid inquiryId,
            [Service] OneItbContext context,
            CancellationToken cancellationToken)
        {
            return context.Inquiries
                .IgnoreQueryFilters()
                .AsNoTracking()
                .Where(inquiry => inquiry.Id == inquiryId)
                .Select(inquiry => new ModerationPublicationDetail(
                    inquiry.Id,
                    inquiry.Title,
                    inquiry.Content,
                    inquiry.User.FirstName + " " + inquiry.User.LastName,
                    inquiry.User.AvatarUrl,
                    inquiry.PublishDate,
                    inquiry.IsActive,
                    inquiry.IsHiddenByModerator,
                    inquiry.Reactions.Count,
                    inquiry.Comments
                        .OrderBy(comment => comment.CreatedAt)
                        .ThenBy(comment => comment.Id)
                        .Select(comment => new ModerationPublicationComment(
                            comment.Id, comment.Content, comment.User.FirstName + " " + comment.User.LastName,
                            comment.User.AvatarUrl, comment.CreatedAt, comment.ParentCommentId,
                            comment.IsActive, comment.IsHiddenByModerator, comment.Reactions.Count))
                        .ToList()))
                .SingleOrDefaultAsync(cancellationToken);
        }

        // Objetivo de auditoría -> omite filtros para recuperar el texto y sus adjuntos -> detalle
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        public async Task<ModerationContentDetail?> GetModerationContent(
            Guid? inquiryId, Guid? commentId, [Service] OneItbContext context,
            [Service] IHttpContextAccessor http, CancellationToken cancellationToken)
        {
            if (commentId.HasValue == inquiryId.HasValue)
                throw new GraphQLException("Indicá una publicación o un comentario.");

            Guid actorId = GetAuthenticatedUserId(http);
            bool canModerate = await context.Users.AsNoTracking().AnyAsync(user =>
                user.Id == actorId && user.IsActive &&
                (user.Role == "Administrador" || user.Role == "Moderador"), cancellationToken);
            if (!canModerate)
                throw new GraphQLException("No tenés permisos para inspeccionar este contenido.");

            if (commentId is Guid selectedCommentId)
            {
                return await context.Comments.IgnoreQueryFilters().AsNoTracking()
                    .Where(comment => comment.Id == selectedCommentId)
                    .Select(comment => new ModerationContentDetail(
                        comment.Id, null, comment.Content, comment.User.FirstName + " " + comment.User.LastName,
                        comment.CreatedAt, comment.IsActive, comment.IsHiddenByModerator, comment.FileUrl,
                        comment.Attachments.OrderBy(attachment => attachment.SortOrder).ToList()))
                    .SingleOrDefaultAsync(cancellationToken);
            }

            return await context.Inquiries.IgnoreQueryFilters().AsNoTracking()
                .Where(inquiry => inquiry.Id == inquiryId)
                .Select(inquiry => new ModerationContentDetail(
                    inquiry.Id, inquiry.Title, inquiry.Content, inquiry.User.FirstName + " " + inquiry.User.LastName,
                    inquiry.PublishDate, inquiry.IsActive, inquiry.IsHiddenByModerator, inquiry.FileUrl,
                    inquiry.Attachments.OrderBy(attachment => attachment.SortOrder).ToList()))
                .SingleOrDefaultAsync(cancellationToken);
        }

        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        [UseProjection]
        public IQueryable<ModerationAudit> GetModerationAudits(int first, [Service] IModerationService moderationService)
        {
            return moderationService.GetModerationAudits(first);
        }

        // Moderador o Administrador -> consulta las publicaciones apeladas -> bandeja de moderación
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        public async Task<IReadOnlyList<Inquiry>> GetModerationAppeals(
            [Service] IModerationService moderationService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await moderationService.GetModerationAppealsAsync(
                    GetAuthenticatedUserId(httpContextAccessor), cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Moderación activa -> recupera comentarios apelados -> bandeja de moderación
        [Authorize(Roles = new[] { "Administrador", "Moderador" })]
        public Task<IReadOnlyList<Comment>> GetModerationCommentAppeals(
            [Service] IModerationService moderationService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken) =>
            ReadWorkflowAsync(() => moderationService.GetModerationCommentAppealsAsync(
                GetAuthenticatedUserId(httpContextAccessor), cancellationToken));

        // Autor autenticado y publicación -> busca sus comentarios desactivados -> apelaciones propias
        [Authorize]
        public Task<IReadOnlyList<Comment>> GetMyDeactivatedComments(
            Guid inquiryId, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            moderationService.GetMyDeactivatedCommentsAsync(
                GetAuthenticatedUserId(httpContextAccessor), inquiryId, cancellationToken);

        // Profesor o administrador -> consulta sus propias asignaciones -> bandeja de derivaciones
        [Authorize(Roles = new[] { "Administrador", "Profesor" })]
        public Task<IReadOnlyList<SupportTicket>> GetAssignedSupportTickets(
            [Service] ISupportTicketService ticketService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken) =>
            ReadWorkflowAsync(() => ticketService.GetAssignedAsync(
                GetAuthenticatedUserId(httpContextAccessor), cancellationToken));

        // Administrador -> consulta los profesores activos -> opciones para derivar tickets
        [Authorize(Roles = new[] { "Administrador" })]
        public Task<IReadOnlyList<User>> GetAssignableSupportProfessors(
            [Service] ISupportTicketService ticketService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken) =>
            ReadWorkflowAsync(() => ticketService.GetAssignableProfessorsAsync(
                GetAuthenticatedUserId(httpContextAccessor), cancellationToken));

        // Consulta de flujo -> transforma errores de validación -> respuesta GraphQL
        private static async Task<T> ReadWorkflowAsync<T>(Func<Task<T>> operation)
        {
            try
            {
                return await operation();
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> consulta por su propio identificador -> tickets de soporte
        [Authorize]
        public Task<IReadOnlyList<SupportTicket>> GetMySupportTickets(
            [Service] ISupportTicketService ticketService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken) =>
            ticketService.GetMineAsync(GetAuthenticatedUserId(httpContextAccessor), cancellationToken);

        // Identidad autenticada y enlace -> consulta el ticket autorizado y su hilo -> detalle en soporte
        [Authorize]
        public Task<SupportTicketDetail> GetSupportTicketDetail(
            Guid ticketId, int? page, [Service] ISupportTicketService ticketService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            ReadWorkflowAsync(() => ticketService.GetDetailAsync(
                GetAuthenticatedUserId(httpContextAccessor), ticketId, page ?? 0, cancellationToken));

        // Administrador -> consulta tickets con el filtro de estado opcional -> bandeja de soporte
        [Authorize(Roles = new[] { "Administrador" })]
        public async Task<IReadOnlyList<SupportTicket>> GetAllSupportTickets(
            string? status, [Service] ISupportTicketService ticketService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await ticketService.GetAllAsync(GetAuthenticatedUserId(httpContextAccessor), status, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador -> filtra por entidad y actor, acota first a 1–200 -> auditorías recientes
        [Authorize(Roles = new[] { "Administrador" })]
        public IQueryable<AuditLog> GetAuditLogs(
            int first,
            string? entityName,
            Guid? actorUserId,
            [Service] OneItbContext context)
        {
            int take = Math.Clamp(first, 1, 200);
            string? normalizedEntityName = string.IsNullOrWhiteSpace(entityName)
                ? null
                : entityName.Trim();

            if (normalizedEntityName is { Length: > 120 })
                throw new GraphQLException("El filtro de entidad no puede superar 120 caracteres.");

            IQueryable<AuditLog> query = context.AuditLogs
                .AsNoTracking()
                .Include(log => log.ActorUser);

            if (normalizedEntityName is not null)
                query = query.Where(log => log.EntityName == normalizedEntityName);

            if (actorUserId.HasValue)
                query = query.Where(log => log.ActorUserId == actorUserId.Value);

            return query
                .OrderByDescending(log => log.CreatedAt)
                .Take(take);
        }

        [Authorize(Roles = new[] { "Administrador" })]
        public Task<EmployerRequestPage> GetEmployerRequests(
            EmployerRequestStatus? status,
            int first,
            int offset,
            [Service] IEmployerRequestService employerRequestService,
            CancellationToken cancellationToken)
        {
            return employerRequestService.GetPageAsync(
                status,
                first,
                offset,
                cancellationToken);
        }

        // Administrador -> valida el destino e intenta el envío SMTP -> true o USER_ERROR
        [Authorize(Roles = new[] { "Administrador" })]
        public async Task<bool> TestSmtpConnection(
            string targetEmail,
            [Service] IEmailSender emailSender,
            [Service] ILogger<Query> logger,
            CancellationToken cancellationToken)
        {
            string recipient = NormalizeSmokeTestEmail(targetEmail);
            const string subject = "OneITB: Prueba de configuracion SMTP exitosa";
            string body =
                "Este correo confirma que la configuracion SMTP de OneITB pudo enviar mensajes desde el backend.\n\n" +
                $"Fecha UTC: {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}\n\n" +
                "Equipo OneITB";

            try
            {
                await emailSender.SendAsync(recipient, subject, body, cancellationToken);
                return true;
            }
            catch (Exception ex)
            {
                logger.LogWarning(
                    ex,
                    "SMTP smoke test failed for target email {TargetEmail}.",
                    recipient);

                string reason = ex is SmtpException
                    ? "El proveedor SMTP rechazo o no pudo completar el envio."
                    : "El servicio de correo no pudo completar la prueba.";
                throw CreateUserError($"{reason} Revisa las variables SMTP y vuelve a intentarlo.");
            }
        }

        // id -> exige progreso aprobado y usuario, materia y carrera activos -> PublicCertificateDto
        public async Task<PublicCertificateDto> GetPublicCertificate(
            Guid id,
            [Service] OneItbContext context)
        {
            AcademicProgress progress = await context.AcademicProgressRecords
                .AsNoTracking()
                .Include(item => item.User)
                .Include(item => item.Subject)
                .ThenInclude(subject => subject.Career)
                .AsSplitQuery()
                .SingleOrDefaultAsync(item =>
                    item.Id == id &&
                    item.Status == AcademicProgressStatus.Approved &&
                    item.User.IsActive &&
                    item.Subject.IsActive &&
                    item.Subject.Career.IsActive)
                ?? throw new GraphQLException("Certificado no encontrado o no disponible publicamente.");

            return new PublicCertificateDto(
                progress.Id,
                $"{progress.User.FirstName} {progress.User.LastName}".Trim(),
                progress.Subject.Name,
                progress.Subject.Code,
                progress.Subject.Career.Name,
                progress.Score,
                progress.Status.ToString(),
                progress.UpdatedAt);
        }

        // ID y rol del usuario -> pide recursos por materia, término y categoría -> AcademicResource
        [Authorize]
        public async Task<IReadOnlyList<AcademicResource>> GetAcademicResources(
            int subjectId,
            string? searchTerm,
            AcademicResourceCategory? category,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetAcademicResourcesAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId,
                    searchTerm,
                    category,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // ID y rol del usuario -> pide recursos por materia, término y categoría -> AcademicResource
        [Authorize]
        public async Task<IReadOnlyList<AcademicResource>> GetResourcesBySubject(
            int subjectId,
            string? searchTerm,
            AcademicResourceCategory? category,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetAcademicResourcesAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId,
                    searchTerm,
                    category,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> consulta su progreso en IAcademicService -> AcademicProgress
        [Authorize]
        public async Task<IReadOnlyList<AcademicProgress>> GetMyAcademicProgress(
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetMyAcademicProgressAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador -> pide el progreso de userId con su identidad -> lista de AcademicProgress
        [Authorize(Roles = new[] { "Administrador" })]
        public async Task<IReadOnlyList<AcademicProgress>> GetAcademicProgressForUser(
            Guid userId,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetAcademicProgressForUserAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    userId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador -> busca estudiantes activos y consulta su progreso -> página de diez estudiantes
        [Authorize(Roles = new[] { "Administrador" })]
        public async Task<AcademicStudentProgressPage> GetAcademicStudentProgress(
            string? searchTerm,
            string? after,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetAcademicStudentProgressAsync(
                    GetAuthenticatedUserId(httpContextAccessor), GetAuthenticatedRole(httpContextAccessor),
                    searchTerm, after, cancellationToken);
            }
            catch (UnauthorizedAccessException ex)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage(ex.Message).SetCode("FORBIDDEN").Build());
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> consulta sus comisiones por materia y período -> lista de secciones
        [Authorize(Roles = new[] { "Administrador", "Profesor" })]
        [GraphQLName("myCourseSections")]
        public async Task<IReadOnlyList<CourseSectionSummary>> GetMyCourseSections(
            int subjectId,
            string term,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetMyCourseSectionsAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    subjectId,
                    term,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> pide la nómina y traduce la denegación -> página o FORBIDDEN
        [Authorize(Roles = new[] { "Administrador", "Profesor" })]
        [GraphQLName("sectionRoster")]
        public async Task<SectionRosterPage> GetSectionRoster(
            Guid sectionId,
            int first,
            string? after,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetSectionRosterPageAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    sectionId,
                    first,
                    after,
                    cancellationToken);
            }
            catch (UnauthorizedAccessException ex)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage(ex.Message).SetCode("FORBIDDEN").Build());
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Estudiante y careerId -> consulta su constancia de alumno regular -> constancia o null
        [Authorize(Roles = new[] { "Estudiante" })]
        [GraphQLName("myRegularStudentCertificate")]
        public async Task<RegularStudentCertificate?> GetMyRegularStudentCertificate(
            int careerId,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetMyRegularStudentCertificateAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    careerId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> consulta notas dentro de su alcance -> progreso registrado
        [Authorize(Roles = new[] { "Administrador", "Profesor" })]
        public async Task<AcademicProgressPage> GetRecordedAcademicProgress(
            int subjectId,
            Guid? sectionId,
            int first,
            string? after,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetRecordedAcademicProgressAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId, sectionId, first, after, cancellationToken);
            }
            catch (UnauthorizedAccessException ex)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage(ex.Message).SetCode("FORBIDDEN").Build());
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> pide alumnos por materia con su ID y rol -> AcademicStudentPage
        [Authorize(Roles = new[] { "Administrador", "Profesor" })]
        public async Task<AcademicStudentPage> GetAcademicStudents(
            int subjectId,
            int first,
            string? after,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.GetAcademicStudentsPageAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId,
                    first,
                    after,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Moderación o carrera -> acota el progreso ajeno a Profesor o moderación -> destino o null
        [Authorize]
        [GraphQLName("academicTarget")]
        public async Task<AcademicTarget?> GetAcademicTarget(
            int subjectId,
            Guid? resourceId,
            Guid? progressId,
            [Service] OneItbContext context,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            Guid callerId = GetAuthenticatedUserId(httpContextAccessor);
            string? callerRole = GetAuthenticatedRole(httpContextAccessor);

            var subject = await context.Subjects
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Id == subjectId && s.IsActive, cancellationToken);

            if (subject is null) return null;

            bool isPrivileged = callerRole is "Administrador" or "Moderador";
            if (!isPrivileged)
            {
                bool hasCareer = await context.UserCareers
                    .AnyAsync(uc => uc.UserId == callerId && uc.CareerId == subject.CareerId, cancellationToken);
                if (!hasCareer) return null;
            }

            if (resourceId.HasValue)
            {
                bool resourceExists = await context.AcademicResources
                    .AnyAsync(r => r.Id == resourceId.Value && r.SubjectId == subjectId, cancellationToken);
                if (!resourceExists) return null;
            }

            if (progressId.HasValue)
            {
                bool progressExists = await context.AcademicProgressRecords
                    .AnyAsync(p => p.Id == progressId.Value && p.SubjectId == subjectId &&
                        (isPrivileged || callerRole == "Profesor" || p.UserId == callerId), cancellationToken);
                if (!progressExists) return null;
            }

            return new AcademicTarget(subject.CareerId, subjectId, resourceId, progressId);
        }

        // onlyActive e ID opcional -> consulta ofertas, solo activas por defecto -> página de JobOffer
        [Authorize]
        [UsePaging(MaxPageSize = 50, IncludeTotalCount = true)]
        [UseFiltering(typeof(JobOfferFilter))]
        [UseSorting(typeof(JobOfferSort))]
        public IQueryable<JobOffer> GetJobOffers(
            bool? onlyActive,
            IReadOnlyList<int>? careerIds,
            [Service] IJobService jobService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            Guid currentUserId = GetAuthenticatedUserId(httpContextAccessor);
            return jobService.GetJobOffers(onlyActive ?? true, currentUserId, careerIds);
        }

        // ID y rol del usuario -> consulta sus ofertas en IJobService -> página de JobOffer
        [Authorize]
        [UsePaging(MaxPageSize = 50, IncludeTotalCount = true)]
        [UseFiltering(typeof(JobOfferFilter))]
        [UseSorting(typeof(JobOfferSort))]
        public IQueryable<JobOffer> GetMyJobOffers(
            [Service] IJobService jobService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            return jobService.GetMyJobOffers(
                GetAuthenticatedUserId(httpContextAccessor),
                GetAuthenticatedRole(httpContextAccessor));
        }

        // Postulante habilitado -> consulta su CV y conserva el código de error -> ApplicationCvPreview
        [Authorize(Roles = new[] { "Estudiante", "Egresado", "Moderador" })]
        [GraphQLName("myApplicationCvPreview")]
        public async Task<ApplicationCvPreview> GetMyApplicationCvPreview(
            [Service] IJobService jobs,
            [Service] IHttpContextAccessor http,
            CancellationToken cancellationToken)
        {
            try
            {
                return await jobs.GetMyApplicationCvPreviewAsync(
                    GetAuthenticatedUserId(http),
                    GetAuthenticatedRole(http),
                    cancellationToken);
            }
            catch (ApplicationCvException ex)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage(ex.Message).SetCode(ex.Code).Build());
            }
        }

        // ID del usuario y applicationId -> pide el CV de la postulación -> CV, null o error con código
        [Authorize]
        [GraphQLName("applicationCv")]
        public async Task<ApplicationCv?> GetApplicationCv(
            Guid applicationId,
            [Service] IJobService jobs,
            [Service] IHttpContextAccessor http,
            CancellationToken cancellationToken)
        {
            try
            {
                return await jobs.GetApplicationCvAsync(
                    GetAuthenticatedUserId(http),
                    applicationId,
                    cancellationToken);
            }
            catch (ApplicationCvException ex)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage(ex.Message).SetCode(ex.Code).Build());
            }
        }

        // applicationId -> admite a postulante, empleador de oferta o Administrador -> resumen o null
        [Authorize]
        [GraphQLName("employmentApplication")]
        public async Task<ApplicationSummary?> GetEmploymentApplication(
            Guid applicationId,
            [Service] OneItbContext context,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            Guid callerId = GetAuthenticatedUserId(httpContextAccessor);
            var application = await context.JobApplications
                .AsNoTracking()
                .Where(a => a.Id == applicationId)
                .Where(a => context.Users.Any(actor => actor.Id == callerId && actor.IsActive &&
                    (a.ApplicantId == actor.Id || actor.Role == "Administrador" ||
                     (a.JobOffer.EmployerId == actor.Id && actor.Role == "Empleador"))))
                .Select(a => new
                {
                    a.Id,
                    a.JobOfferId,
                    a.Status,
                    a.AppliedAt,
                    a.ApplicantId,
                    ApplicantIsActive = a.Applicant.IsActive
                })
                .SingleOrDefaultAsync(cancellationToken);

            if (application is null) return null;

            return new ApplicationSummary(application.Id, application.JobOfferId, application.Status, application.AppliedAt)
            {
                ApplicantId = application.ApplicantIsActive ? application.ApplicantId : null
            };
        }

        // id -> toma ID, nombre, apellido y avatar del usuario activo -> MessagingPeer o null
        [Authorize]
        [GraphQLName("messagingPeer")]
        public async Task<MessagingPeer?> GetMessagingPeer(
            Guid id,
            [Service] OneItbContext context,
            CancellationToken cancellationToken)
        {
            var user = await context.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.Id == id && u.IsActive, cancellationToken);

            if (user is null) return null;

            return new MessagingPeer
            {
                Id = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                AvatarUrl = user.AvatarUrl
            };
        }

        // Usuario autenticado y first -> consulta en INotificationService -> sus notificaciones
        [Authorize]
        public async Task<IReadOnlyList<Notification>> GetMyNotifications(
            int first,
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            try
            {
                return await notificationService.GetNotificationsAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    first);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> consulta cuántas notificaciones tiene sin leer -> int
        [Authorize]
        public async Task<int> GetUnreadNotificationCount(
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            try
            {
                return await notificationService.GetUnreadCountAsync(
                    GetAuthenticatedUserId(httpContextAccessor));
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> consulta sus preferencias de notificación -> NotificationPreference
        [Authorize]
        public async Task<IReadOnlyList<NotificationPreference>> GetMyNotificationPreferences(
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            try
            {
                return await notificationService.GetPreferencesAsync(
                    GetAuthenticatedUserId(httpContextAccessor));
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> consulta contactos en IMessagingService -> página de MessagingContact
        [Authorize]
        [UsePaging(MaxPageSize = 50, IncludeTotalCount = true)]
        public async Task<IQueryable<MessagingContact>> GetMessagingContacts(
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] OneItbContext context,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid viewerId = GetAuthenticatedUserId(httpContextAccessor);
                if (await GetActiveViewerRoleAsync(context, viewerId, cancellationToken) is null)
                    throw new ArgumentException("El usuario autenticado no existe o está inactivo.");

                return messagingService.GetContacts(viewerId);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado y término -> filtra destinatarios permitidos -> contactos de chat
        [Authorize]
        public async Task<IReadOnlyList<MessagingContact>> SearchChatContacts(
            string? searchTerm,
            int first,
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await messagingService.SearchChatContactsAsync(
                    GetAuthenticatedUserId(httpContextAccessor), searchTerm, first, cancellationToken);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> cuenta mensajes entrantes sin leer de todos los remitentes -> total
        [Authorize]
        public async Task<int> GetUnreadMessagesCount(
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await messagingService.GetUnreadMessagesCountAsync(
                    GetAuthenticatedUserId(httpContextAccessor), cancellationToken);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado y otherUserId -> consulta los mensajes entre ambos -> página de Message
        [Authorize]
        [UsePaging(MaxPageSize = 50, IncludeTotalCount = true)]
        [UseProjection]
        public IQueryable<Message> GetConversation(
            Guid otherUserId,
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            try
            {
                return messagingService.GetConversation(
                    GetAuthenticatedUserId(httpContextAccessor),
                    otherUserId);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> consulta sus conversaciones activas -> página de ActiveConversationDto
        [Authorize]
        [UsePaging(MaxPageSize = 50, IncludeTotalCount = true)]
        [UseProjection]
        public IQueryable<ActiveConversationDto> GetActiveConversations(
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            try
            {
                return messagingService.GetActiveConversations(GetAuthenticatedUserId(httpContextAccessor));
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado y searchTerm -> busca el término en sus mensajes -> página de Message
        [Authorize]
        [UsePaging(MaxPageSize = 50, IncludeTotalCount = true)]
        [UseProjection]
        public IQueryable<Message> SearchMyMessages(
            string searchTerm,
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            try
            {
                return messagingService.SearchMyMessages(GetAuthenticatedUserId(httpContextAccessor), searchTerm);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Experiencias del CV -> ordena por SortOrder y conserva IsHidden -> arreglo de CvExperienceDto
        private static IReadOnlyList<CvExperienceDto> MapExperiences(IEnumerable<UserCvExperience> items)
        {
            return items
                .OrderBy(item => item.SortOrder)
                .Select(item => new CvExperienceDto(
                    item.Id,
                    item.Company,
                    item.Role,
                    item.StartDate,
                    item.EndDate,
                    item.Location,
                    item.Description,
                    item.IsHidden,
                    item.SortOrder))
                .ToArray();
        }

        // Formación del CV -> ordena por SortOrder y conserva IsHidden -> arreglo de CvEducationDto
        private static IReadOnlyList<CvEducationDto> MapEducations(IEnumerable<UserCvEducation> items)
        {
            return items
                .OrderBy(item => item.SortOrder)
                .Select(item => new CvEducationDto(
                    item.Id,
                    item.Institution,
                    item.Degree,
                    item.StartDate,
                    item.EndDate,
                    item.Location,
                    item.Description,
                    item.IsHidden,
                    item.SortOrder))
                .ToArray();
        }

        // Proyectos del CV -> ordena por SortOrder y conserva IsHidden -> arreglo de CvProjectDto
        private static IReadOnlyList<CvProjectDto> MapProjects(IEnumerable<UserCvProject> items)
        {
            return items
                .OrderBy(item => item.SortOrder)
                .Select(item => new CvProjectDto(
                    item.Id,
                    item.Name,
                    item.Role,
                    item.StartDate,
                    item.EndDate,
                    item.Url,
                    item.Description,
                    item.IsHidden,
                    item.SortOrder))
                .ToArray();
        }

        // Habilidades del CV -> ordena por SortOrder y conserva IsHidden -> arreglo de CvSkillDto
        private static IReadOnlyList<CvSkillDto> MapSkills(IEnumerable<UserCvSkill> items)
        {
            return items
                .OrderBy(item => item.SortOrder)
                .Select(item => new CvSkillDto(
                    item.Id,
                    item.Name,
                    item.Level,
                    item.IsHidden,
                    item.SortOrder))
                .ToArray();
        }

        // Idiomas del CV -> ordena por SortOrder y conserva IsHidden -> arreglo de CvLanguageDto
        private static IReadOnlyList<CvLanguageDto> MapLanguages(IEnumerable<UserCvLanguage> items)
        {
            return items
                .OrderBy(item => item.SortOrder)
                .Select(item => new CvLanguageDto(
                    item.Id,
                    item.Name,
                    item.Level,
                    item.IsHidden,
                    item.SortOrder))
                .ToArray();
        }

        // Identidad del visitante -> consulta el rol de la cuenta activa -> rol o null
        private static async Task<string?> GetActiveViewerRoleAsync(
            OneItbContext context,
            Guid? viewerId,
            CancellationToken cancellationToken)
        {
            if (!viewerId.HasValue)
                return null;

            return await context.Users
                .AsNoTracking()
                .Where(user => user.Id == viewerId.Value && user.IsActive)
                .Select(user => user.Role)
                .SingleOrDefaultAsync(cancellationToken);
        }

        // targetEmail -> recorta y exige dirección simple de 6–254 caracteres -> correo o USER_ERROR
        private static string NormalizeSmokeTestEmail(string? targetEmail)
        {
            string normalized = (targetEmail ?? string.Empty).Trim();
            if (normalized.Length is < 6 or > 254)
                throw CreateUserError("El correo de destino no tiene un formato valido.");

            try
            {
                var address = new MailAddress(normalized);
                if (!string.Equals(address.Address, normalized, StringComparison.OrdinalIgnoreCase))
                    throw CreateUserError("El correo de destino no tiene un formato valido.");
                return address.Address;
            }
            catch (FormatException)
            {
                throw CreateUserError("El correo de destino no tiene un formato valido.");
            }
        }

        // message -> construye el error GraphQL con código USER_ERROR -> GraphQLException
        private static GraphQLException CreateUserError(string message)
        {
            return new GraphQLException(
                ErrorBuilder.New()
                    .SetMessage(message)
                    .SetCode("USER_ERROR")
                    .Build());
        }

        // ClaimTypes.NameIdentifier -> exige un GUID válido -> Guid o GraphQLException
        private static Guid GetAuthenticatedUserId(IHttpContextAccessor httpContextAccessor)
        {
            string? value = httpContextAccessor.HttpContext?.User
                .FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(value, out Guid userId))
                throw new GraphQLException("No se pudo identificar al usuario autenticado.");
            return userId;
        }

        // ClaimTypes.NameIdentifier -> intenta leer un GUID -> Guid o null
        private static Guid? TryGetAuthenticatedUserId(IHttpContextAccessor httpContextAccessor)
        {
            string? value = httpContextAccessor.HttpContext?.User
                .FindFirstValue(ClaimTypes.NameIdentifier);
            return Guid.TryParse(value, out Guid userId) ? userId : null;
        }

        // Claims de HttpContext -> toma el primer ClaimTypes.Role disponible -> rol o null
        private static string? GetAuthenticatedRole(IHttpContextAccessor httpContextAccessor)
        {
            return httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);
        }
    }
}
