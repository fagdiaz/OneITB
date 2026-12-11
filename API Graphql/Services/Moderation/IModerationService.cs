using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using OneItb.Entities.Models;

namespace OneITB.Core.Services.Interfaces
{
    public interface IModerationService
    {
        Task<Inquiry> SubmitInquiryAppealAsync(Guid actorId, Guid inquiryId, string reason, CancellationToken cancellationToken);
        Task<Inquiry> RespondToInquiryAppealAsync(Guid actorId, Guid inquiryId, string action, string? moderatorMessage,
            CancellationToken cancellationToken);
        Task<Inquiry> UpdateAppealedInquiryAsync(Guid actorId, Guid inquiryId, string title, string content,
            CancellationToken cancellationToken);
        Task<IReadOnlyList<Inquiry>> GetModerationAppealsAsync(Guid actorId, CancellationToken cancellationToken);
        Task<Comment> SubmitCommentAppealAsync(Guid actorId, Guid commentId, string reason, CancellationToken cancellationToken);
        Task<Comment> RespondToCommentAppealAsync(Guid actorId, Guid commentId, string action, string? moderatorMessage,
            CancellationToken cancellationToken);
        Task<Comment> UpdateAppealedCommentAsync(Guid actorId, Guid commentId, string content, CancellationToken cancellationToken);
        Task<IReadOnlyList<Comment>> GetModerationCommentAppealsAsync(Guid actorId, CancellationToken cancellationToken);
        Task<IReadOnlyList<Comment>> GetMyDeactivatedCommentsAsync(Guid actorId, Guid inquiryId, CancellationToken cancellationToken);

        IQueryable<CommunityReport> GetCommunityReports();
        IQueryable<Inquiry> GetModerationInquiries(bool? visible, string? searchTerm, Guid actorId, bool isModerator);
        IQueryable<Comment> GetModerationComments(bool? visible, string? searchTerm, Guid actorId, bool isModerator);
        IQueryable<ModerationAudit> GetModerationAudits(int first);
        Task<CommunityReport> UpdateReportStatusAsync(
            Guid actorUserId, Guid reportId, string status, CancellationToken cancellationToken);
        Task<CommunityReport> ReportInquiryAsync(
            Guid reporterId,
            Guid inquiryId,
            string reason,
            CancellationToken cancellationToken = default);
        Task RecordAuditAsync(
            Guid actorUserId,
            string action,
            string summary,
            Guid? targetUserId = null,
            Guid? targetInquiryId = null,
            Guid? targetCommentId = null,
            Guid? targetReportId = null,
            CancellationToken cancellationToken = default);
        Task<Inquiry> ModerateInquiryVisibilityAsync(Guid actorUserId, Guid inquiryId, bool isHidden, string reason,
            CancellationToken cancellationToken = default, bool reactivateInactive = false, Guid? reportId = null);
        Task<Comment> ModerateCommentVisibilityAsync(Guid actorUserId, Guid commentId, bool isHidden, string reason,
            CancellationToken cancellationToken = default, bool reactivateInactive = false, Guid? reportId = null);
    }
}
