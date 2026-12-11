using OneItb.Entities.Models;

namespace Services.Jobs
{
    public interface IJobService
    {
        IQueryable<JobOffer> GetJobOffers(bool onlyActive, Guid? currentUserId, IReadOnlyList<int>? careerIds = null);

        IQueryable<JobOffer> GetMyJobOffers(Guid employerId, string? employerRole);

        Task<JobOffer> CreateJobOfferAsync(
            Guid employerId,
            string? employerRole,
            string title,
            string company,
            string description,
            string location,
            IReadOnlyList<int>? careerIds = null,
            CancellationToken cancellationToken = default);

        Task<JobOffer> UpdateJobOfferAsync(
            Guid actorId,
            string? actorRole,
            Guid jobOfferId,
            string title,
            string company,
            string description,
            string location,
            IReadOnlyList<int>? careerIds = null,
            CancellationToken cancellationToken = default);

        Task<JobOffer> SetJobOfferAdminStatusAsync(
            Guid actorId, Guid offerId, bool? isActive, bool? isHighPriority, string? reviewNote,
            CancellationToken cancellationToken = default);

        Task<JobOffer> CloseJobOfferAsync(
            Guid actorId,
            string? actorRole,
            Guid jobOfferId,
            CancellationToken cancellationToken = default);

        Task<JobApplication> ApplyToJobAsync(
            Guid applicantId,
            string? applicantRole,
            Guid jobOfferId,
            CancellationToken cancellationToken = default);

        Task<ApplicationCvPreview> GetMyApplicationCvPreviewAsync(Guid actorId, string? role, CancellationToken cancellationToken);
        Task<(ApplicationSummary Application, Guid? NotificationId)> ApplyWithCvAsync(Guid actorId, string? role, Guid jobOfferId, string expectedCvVersion, CancellationToken cancellationToken);
        Task<ApplicationCv?> GetApplicationCvAsync(Guid actorId, Guid applicationId, CancellationToken cancellationToken);

        Task<JobApplication> UpdateApplicationStatusAsync(
            Guid actorId,
            string? actorRole,
            Guid applicationId,
            JobApplicationStatus status,
            CancellationToken cancellationToken = default);

        Task<Guid[]> GetJobNotificationRecipientIdsAsync(
            Guid excludedUserId, Guid offerId,
            CancellationToken cancellationToken = default);
    }
}
