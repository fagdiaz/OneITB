using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;
using Services.Notifications;

namespace Services.Moderation
{
    public partial class ModerationService : IModerationService
    {
        private readonly OneItbContext _context;
        private readonly INotificationService? _notifications;

        public ModerationService(OneItbContext context, INotificationService? notifications = null)
        {
            _context = context;
            _notifications = notifications;
        }

        // CommunityReports -> omite filtros y ordena por fecha descendente -> consulta sin tracking
        public IQueryable<CommunityReport> GetCommunityReports()
        {
            return _context.CommunityReports
                .IgnoreQueryFilters()
                .AsNoTracking()
                .OrderByDescending(report => report.CreatedAt);
        }

        private const int MaxModerationSearchLength = 254;
        private const string SearchCollation = "Latin1_General_100_CI_AI";

        // Rol y búsqueda -> filtra publicaciones y cuenta reportes directos -> página ordenada
        public IQueryable<Inquiry> GetModerationInquiries(bool? visible, string? searchTerm, Guid actorId, bool isModerator)
        {
            IQueryable<Inquiry> query = _context.Inquiries.IgnoreQueryFilters().AsNoTracking()
                .Include(inquiry => inquiry.User)
                .Include(inquiry => inquiry.Subject);
            var reports = _context.CommunityReports.IgnoreQueryFilters().Where(report => report.CommentId == null);
            string term = searchTerm?.Trim().ToLowerInvariant() ?? string.Empty;
            if (visible.HasValue)
                query = query.Where(inquiry => (inquiry.IsActive && !inquiry.IsHiddenByModerator) == visible.Value);

            if (term.Length > MaxModerationSearchLength)
                query = query.Where(inquiry => false);
            else if (term.Length > 0)
            {
                bool useSqlServer = _context.Database.IsSqlServer();
                query = query.Where(inquiry =>
                    inquiry.Id.ToString().ToLower().Contains(term) ||
                    inquiry.Title.ToLower().Contains(term) ||
                    inquiry.Content.ToLower().Contains(term) ||
                    (inquiry.Subject != null && inquiry.Subject.Name.ToLower().Contains(term)) ||
                    (useSqlServer
                        ? EF.Functions.Collate(inquiry.User.FirstName + " " + inquiry.User.LastName, SearchCollation)
                        : (inquiry.User.FirstName + " " + inquiry.User.LastName).ToLower()).Contains(term) ||
                    ((!isModerator || inquiry.UserId == actorId) && inquiry.User.Account != null &&
                        inquiry.User.Account.Email.ToLower().Contains(term)));
            }
            else if (isModerator)
                query = query.Where(inquiry => !inquiry.IsActive || inquiry.IsHiddenByModerator ||
                    reports.Any(report => report.InquiryId == inquiry.Id));

            return query.OrderByDescending(inquiry => reports.Count(report => report.InquiryId == inquiry.Id))
                .ThenByDescending(inquiry => inquiry.PublishDate)
                .ThenByDescending(inquiry => inquiry.Id);
        }

        // Rol y búsqueda -> filtra comentarios y cuenta sus reportes -> página ordenada
        public IQueryable<Comment> GetModerationComments(bool? visible, string? searchTerm, Guid actorId, bool isModerator)
        {
            IQueryable<Comment> query = _context.Comments.IgnoreQueryFilters().AsNoTracking()
                .Include(comment => comment.User)
                .Include(comment => comment.Inquiry);
            var reports = _context.CommunityReports.IgnoreQueryFilters().Where(report => report.CommentId != null);
            string term = searchTerm?.Trim().ToLowerInvariant() ?? string.Empty;
            if (visible.HasValue)
                query = query.Where(comment => (comment.IsActive && !comment.IsHiddenByModerator) == visible.Value);

            if (term.Length > MaxModerationSearchLength)
                query = query.Where(comment => false);
            else if (term.Length > 0)
            {
                bool useSqlServer = _context.Database.IsSqlServer();
                query = query.Where(comment =>
                    comment.Id.ToString().ToLower().Contains(term) ||
                    comment.InquiryId.ToString().ToLower().Contains(term) ||
                    comment.Content.ToLower().Contains(term) ||
                    comment.Inquiry.Title.ToLower().Contains(term) ||
                    comment.Inquiry.Content.ToLower().Contains(term) ||
                    (useSqlServer
                        ? EF.Functions.Collate(comment.User.FirstName + " " + comment.User.LastName, SearchCollation)
                        : (comment.User.FirstName + " " + comment.User.LastName).ToLower()).Contains(term) ||
                    ((!isModerator || comment.UserId == actorId) && comment.User.Account != null &&
                        comment.User.Account.Email.ToLower().Contains(term)));
            }
            else if (isModerator)
                query = query.Where(comment => !comment.IsActive || comment.IsHiddenByModerator ||
                    reports.Any(report => report.CommentId == comment.Id));

            return query.OrderByDescending(comment => reports.Count(report => report.CommentId == comment.Id))
                .ThenByDescending(comment => comment.CreatedAt)
                .ThenByDescending(comment => comment.Id);
        }

