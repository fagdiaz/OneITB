using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using Services.Notifications;

namespace Services.Support;

public sealed class SupportTicketService(OneItbContext context, INotificationService? notifications = null)
    : ISupportTicketService
{
    public const string LegacyDerivedStatus = "DerivedToProfessor";
    private const int CommentPageSize = 30;
    private const int CommentMaxLength = 1500;

    // Usuario activo y texto -> valida los campos obligatorios -> ticket pendiente
    public async Task<SupportTicket> CreateAsync(
        Guid userId, string subject, string description, CancellationToken cancellationToken)
    {
        if (!await context.Users.AsNoTracking().AnyAsync(user => user.Id == userId && user.IsActive, cancellationToken))
            throw new InvalidOperationException("El usuario no existe o está inactivo.");
        var ticket = new SupportTicket
        {
            UserId = userId,
            Subject = RequireText(subject, 160, "El asunto"),
            Description = RequireText(description, 2000, "La descripción")
        };
        context.SupportTickets.Add(ticket);
        await context.SaveChangesAsync(cancellationToken);
        return await TicketGraph().SingleAsync(item => item.Id == ticket.Id, cancellationToken);
    }

    // Identidad autenticada -> filtra por titular -> tickets propios más recientes primero
    public async Task<IReadOnlyList<SupportTicket>> GetMineAsync(Guid userId, CancellationToken cancellationToken) =>
        await TicketGraph().Where(ticket => ticket.UserId == userId && ticket.User.IsActive)
            .OrderByDescending(ticket => ticket.CreatedAt).ThenByDescending(ticket => ticket.Id)
            .ToListAsync(cancellationToken);

    // Administrador activo y estado opcional -> filtra y ordena tickets -> bandeja de soporte
    public async Task<IReadOnlyList<SupportTicket>> GetAllAsync(
        Guid actorId, string? status, CancellationToken cancellationToken)
    {
        await EnsureAdminAsync(actorId, cancellationToken);
        if (status is not (null or "Pending" or "InProgress" or "Approved" or "Rejected" or LegacyDerivedStatus))
            throw new InvalidOperationException("El estado del ticket no es válido.");

        if (status == LegacyDerivedStatus)
            status = "InProgress";
        return await OrderQueue(TicketGraph().Where(ticket => status == null || ticket.Status == status ||
            (status == "InProgress" && ticket.Status == LegacyDerivedStatus)))
            .ToListAsync(cancellationToken);
    }

    // Identidad activa -> filtra por profesor asignado -> bandeja personal de derivaciones
    public async Task<IReadOnlyList<SupportTicket>> GetAssignedAsync(Guid actorId, CancellationToken cancellationToken)
    {
        if (await GetActiveRoleAsync(actorId, cancellationToken) is not ("Profesor" or "Administrador"))
            throw new InvalidOperationException("No tenés permisos para consultar tickets derivados.");

        return await OrderQueue(TicketGraph().Where(ticket => ticket.AssignedProfessorId == actorId))
            .ToListAsync(cancellationToken);
    }

    // Identidad y página -> autoriza el ticket y lee su actividad -> detalle con hilo paginado
    public async Task<SupportTicketDetail> GetDetailAsync(
        Guid actorId, Guid ticketId, int page, CancellationToken cancellationToken)
    {
        if (page < 0 || page > int.MaxValue / CommentPageSize)
            throw new InvalidOperationException("La página de comentarios no es válida.");

        string? role = await GetActiveRoleAsync(actorId, cancellationToken);
        var ticket = await AccessibleTickets(TicketGraph(), actorId, role)
            .SingleOrDefaultAsync(item => item.Id == ticketId, cancellationToken)
            ?? throw new InvalidOperationException("El ticket de soporte no está disponible.");
        var comments = await context.SupportTicketComments.AsNoTracking()
            .Where(comment => comment.TicketId == ticket.Id)
            .Include(comment => comment.Author)
            .OrderByDescending(comment => comment.CreatedAt).ThenByDescending(comment => comment.Id)
            .Skip(page * CommentPageSize).Take(CommentPageSize + 1).ToListAsync(cancellationToken);

        bool hasOlderComments = comments.Count > CommentPageSize;
        if (hasOlderComments)
            comments.RemoveAt(CommentPageSize);
        comments.Reverse();
        return new SupportTicketDetail(ticket, comments, hasOlderComments);
    }

    // Administrador activo -> recupera profesores activos ordenados por apellido -> selector de derivación
    public async Task<IReadOnlyList<User>> GetAssignableProfessorsAsync(Guid actorId, CancellationToken cancellationToken)
    {
        await EnsureAdminAsync(actorId, cancellationToken);
        return await context.Users.AsNoTracking()
            .Where(user => user.IsActive && user.Role == "Profesor")
            .OrderBy(user => user.LastName).ThenBy(user => user.FirstName).ThenBy(user => user.Id)
            .ToListAsync(cancellationToken);
    }

    // Administrador y profesor vigente -> asigna un ticket abierto -> aviso al profesor
    public async Task<SupportTicket> DeriveAsync(
        Guid actorId, Guid ticketId, Guid professorId, string derivationNote, CancellationToken cancellationToken)
    {
        await EnsureAdminAsync(actorId, cancellationToken);
        if (await GetActiveRoleAsync(professorId, cancellationToken) != "Profesor")
            throw new InvalidOperationException("Seleccioná un profesor activo.");

        string note = RequireText(derivationNote, 1000, "La nota de derivación");
        SupportTicket ticket = await LoadTicketAsync(ticketId, actorId, "Administrador", cancellationToken);
        if (!IsOpen(ticket.Status) || ticket.AssignedProfessorId.HasValue)
            throw new InvalidOperationException("Solo se pueden derivar tickets abiertos sin profesor asignado.");

        ticket.AssignedProfessorId = professorId;
        ticket.DerivationNote = note;
        ticket.UpdatedAt = DateTime.UtcNow;
        await NotificationService.SaveWithNotificationsAsync(
            context, notifications, new[] { professorId }, NotificationType.SupportTicket,
            $"Te derivaron un ticket de soporte: {ticket.Subject}", TicketActionUrl(ticket.Id, "assigned"),
            cancellationToken);
        return await TicketGraph().SingleAsync(item => item.Id == ticket.Id, cancellationToken);
    }

    // Resolución anterior -> conserva el argumento obligatorio -> flujo común de cierre
    public Task<SupportTicket> ResolveAsync(
        Guid actorId, Guid ticketId, string status, string adminResponse, CancellationToken cancellationToken)
    {
        if (status is not ("Approved" or "Rejected"))
            throw new InvalidOperationException("El estado de resolución debe ser Approved o Rejected.");
        return UpdateStatusAsync(actorId, ticketId, status, RequireText(adminResponse, CommentMaxLength, "La respuesta"),
            cancellationToken);
    }

    // Titular o responsable -> valida el intercambio, la apelación y la antigüedad -> comentario persistente
    public async Task<SupportTicket> AddCommentAsync(
        Guid actorId, Guid ticketId, string message, CancellationToken cancellationToken)
    {
        string? role = await GetActiveRoleAsync(actorId, cancellationToken);
        SupportTicket ticket = await LoadTicketAsync(ticketId, actorId, role, cancellationToken);
        DateTime now = DateTime.UtcNow;
        bool isOwner = role is not null && ticket.UserId == actorId;
        bool isAppeal = isOwner && ticket.Status == "Rejected" && ticket.AppealedAt is null;
        bool isFollowUp = isOwner && CanSendFollowUp(ticket, now);
        bool isOwnerReply = isOwner && NormalizeStatus(ticket.Status) == "InProgress";
        bool isStaffReply = CanManage(ticket, actorId, role) && IsOpen(ticket.Status);
        if (!isAppeal && !isFollowUp && !isOwnerReply && !isStaffReply)
            throw new InvalidOperationException("No podés comentar en este ticket de soporte.");

        string comment = RequireText(message, CommentMaxLength, "El comentario");
        if (isAppeal)
        {
            ticket.AppealedAt = now;
            ticket.Status = "Pending";
            ticket.ResolvedAt = null;
            ticket.ResolvedByUserId = null;
        }
        else if (!isOwner && ticket.Status == "Pending")
        {
            ticket.Status = "InProgress";
        }

        if (isFollowUp)
            ticket.IsHighPriority = true;
        AppendComment(ticket.Id, actorId, comment, isAppeal, now);
        ticket.Status = NormalizeStatus(ticket.Status);
        ticket.UpdatedAt = now;

        Guid[] recipients = [ticket.UserId];
        string tab = "mine";
        if (isOwner)
        {
            Guid? professorId = ticket.AssignedProfessorId;
            if (professorId is Guid assignedId && assignedId != actorId &&
                await GetActiveRoleAsync(assignedId, cancellationToken) == "Profesor")
            {
                recipients = [assignedId];
                tab = "assigned";
            }
            else
            {
                recipients = await GetAdminIdsAsync(actorId, cancellationToken);
                tab = "admin";
            }
        }

        string action = isAppeal ? "Apelación" : isFollowUp ? "Seguimiento de alta prioridad" : "Nuevo comentario";
        await NotificationService.SaveWithNotificationsAsync(context, notifications, recipients,
            NotificationType.SupportTicket, $"{action} en tu bandeja de soporte ({ticket.Subject}): {comment}",
            TicketActionUrl(ticket.Id, tab), cancellationToken);
        return await TicketGraph().SingleAsync(item => item.Id == ticket.Id, cancellationToken);
    }

    // Responsable y decisión -> actualiza estado, comentario y resolución -> avisa a los interesados
    public async Task<SupportTicket> UpdateStatusAsync(
        Guid actorId, Guid ticketId, string status, string? note, CancellationToken cancellationToken)
    {
        string? role = await GetActiveRoleAsync(actorId, cancellationToken);
        if (status is not ("InProgress" or "Approved" or "Rejected"))
            throw new InvalidOperationException("El estado del ticket no es válido.");

        SupportTicket ticket = await LoadTicketAsync(ticketId, actorId, role, cancellationToken);
        if (!CanManage(ticket, actorId, role))
            throw new InvalidOperationException("No tenés permisos para actualizar este ticket.");
        if (!IsOpen(ticket.Status) || NormalizeStatus(ticket.Status) == status)
            throw new InvalidOperationException("El ticket ya tiene ese estado o está resuelto.");

        DateTime now = DateTime.UtcNow;
        string? response = string.IsNullOrWhiteSpace(note) ? null : RequireText(note, CommentMaxLength, "La nota");
        ticket.Status = status;
        ticket.UpdatedAt = now;
        if (status != "InProgress")
        {
            ticket.ResolutionNote = response;
            ticket.ResolvedAt = now;
            ticket.ResolvedByUserId = actorId;
        }
        if (response is not null)
            AppendComment(ticket.Id, actorId, response, false, now);

        string outcome = status switch
        {
            "Approved" => "fue aprobado",
            "Rejected" => "fue rechazado",
            _ => "pasó a En proceso"
        };
        string detail = response is null ? "." : $": {response}";
        var notices = new List<Notification>();
        if (ticket.UserId != actorId)
        {
            notices.AddRange(await NotificationService.PrepareNotificationsAsync(context, [ticket.UserId],
                NotificationType.SupportTicket, $"Tu ticket {outcome}{detail}", TicketActionUrl(ticket.Id, "mine"),
                cancellationToken));
        }
        if (status != "InProgress" && role == "Profesor")
        {
            var adminIds = await GetAdminIdsAsync(ticket.UserId, cancellationToken);
            notices.AddRange(await NotificationService.PrepareNotificationsAsync(context, adminIds,
                NotificationType.SupportTicket, $"El ticket «{ticket.Subject}» {outcome}{detail}",
                TicketActionUrl(ticket.Id, "admin"), cancellationToken));
        }
        else if (ticket.AssignedProfessorId is Guid professorId && professorId != actorId &&
            professorId != ticket.UserId && await GetActiveRoleAsync(professorId, cancellationToken) == "Profesor")
        {
            notices.AddRange(await NotificationService.PrepareNotificationsAsync(context, [professorId],
                NotificationType.SupportTicket, $"El ticket «{ticket.Subject}» {outcome}{detail}",
                TicketActionUrl(ticket.Id, "assigned"), cancellationToken));
        }
        context.Notifications.AddRange(notices);
        await context.SaveChangesAsync(cancellationToken);
        if (notifications is not null)
        {
            foreach (Notification notice in notices)
                await notifications.PublishCommittedAsync(notice.Id, cancellationToken);
        }
        return await TicketGraph().SingleAsync(item => item.Id == ticket.Id, cancellationToken);
    }

    // Fecha UTC y plazo -> cuenta días hábiles completos conservando la hora -> elegibilidad de seguimiento
    public static bool HasElapsedBusinessDays(DateTime createdAtUtc, DateTime nowUtc, int businessDays = 4)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(businessDays);
        if (nowUtc < createdAtUtc)
            return false;

        int elapsedDays = (nowUtc - createdAtUtc).Days;
        for (int day = 1; day <= elapsedDays && businessDays > 0; day++)
        {
            if (createdAtUtc.AddDays(day).DayOfWeek is not (DayOfWeek.Saturday or DayOfWeek.Sunday))
                businessDays--;
        }
        return businessDays == 0;
    }

    public static string NormalizeStatus(string status) => status == LegacyDerivedStatus ? "InProgress" : status;

    private static bool IsOpen(string status) => NormalizeStatus(status) is "Pending" or "InProgress";

    public static bool CanSendFollowUp(SupportTicket ticket, DateTime nowUtc) =>
        IsOpen(ticket.Status) && !ticket.IsHighPriority && HasElapsedBusinessDays(ticket.CreatedAt, nowUtc);

    private static bool CanManage(SupportTicket ticket, Guid actorId, string? role) =>
        role == "Administrador" || (role == "Profesor" && ticket.AssignedProfessorId == actorId);

    private static string TicketActionUrl(Guid ticketId, string tab) =>
        $"/profile?supportTicket={ticketId:D}&supportTab={tab}";

    // Consulta e identidad -> limita tickets al titular o responsable vigente -> acceso de lectura
    private static IQueryable<SupportTicket> AccessibleTickets(IQueryable<SupportTicket> tickets, Guid actorId, string? role)
    {
        if (role is null)
            return tickets.Where(ticket => false);
        if (role == "Administrador")
            return tickets;
        return tickets.Where(ticket => ticket.UserId == actorId ||
            (role == "Profesor" && ticket.AssignedProfessorId == actorId));
    }

    // Ticket y contenido validado -> agrega una entrada al contexto -> guardado junto al cambio de estado
    private void AppendComment(Guid ticketId, Guid authorId, string message, bool isAppeal, DateTime createdAt) =>
        context.SupportTicketComments.Add(new SupportTicketComment
        {
            TicketId = ticketId, AuthorId = authorId, Message = message, IsAppeal = isAppeal, CreatedAt = createdAt
        });

    // Actor excluido -> consulta administradores activos -> destinatarios de la bandeja general
    private Task<Guid[]> GetAdminIdsAsync(Guid excludedId, CancellationToken cancellationToken) =>
        context.Users.AsNoTracking()
            .Where(user => user.IsActive && user.Role == "Administrador" && user.Id != excludedId)
            .Select(user => user.Id).ToArrayAsync(cancellationToken);

    // Bandeja -> prioriza urgencia, apertura y actividad reciente -> orden estable
    private static IOrderedQueryable<SupportTicket> OrderQueue(IQueryable<SupportTicket> tickets) => tickets
        .OrderByDescending(ticket => ticket.IsHighPriority)
        .ThenByDescending(ticket => ticket.Status == "Pending" || ticket.Status == "InProgress" ||
            ticket.Status == LegacyDerivedStatus)
        .ThenByDescending(ticket => ticket.UpdatedAt ?? ticket.CreatedAt)
        .ThenByDescending(ticket => ticket.CreatedAt)
        .ThenByDescending(ticket => ticket.Id);

    // Tickets -> carga titular y responsables sin seguimiento -> detalle y listados
    private IQueryable<SupportTicket> TicketGraph() => context.SupportTickets.AsNoTracking()
        .Include(ticket => ticket.User)
        .Include(ticket => ticket.ResolvedByUser)
        .Include(ticket => ticket.AssignedProfessor);

    // Identidad -> exige rol Administrador vigente en base de datos -> permiso para gestionar soporte
    private async Task EnsureAdminAsync(Guid actorId, CancellationToken cancellationToken)
    {
        if (await GetActiveRoleAsync(actorId, cancellationToken) != "Administrador")
            throw new InvalidOperationException("Solo administradores pueden gestionar tickets de soporte.");
    }

    // Identidad y ticket -> recupera la entidad autorizada con seguimiento -> cambios de soporte
    private async Task<SupportTicket> LoadTicketAsync(
        Guid ticketId, Guid actorId, string? role, CancellationToken cancellationToken) =>
        await AccessibleTickets(context.SupportTickets, actorId, role)
            .SingleOrDefaultAsync(ticket => ticket.Id == ticketId, cancellationToken)
            ?? throw new InvalidOperationException("El ticket de soporte no está disponible.");

    // ID de usuario -> comprueba que siga activo -> rol vigente
    private Task<string?> GetActiveRoleAsync(Guid userId, CancellationToken cancellationToken) =>
        context.Users.AsNoTracking().Where(user => user.Id == userId && user.IsActive)
            .Select(user => (string?)user.Role)
            .SingleOrDefaultAsync(cancellationToken);

    // Texto recibido -> recorta espacios y comprueba su longitud -> campo de ticket válido
    private static string RequireText(string value, int maxLength, string field)
    {
        string normalized = value.Trim();
        if (normalized.Length == 0 || normalized.Length > maxLength)
            throw new InvalidOperationException($"{field} debe tener entre 1 y {maxLength} caracteres.");
        return normalized;
    }
}
