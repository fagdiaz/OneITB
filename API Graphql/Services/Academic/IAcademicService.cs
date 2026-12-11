using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using OneItb.Entities.Models;
using Services.Siu;

namespace Services.Academic
{
    public sealed record AcademicProgressPage(IReadOnlyList<AcademicProgress> Items, string? NextCursor, bool HasNextPage);
    public sealed record AcademicStudentProgress(Guid Id, string FirstName, string LastName, IReadOnlyList<AcademicProgress> Progress);
    public sealed record AcademicStudentProgressPage(IReadOnlyList<AcademicStudentProgress> Items, string? NextCursor, bool HasNextPage);

    public interface IAcademicService
    {
        Task<IReadOnlyList<AcademicResource>> GetAcademicResourcesAsync(Guid actorUserId, string? actorRole, int subjectId, string? searchTerm, AcademicResourceCategory? category, CancellationToken cancellationToken = default);
        Task<AcademicResource> AddAcademicResourceAsync(Guid actorUserId, string? actorRole, int subjectId, string title, string? description, AcademicResourceCategory? category, int? version, string? fileUrl, string? externalUrl, CancellationToken cancellationToken = default);
        Task<AcademicResource> DeleteResourceAsync(Guid actorUserId, string? actorRole, Guid resourceId, CancellationToken cancellationToken = default);
        Task<AcademicResource> ToggleAcademicResourceStatusAsync(Guid actorUserId, string? actorRole, Guid resourceId, CancellationToken cancellationToken = default);
        Task<IReadOnlyList<AcademicProgress>> GetMyAcademicProgressAsync(Guid actorUserId, CancellationToken cancellationToken = default);
        Task<IReadOnlyList<AcademicProgress>> GetAcademicProgressForUserAsync(Guid actorUserId, string? actorRole, Guid userId, CancellationToken cancellationToken = default);
        Task<AcademicStudentProgressPage> GetAcademicStudentProgressAsync(Guid actorUserId, string? actorRole, string? searchTerm, string? after, CancellationToken cancellationToken = default);
        Task<AcademicProgressPage> GetRecordedAcademicProgressAsync(Guid actorUserId, string? actorRole, int subjectId, Guid? sectionId, int first, string? after, CancellationToken cancellationToken = default);
        Task<AcademicStudentPage> GetAcademicStudentsPageAsync(Guid actorUserId, string? actorRole, int subjectId, int first, string? after, CancellationToken cancellationToken = default);
        Task<AcademicProgress> UpsertAcademicProgressAsync(Guid actorUserId, string? actorRole, Guid userId, int subjectId, decimal? score, AcademicProgressStatus status, string? notes, CancellationToken cancellationToken = default);
        Task<SiuSyncResult> SyncSiuGradesAsync(Guid actorUserId, string? actorRole, int subjectId, CancellationToken cancellationToken = default);

        Task<IReadOnlyList<CourseSectionSummary>> GetMyCourseSectionsAsync(Guid professorId, int subjectId, string term, CancellationToken cancellationToken = default);
        Task<SectionRosterPage> GetSectionRosterPageAsync(Guid callerId, string? callerRole, Guid sectionId, int first, string? after, CancellationToken cancellationToken = default);
        Task<SectionGrade> SaveSectionGradeAsync(Guid professorId, string? callerRole, SectionGradeInput input, CancellationToken cancellationToken = default);
        Task<RegularStudentCertificate> IssueRegularStudentCertificateAsync(Guid studentId, int careerId, CancellationToken cancellationToken = default);
        Task<RegularStudentCertificate?> GetMyRegularStudentCertificateAsync(Guid studentId, int careerId, CancellationToken cancellationToken = default);
    }
}