        // Decisión del moderador -> guarda el estado y la auditoría juntos -> reporte
        public async Task<CommunityReport> UpdateReportStatusAsync(
            Guid actorUserId, Guid reportId, string status, CancellationToken cancellationToken)
        {
            await EnsureModeratorAsync(actorUserId, cancellationToken);
            if (string.IsNullOrWhiteSpace(status) || status.Length > 20)
                throw new ArgumentException("El estado del reporte es inválido.");

            CommunityReport report = await GetReportForModerationAsync(reportId, cancellationToken);
            if (ApplyReportStatus(actorUserId, report, status))
                await _context.SaveChangesAsync(cancellationToken);
            return report;
        }

        // Publicación -> registra el cambio de visibilidad y avisa al autor si se oculta -> estado persistido
        public async Task<Inquiry> ModerateInquiryVisibilityAsync(
            Guid actorUserId,
            Guid inquiryId,
            bool isHidden,
            string reason,
            CancellationToken cancellationToken = default,
            bool reactivateInactive = false,
            Guid? reportId = null)
        {
            await EnsureModeratorAsync(actorUserId, cancellationToken);
            string normalizedReason = NormalizeModerationReason(reason);

            Inquiry inquiry = await _context.Inquiries
                .IgnoreQueryFilters()
                .SingleOrDefaultAsync(item => item.Id == inquiryId, cancellationToken)
                ?? throw new InvalidOperationException("La publicacion no existe.");

            bool reactivate = !isHidden && reactivateInactive && !inquiry.IsActive;
            bool visibilityChanged = inquiry.IsHiddenByModerator != isHidden || reactivate;
            if (visibilityChanged && !isHidden && inquiry.AppealStatus is not (null or "Approved"))
                throw new InvalidOperationException("Resolvé la apelación para restaurar esta publicación.");

            bool reportChanged = await ResolveVisibilityReportAsync(
                actorUserId, reportId, isHidden, inquiry.Id, null, cancellationToken);
            if (!visibilityChanged)
            {
                if (reportChanged)
                    await _context.SaveChangesAsync(cancellationToken);
                return inquiry;
            }

            inquiry.IsHiddenByModerator = isHidden;
            if (reactivate)
                inquiry.IsActive = true;
            inquiry.UpdatedAt = DateTime.UtcNow;
            _context.ModerationAudits.Add(new ModerationAudit
            {
                Id = Guid.NewGuid(),
                ActorUserId = actorUserId,
                TargetInquiryId = inquiry.Id,
                TargetReportId = reportId,
                Action = isHidden ? "HideInquiry" : "RestoreInquiry",
                Summary = normalizedReason,
                CreatedAt = DateTime.UtcNow
            });

            if (isHidden)
                await NotificationService.SaveWithNotificationsAsync(
                    _context, _notifications, new[] { inquiry.UserId }, NotificationType.ModerationAppeal,
                    "Moderación desactivó tu publicación.", $"/feed?inquiryId={inquiry.Id:D}", cancellationToken);
            else
                await _context.SaveChangesAsync(cancellationToken);
            return inquiry;
        }

