using Microsoft.EntityFrameworkCore;
using OneItb.Entities.Models;
using Services.Notifications;
using Services.Social;

namespace Services.Moderation;

public partial class ModerationService
{
    // Autor y motivo -> registra la única apelación sobre una publicación desactivada -> moderación
    public async Task<Inquiry> SubmitInquiryAppealAsync(
        Guid actorId, Guid inquiryId, string reason, CancellationToken cancellationToken)
    {
        Inquiry inquiry = await LoadAppealInquiryAsync(inquiryId, cancellationToken);
        EnsureActiveAuthor(inquiry, actorId);
        if (inquiry.IsActive && !inquiry.IsHiddenByModerator)
            throw new InvalidOperationException("Solo podés apelar una publicación desactivada.");
        if (inquiry.AppealCount != 0)
            throw new InvalidOperationException("Esta publicación ya fue apelada.");

        inquiry.AppealReason = SocialService.RequireText(reason, 1000, "El motivo");
        inquiry.AppealCount = 1;
        inquiry.AppealStatus = "Pending";
        inquiry.UpdatedAt = DateTime.UtcNow;

        await NotifyModerationAsync("Hay una nueva apelación de una publicación.", cancellationToken);
        return inquiry;
    }

    // Moderación activa -> habilita edición o resuelve y audita la apelación -> aviso a su autor
    public async Task<Inquiry> RespondToInquiryAppealAsync(
        Guid actorId, Guid inquiryId, string action, string? moderatorMessage, CancellationToken cancellationToken)
    {
        await EnsureModeratorAsync(actorId, cancellationToken);
        Inquiry inquiry = await LoadAppealInquiryAsync(inquiryId, cancellationToken);
        if (inquiry.AppealStatus is not ("Pending" or "EditEnabled" or "Resubmitted"))
            throw new InvalidOperationException("La publicación no tiene una apelación abierta.");

        string? message = string.IsNullOrWhiteSpace(moderatorMessage)
            ? null
            : SocialService.RequireText(moderatorMessage, 1000, "El mensaje de moderación");
        (string status, string notice) = action switch
        {
            "EnableEdit" when inquiry.AppealStatus != "EditEnabled" =>
                ("EditEnabled", "Moderación habilitó la edición de tu publicación."),
            "Reactivate" => ("Approved", "Moderación aprobó tu apelación y reactivó tu publicación."),
            "KeepDeactivated" => ("Rejected", "Moderación rechazó tu apelación y la publicación sigue desactivada."),
            _ => throw new InvalidOperationException("La acción no está disponible para esta apelación.")
        };

        inquiry.AppealStatus = status;
        inquiry.CanAuthorEdit = status == "EditEnabled";
        inquiry.ModeratorAppealMessage = message;
        inquiry.UpdatedAt = DateTime.UtcNow;
        inquiry.IsActive = status == "Approved";
        if (inquiry.IsActive)
            inquiry.IsHiddenByModerator = false;

        if (!inquiry.CanAuthorEdit)
        {
            _context.ModerationAudits.Add(new ModerationAudit
            {
                ActorUserId = actorId,
                TargetInquiryId = inquiry.Id,
                Action = $"InquiryAppeal{status}",
                Summary = notice
            });
        }

        await NotificationService.SaveWithNotificationsAsync(
            _context, _notifications, new[] { inquiry.UserId }, NotificationType.ModerationAppeal,
            notice, $"/feed?inquiryId={inquiry.Id:D}", cancellationToken);
        return inquiry;
    }

    // Autor habilitado -> valida y guarda el texto, cierra el permiso de edición -> segunda revisión
    public async Task<Inquiry> UpdateAppealedInquiryAsync(
        Guid actorId, Guid inquiryId, string title, string content, CancellationToken cancellationToken)
    {
        Inquiry inquiry = await LoadAppealInquiryAsync(inquiryId, cancellationToken);
        EnsureActiveAuthor(inquiry, actorId);
        if (!inquiry.CanAuthorEdit || inquiry.AppealStatus != "EditEnabled")
            throw new InvalidOperationException("Moderación debe habilitar la edición de esta publicación.");

        string normalizedTitle = SocialService.RequireText(title, 200, "El título");
        string normalizedContent = SocialService.RequireText(content, 10000, "El contenido");
        SocialService.EnsureYouTubeLinkLimit(normalizedContent);

        inquiry.Title = normalizedTitle;
        inquiry.Content = normalizedContent;
        inquiry.CanAuthorEdit = false;
        inquiry.AppealStatus = "Resubmitted";
        inquiry.UpdatedAt = DateTime.UtcNow;

        await NotifyModerationAsync("Se reenviaron los cambios de una publicación apelada.", cancellationToken);
        return inquiry;
    }

    // Moderación activa -> consulta apelaciones incluso desactivadas -> pendientes y recientes primero
    public async Task<IReadOnlyList<Inquiry>> GetModerationAppealsAsync(Guid actorId, CancellationToken cancellationToken)
    {
        await EnsureModeratorAsync(actorId, cancellationToken);
        return await AppealInquiryGraph().AsNoTracking()
            .Where(inquiry => inquiry.AppealCount > 0)
            .OrderByDescending(inquiry => inquiry.AppealStatus == "Pending" || inquiry.AppealStatus == "Resubmitted")
            .ThenByDescending(inquiry => inquiry.UpdatedAt ?? inquiry.PublishDate)
            .ThenByDescending(inquiry => inquiry.Id)
            .ToListAsync(cancellationToken);
    }

    // Publicaciones -> omite el filtro público y carga autor y materia -> grafo de moderación
    private IQueryable<Inquiry> AppealInquiryGraph() => _context.Inquiries
        .IgnoreQueryFilters()
        .Include(inquiry => inquiry.User)
        .Include(inquiry => inquiry.Subject);

    // ID de publicación -> carga el registro, incluso oculto, para escritura -> Inquiry
    private async Task<Inquiry> LoadAppealInquiryAsync(Guid inquiryId, CancellationToken cancellationToken) =>
        await AppealInquiryGraph().SingleOrDefaultAsync(inquiry => inquiry.Id == inquiryId, cancellationToken)
            ?? throw new InvalidOperationException("La publicación no existe.");

    // Autor cargado e identidad -> exige titular activo -> permiso para operar sobre la apelación
    private static void EnsureActiveAuthor(Inquiry inquiry, Guid actorId)
    {
        if (inquiry.UserId != actorId || !inquiry.User.IsActive)
            throw new InvalidOperationException("Solo el autor activo puede gestionar esta apelación.");
    }

    // Cambios de apelación -> busca moderadores y administradores activos -> avisa tras guardar
    private async Task NotifyModerationAsync(string notice, CancellationToken cancellationToken)
    {
        Guid[] staffIds = await _context.Users.AsNoTracking()
            .Where(user => user.IsActive && (user.Role == "Moderador" || user.Role == "Administrador"))
            .Select(user => user.Id)
            .ToArrayAsync(cancellationToken);
        await NotificationService.SaveWithNotificationsAsync(
            _context, _notifications, staffIds, NotificationType.ModerationAppeal,
            notice, "/moderacion", cancellationToken);
    }
}
