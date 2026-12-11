using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using OneItb.Entities.Models;

namespace OneITB.Core.Services.Interfaces
{
    public class MessagingContact
    {
        public Guid UserId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string? AvatarUrl { get; set; }
        public DateTime? LastMessageAt { get; set; }
        public string LastMessageContent { get; set; } = string.Empty;
        public int UnreadCount { get; set; }
    }

    public record MarkConversationReadPayload(Guid OtherUserId, int MarkedCount);

    public class ActiveConversationDto
    {
        public User Contact { get; set; } = null!;
        public string LastMessage { get; set; } = string.Empty;
        public DateTime? LastMessageAt { get; set; }
        public int UnreadCount { get; set; }
    }

    public interface IMessagingService
    {
        IQueryable<MessagingContact> GetContacts(Guid currentUserId);
        Task<System.Collections.Generic.IReadOnlyList<MessagingContact>> SearchChatContactsAsync(
            Guid currentUserId, string? searchTerm, int first, CancellationToken cancellationToken = default);
        Task<int> GetUnreadMessagesCountAsync(Guid currentUserId, CancellationToken cancellationToken = default);
        IQueryable<Message> GetConversation(Guid currentUserId, Guid otherUserId);
        IQueryable<ActiveConversationDto> GetActiveConversations(Guid currentUserId);
        IQueryable<Message> SearchMyMessages(Guid currentUserId, string searchTerm);
        Task<Message> SendMessageAsync(
            Guid senderId,
            Guid receiverId,
            string content,
            CancellationToken cancellationToken = default);
        Task<Message> SendPrivateMessageAsync(
            Guid senderId,
            Guid receiverId,
            Guid clientMessageId,
            string? content,
            System.Collections.Generic.IReadOnlyList<Guid> uploadIds,
            CancellationToken cancellationToken = default);
        Task<MarkConversationReadPayload> MarkConversationReadAsync(
            Guid currentUserId,
            Guid otherUserId,
            CancellationToken cancellationToken = default);
    }
}