        // Comentario -> registra el cambio de visibilidad y avisa al autor si se oculta -> estado persistido
        public async Task<Comment> ModerateCommentVisibilityAsync(
            Guid actorUserId,
            Guid commentId,
            bool isHidden,
            string reason,
            CancellationToken cancellationToken = default,
            bool reactivateInactive = false,
            Guid? reportId = null)
        {
            await EnsureModeratorAsync(actorUserId, cancellationToken);
            string normalizedReason = NormalizeModerationReason(reason);

            Comment comment = await _context.Comments
                .IgnoreQueryFilters()
                .SingleOrDefaultAsync(item => item.Id == commentId, cancellationToken)
                ?? throw new InvalidOperationException("El comentario no existe.");

            bool reactivate = !isHidden && reactivateInactive && !comment.IsActive;
            bool visibilityChanged = comment.IsHiddenByModerator != isHidden || reactivate;
            if (visibilityChanged && !isHidden && comment.AppealStatus is ("Pending" or "EditEnabled" or "Resubmitted"))
                throw new InvalidOperationException("Resolvé la apelación abierta para reactivar el comentario.");

            bool reportChanged = await ResolveVisibilityReportAsync(
                actorUserId, reportId, isHidden, comment.InquiryId, comment.Id, cancellationToken);
            if (!visibilityChanged)
            {
                if (reportChanged)
                    await _context.SaveChangesAsync(cancellationToken);
                return comment;
            }

            comment.IsHiddenByModerator = isHidden;
            if (reactivate)
                comment.IsActive = true;
            comment.UpdatedAt = DateTime.UtcNow;
            _context.ModerationAudits.Add(new ModerationAudit
            {
                Id = Guid.NewGuid(),
                ActorUserId = actorUserId,
                TargetInquiryId = comment.InquiryId,
                TargetCommentId = comment.Id,
                TargetReportId = reportId,
                Action = isHidden ? "HideComment" : "RestoreComment",
                Summary = normalizedReason,
                CreatedAt = DateTime.UtcNow
            });

            if (isHidden)
                await NotificationService.SaveWithNotificationsAsync(
                    _context, _notifications, new[] { comment.UserId }, NotificationType.ModerationAppeal,
                    "Moderación desactivó tu comentario.", CommentAppealUrl(comment), cancellationToken);
            else
                await _context.SaveChangesAsync(cancellationToken);
            return comment;
        }

        // ID informado -> valida que el reporte corresponda al contenido desactivado -> resolución
        private async Task<bool> ResolveVisibilityReportAsync(
            Guid actorUserId, Guid? reportId, bool isHidden, Guid inquiryId, Guid? commentId,
            CancellationToken cancellationToken)
        {
            if (reportId is not Guid id)
                return false;
            if (!isHidden)
                throw new ArgumentException("Solo se puede resolver un reporte al desactivar su contenido.");

            CommunityReport report = await GetReportForModerationAsync(id, cancellationToken);
            if (report.InquiryId != inquiryId || report.CommentId != commentId)
                throw new InvalidOperationException("El reporte no corresponde al contenido seleccionado.");

            return ApplyReportStatus(actorUserId, report, "Resolved");
        }

        // ID de reporte -> incluye reportes de contenido desactivado -> reporte editable
        private async Task<CommunityReport> GetReportForModerationAsync(Guid reportId, CancellationToken cancellationToken) =>
            await _context.CommunityReports.IgnoreQueryFilters()
                .SingleOrDefaultAsync(report => report.Id == reportId, cancellationToken)
                ?? throw new InvalidOperationException("Reporte no encontrado.");

        // Nuevo estado -> prepara el cambio y registra sus objetivos exactos -> unidad de guardado
        private bool ApplyReportStatus(Guid actorUserId, CommunityReport report, string status)
        {
            if (report.Status == status)
                return false;

            report.Status = status;
            _context.ModerationAudits.Add(new ModerationAudit
            {
                ActorUserId = actorUserId,
                TargetInquiryId = report.InquiryId,
                TargetCommentId = report.CommentId,
                TargetReportId = report.Id,
                Action = "UpdateReportStatus",
                Summary = status switch
                {
                    "Resolved" => "Reporte resuelto.",
                    "Rejected" => "Reporte rechazado.",
                    _ => $"Reporte actualizado a {status}."
                },
                CreatedAt = DateTime.UtcNow
            });
            return true;
        }

        // ModerationAudits -> omite filtros y acota de 1 a 100 entradas -> auditorías más recientes
        public IQueryable<ModerationAudit> GetModerationAudits(int first)
        {
            int limit = Math.Clamp(first, 1, 100);
            return _context.ModerationAudits
                .IgnoreQueryFilters()
                .AsNoTracking()
                .Include(audit => audit.ActorUser)
                .Include(audit => audit.TargetUser)
                .Include(audit => audit.TargetInquiry)
                .Include(audit => audit.TargetComment)
                .Include(audit => audit.TargetReport)
                .OrderByDescending(audit => audit.CreatedAt)
                .ThenByDescending(audit => audit.Id)
                .Take(limit);
        }

