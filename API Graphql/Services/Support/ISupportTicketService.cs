using OneItb.Entities.Models;

namespace Services.Support;

public sealed record SupportTicketDetail(SupportTicket Ticket, IReadOnlyList<SupportTicketComment> Comments,
    bool HasOlderComments);

public interface ISupportTicketService
{
    Task<SupportTicket> CreateAsync(Guid userId, string subject, string description, CancellationToken cancellationToken);
    Task<IReadOnlyList<SupportTicket>> GetMineAsync(Guid userId, CancellationToken cancellationToken);
    Task<IReadOnlyList<SupportTicket>> GetAllAsync(Guid actorId, string? status, CancellationToken cancellationToken);
    Task<IReadOnlyList<SupportTicket>> GetAssignedAsync(Guid actorId, CancellationToken cancellationToken);
    Task<SupportTicketDetail> GetDetailAsync(Guid actorId, Guid ticketId, int page,
        CancellationToken cancellationToken);
    Task<IReadOnlyList<User>> GetAssignableProfessorsAsync(Guid actorId, CancellationToken cancellationToken);
    Task<SupportTicket> DeriveAsync(Guid actorId, Guid ticketId, Guid professorId, string derivationNote,
        CancellationToken cancellationToken);
    Task<SupportTicket> ResolveAsync(Guid actorId, Guid ticketId, string status, string adminResponse,
        CancellationToken cancellationToken);
    Task<SupportTicket> AddCommentAsync(Guid actorId, Guid ticketId, string message, CancellationToken cancellationToken);
    Task<SupportTicket> UpdateStatusAsync(Guid actorId, Guid ticketId, string status, string? note,
        CancellationToken cancellationToken);
}
