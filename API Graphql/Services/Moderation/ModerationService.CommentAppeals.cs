using Microsoft.EntityFrameworkCore;
using OneItb.Entities.Models;
using Services.Notifications;
using Services.Social;

namespace Services.Moderation;

public partial class ModerationService
{
    // Autor y motivo -> registra una única apelación del comentario desactivado -> aviso a moderación
    public async Task<Comment> SubmitCommentAppealAsync(
        Guid actorId, Guid commentId, string reason, CancellationToken cancellationToken)
    {
        Comment comment = await LoadAppealCommentAsync(commentId, cancellationToken);
        EnsureActiveCommentAuthor(comment, actorId);
        if (comment.IsActive && !comment.IsHiddenByModerator)
            throw new InvalidOperationException("Solo podés apelar un comentario desactivado.");
        if (comment.AppealCount != 0)
            throw new InvalidOperationException("Este comentario ya fue apelado.");

        comment.AppealReason = SocialService.RequireText(reason, 1000, "El motivo");
        comment.AppealCount = 1;
        comment.AppealStatus = "Pending";
        comment.UpdatedAt = DateTime.UtcNow;

        await NotifyModerationAsync("Hay una nueva apelación de un comentario.", cancellationToken);
        return comment;
    }

    // Decisión de moderación -> cambia el estado y registra la acción -> aviso al autor
    public async Task<Comment> RespondToCommentAppealAsync(
        Guid actorId, Guid commentId, string action, string? moderatorMessage, CancellationToken cancellationToken)
    {
        await EnsureModeratorAsync(actorId, cancellationToken);
        Comment comment = await LoadAppealCommentAsync(commentId, cancellationToken);
        if (comment.AppealStatus is not ("Pending" or "EditEnabled" or "Resubmitted"))
            throw new InvalidOperationException("El comentario no tiene una apelación abierta.");

        string? message = string.IsNullOrWhiteSpace(moderatorMessage)
            ? null
            : SocialService.RequireText(moderatorMessage, 1000, "El mensaje de moderación");
        (string status, string notice) = action switch
        {
            "EnableEdit" when comment.AppealStatus != "EditEnabled" =>
                ("EditEnabled", "Moderación habilitó la edición de tu comentario."),
            "Reactivate" => ("Approved", "Moderación aprobó tu apelación y reactivó tu comentario."),
            "KeepDeactivated" => ("Rejected", "Moderación rechazó tu apelación y el comentario sigue desactivado."),
            _ => throw new InvalidOperationException("La acción no está disponible para esta apelación.")
        };

        comment.AppealStatus = status;
        comment.CanAuthorEdit = status == "EditEnabled";
        comment.ModeratorAppealMessage = message;
        comment.UpdatedAt = DateTime.UtcNow;
        comment.IsActive = status == "Approved";
        if (comment.IsActive)
            comment.IsHiddenByModerator = false;

        _context.ModerationAudits.Add(new ModerationAudit
        {
            ActorUserId = actorId,
            TargetInquiryId = comment.InquiryId,
            TargetCommentId = comment.Id,
            Action = $"CommentAppeal{status}",
            Summary = notice
        });
        await NotificationService.SaveWithNotificationsAsync(
            _context, _notifications, new[] { comment.UserId }, NotificationType.ModerationAppeal,
            notice, CommentAppealUrl(comment), cancellationToken);
        return comment;
    }

    // Autor habilitado -> guarda el texto y consume el permiso -> comentario en revisión
    public async Task<Comment> UpdateAppealedCommentAsync(
        Guid actorId, Guid commentId, string content, CancellationToken cancellationToken)
    {
        Comment comment = await LoadAppealCommentAsync(commentId, cancellationToken);
        EnsureActiveCommentAuthor(comment, actorId);
        if (!comment.CanAuthorEdit || comment.AppealStatus != "EditEnabled")
            throw new InvalidOperationException("Moderación debe habilitar la edición de este comentario.");

        comment.Content = SocialService.RequireText(content, 1000, "El comentario");
        comment.CanAuthorEdit = false;
        comment.AppealStatus = "Resubmitted";
        comment.UpdatedAt = DateTime.UtcNow;

        await NotifyModerationAsync("Se reenviaron los cambios de un comentario apelado.", cancellationToken);
        return comment;
    }

    // Moderación activa -> consulta comentarios apelados -> pendientes y recientes primero
    public async Task<IReadOnlyList<Comment>> GetModerationCommentAppealsAsync(
        Guid actorId, CancellationToken cancellationToken)
    {
        await EnsureModeratorAsync(actorId, cancellationToken);
        return await AppealCommentGraph().AsNoTracking()
            .Where(comment => comment.AppealCount > 0)
            .OrderByDescending(comment => comment.AppealStatus == "Pending" || comment.AppealStatus == "Resubmitted")
            .ThenByDescending(comment => comment.UpdatedAt ?? comment.CreatedAt)
            .ThenByDescending(comment => comment.Id)
            .ToListAsync(cancellationToken);
    }

    // Autor activo y publicación -> recupera únicamente sus comentarios desactivados -> apelaciones propias
    public async Task<IReadOnlyList<Comment>> GetMyDeactivatedCommentsAsync(
        Guid actorId, Guid inquiryId, CancellationToken cancellationToken) =>
        await AppealCommentGraph().AsNoTracking()
            .Where(comment => comment.InquiryId == inquiryId && comment.UserId == actorId && comment.User.IsActive &&
                (!comment.IsActive || comment.IsHiddenByModerator))
            .OrderByDescending(comment => comment.CreatedAt)
            .ThenByDescending(comment => comment.Id)
            .ToListAsync(cancellationToken);

    private IQueryable<Comment> AppealCommentGraph() => _context.Comments.IgnoreQueryFilters()
        .Include(comment => comment.User);

    // ID -> recupera el comentario incluso desactivado -> entidad para escritura
    private async Task<Comment> LoadAppealCommentAsync(Guid commentId, CancellationToken cancellationToken) =>
        await AppealCommentGraph().SingleOrDefaultAsync(comment => comment.Id == commentId, cancellationToken)
            ?? throw new InvalidOperationException("El comentario no existe.");

    // Identidad y autor -> comprueba titularidad y actividad -> acceso a la apelación
    private static void EnsureActiveCommentAuthor(Comment comment, Guid actorId)
    {
        if (comment.UserId != actorId || !comment.User.IsActive)
            throw new InvalidOperationException("Solo el autor activo puede gestionar esta apelación.");
    }

    private static string CommentAppealUrl(Comment comment) =>
        $"/feed?inquiryId={comment.InquiryId:D}&commentId={comment.Id:D}";
}