        // Usuario activo -> valida Inquiry y motivo, bloquea pendientes duplicados -> CommunityReport
        public async Task<CommunityReport> ReportInquiryAsync(
            Guid reporterId,
            Guid inquiryId,
            string reason,
            CancellationToken cancellationToken = default)
        {
            string normalizedReason = reason?.Trim() ?? string.Empty;
            if (normalizedReason.Length == 0)
                throw new ArgumentException("El motivo del reporte no puede estar vacÃ­o.");
            if (normalizedReason.Length > 500)
                throw new ArgumentException("El motivo del reporte no puede superar 500 caracteres.");

            if (!await _context.Inquiries.AnyAsync(
                    inquiry => inquiry.Id == inquiryId,
                    cancellationToken))
                throw new InvalidOperationException("La publicaciÃ³n no existe.");

            if (!await _context.Users.AnyAsync(
                    user => user.Id == reporterId && user.IsActive,
                    cancellationToken))
                throw new InvalidOperationException("El usuario autenticado no estÃ¡ disponible.");

            bool alreadyPending = await _context.CommunityReports.AnyAsync(
                report =>
                    report.ReporterId == reporterId &&
                    report.InquiryId == inquiryId &&
                    report.Status == "Pending",
                cancellationToken);

            if (alreadyPending)
                throw new InvalidOperationException("Ya enviaste un reporte pendiente para esta publicaciÃ³n.");

            var report = new CommunityReport
            {
                ReporterId = reporterId,
                InquiryId = inquiryId,
                Reason = normalizedReason
            };

            _context.CommunityReports.Add(report);
            await _context.SaveChangesAsync(cancellationToken);
            return report;
        }

        // Acción y resumen -> valida longitudes y exige algún objetivo -> ModerationAudit persistida
        public async Task RecordAuditAsync(
            Guid actorUserId,
            string action,
            string summary,
            Guid? targetUserId = null,
            Guid? targetInquiryId = null,
            Guid? targetCommentId = null,
            Guid? targetReportId = null,
            CancellationToken cancellationToken = default)
        {
            string normalizedAction = action?.Trim() ?? string.Empty;
            string normalizedSummary = summary?.Trim() ?? string.Empty;
            if (normalizedAction.Length == 0 || normalizedAction.Length > 80)
                throw new ArgumentException("La accion de auditoria es invalida.");
            if (normalizedSummary.Length == 0 || normalizedSummary.Length > 500)
                throw new ArgumentException("El resumen de auditoria es invalido.");
            if (!targetUserId.HasValue && !targetInquiryId.HasValue && !targetCommentId.HasValue && !targetReportId.HasValue)
                throw new ArgumentException("La auditoria debe tener un objetivo.");

            _context.ModerationAudits.Add(new ModerationAudit
            {
                ActorUserId = actorUserId,
                Action = normalizedAction,
                Summary = normalizedSummary,
                TargetUserId = targetUserId,
                TargetInquiryId = targetInquiryId,
                TargetCommentId = targetCommentId,
                TargetReportId = targetReportId,
                CreatedAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync(cancellationToken);
        }

        // Actor -> exige usuario activo con rol Administrador o Moderador -> permiso para moderar
        private async Task EnsureModeratorAsync(Guid actorUserId, CancellationToken cancellationToken)
        {
            string? role = await _context.Users
                .AsNoTracking()
                .Where(user => user.Id == actorUserId && user.IsActive)
                .Select(user => user.Role)
                .SingleOrDefaultAsync(cancellationToken);

            if (role is not ("Administrador" or "Moderador"))
                throw new InvalidOperationException("No tenes permisos para moderar contenido.");
        }

        // Motivo de moderación -> recorta espacios y exige de 5 a 500 caracteres -> motivo normalizado
        private static string NormalizeModerationReason(string reason)
        {
            string normalized = reason?.Trim() ?? string.Empty;
            if (normalized.Length < 5)
                throw new ArgumentException("El motivo de moderacion debe tener al menos 5 caracteres.");
            if (normalized.Length > 500)
                throw new ArgumentException("El motivo de moderacion no puede superar 500 caracteres.");
            return normalized;
        }
    }
}
