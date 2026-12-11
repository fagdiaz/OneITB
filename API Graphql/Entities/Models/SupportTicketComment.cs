namespace OneItb.Entities.Models;

public class SupportTicketComment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TicketId { get; set; }
    public Guid AuthorId { get; set; }
    public User Author { get; set; } = default!;
    public string Message { get; set; } = string.Empty;
    public bool IsAppeal { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
