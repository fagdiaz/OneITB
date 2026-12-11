using System;

namespace OneItb.Entities.Models
{
    public class SupportTicket
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid UserId { get; set; }
        public string Subject { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending";
        public string? ResolutionNote { get; set; }
        public Guid? ResolvedByUserId { get; set; }
        public Guid? AssignedProfessorId { get; set; }
        public string? DerivationNote { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public DateTime? AppealedAt { get; set; }
        public bool IsHighPriority { get; set; }

        public virtual User User { get; set; } = default!;
        public virtual User? ResolvedByUser { get; set; }
        public virtual User? AssignedProfessor { get; set; }
        public ICollection<SupportTicketComment> Comments { get; set; } = new List<SupportTicketComment>();
    }
}
