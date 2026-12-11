using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using Services.Tests.TestSupport;
using Xunit;

namespace Services.Tests.Data;

public sealed class EnterpriseDemoSeederTests
{
    private const string DemoPassword = "Acceptance123!";
    private const string ChangedPassword = "Changed123!";

    [Fact]
    public async Task SeedAsync_CreatesOneModeratorAndPreservesExistingPassword()
    {
        await using var context = ServiceTestData.CreateContext();

        await EnterpriseDemoSeeder.SeedAsync(
            context,
            DemoPassword,
            password => BCrypt.Net.BCrypt.HashPassword(password, workFactor: 4));

        Account firstAccount = await context.Accounts
            .Include(account => account.User)
            .SingleAsync(account => account.Id == EnterpriseDemoSeeder.Moderator1Id);
        Assert.Equal("moderador1@itbeltran.com.ar", firstAccount.Email);
        Assert.Equal("Moderador", firstAccount.User.Role);
        Assert.True(firstAccount.User.IsActive);
        Assert.True(BCrypt.Net.BCrypt.Verify(DemoPassword, firstAccount.PasswordHash));

        string changedHash = BCrypt.Net.BCrypt.HashPassword(ChangedPassword, workFactor: 4);
        firstAccount.PasswordHash = changedHash;
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        await EnterpriseDemoSeeder.SeedAsync(
            context,
            DemoPassword,
            password => BCrypt.Net.BCrypt.HashPassword(password, workFactor: 4));

        Account persistedAccount = await context.Accounts
            .AsNoTracking()
            .Include(account => account.User)
            .SingleAsync(account => account.Id == EnterpriseDemoSeeder.Moderator1Id);
        Assert.Equal(changedHash, persistedAccount.PasswordHash);
        Assert.True(BCrypt.Net.BCrypt.Verify(ChangedPassword, persistedAccount.PasswordHash));
        Assert.Equal(
            1,
            await context.Accounts.CountAsync(
                account => account.Email == "moderador1@itbeltran.com.ar"));
        Assert.Equal(
            1,
            await context.Users.CountAsync(
                user => user.Id == EnterpriseDemoSeeder.Moderator1Id &&
                        user.Role == "Moderador"));
        Assert.Equal(280, await context.Messages.CountAsync());
        Assert.False(await context.Messages.AnyAsync(
            message =>
                message.SenderId == EnterpriseDemoSeeder.Moderator1Id ||
                message.ReceiverId == EnterpriseDemoSeeder.Moderator1Id));
        Assert.False(await context.Notifications.AnyAsync(
            notification =>
                notification.UserId == EnterpriseDemoSeeder.Moderator1Id &&
                notification.Type == NotificationType.JobOffer));
    }

    [Fact]
    public async Task SeedAsync_CreatesCompleteCanonicalGraphAndIsIdempotent()
    {
        await using var context = ServiceTestData.CreateContext();

        await EnterpriseDemoSeeder.SeedAsync(
            context,
            DemoPassword,
            password => BCrypt.Net.BCrypt.HashPassword(password, workFactor: 4));
        SeedInventory first = await CaptureInventoryAsync(context);

        await EnterpriseDemoSeeder.SeedAsync(
            context,
            DemoPassword,
            password => BCrypt.Net.BCrypt.HashPassword(password, workFactor: 4));
        SeedInventory second = await CaptureInventoryAsync(context);

        Assert.Equal(first, second);
        Assert.Equal(15, second.Accounts);
        Assert.Equal(15, second.Users);
        Assert.Equal(9, second.Careers);
        Assert.Equal(6, second.Subjects);
        Assert.Equal(4, second.SubjectPrerequisites);
        Assert.Equal(10, second.UserCareers);
        Assert.Equal(12, second.AcademicResources);
        Assert.Equal(18, second.AcademicProgress);
        Assert.Equal(57, second.Inquiries);
        Assert.Equal(83, second.Comments);
        Assert.Equal(207, second.Reactions);
        Assert.Equal(2, second.CommunityReports);
        Assert.Equal(10, second.UserInteractions);
        Assert.Equal(280, second.Messages);
        Assert.Equal(120, second.NotificationPreferences);
        Assert.Equal(4, second.JobOffers);
        Assert.Equal(6, second.JobApplications);
        Assert.Equal(3, second.EmployerRequests);
        Assert.Equal(1, second.EmployerOnboardingOutboxMessages);
        Assert.Equal(12, second.CvExperiences);
        Assert.Equal(12, second.CvEducations);
        Assert.Equal(12, second.CvProjects);
        Assert.Equal(12, second.CvSkills);
        Assert.Equal(12, second.CvLanguages);

        List<User> academicUsers = await context.Users
            .Where(user => user.Role == "Estudiante" || user.Role == "Profesor" || user.Role == "Egresado")
            .ToListAsync();
        Assert.Equal(10, academicUsers.Count);
        Assert.All(academicUsers, user =>
        {
            Assert.False(user.IsPhonePublic);
            Assert.False(string.IsNullOrWhiteSpace(user.Phone));
        });

        await AssertParticipationAsync(context, "estudiante1.ads@itbeltran.com.ar", (3, 5, 3));
        await AssertParticipationAsync(context, "profesor1.ads@itbeltran.com.ar", (6, 10, 30));
        await AssertParticipationAsync(context, "egresado1@itbeltran.com.ar", (6, 6, 6));
        var reactions = await context.Reactions.AsNoTracking().ToListAsync();
        Assert.Equal(reactions.Count, reactions.Select(reaction => (reaction.InquiryId, reaction.UserId)).Distinct().Count());
        Assert.True(reactions.Count(reaction => reaction.UserId == EnterpriseDemoSeeder.StudentAds1Id) > 3);

        var academicProgress = await context.AcademicProgressRecords
            .Include(progress => progress.AssignedBy)
            .Include(progress => progress.Subject)
            .AsNoTracking()
            .ToListAsync();
        var professorCareers = await context.UserCareers.AsNoTracking().ToListAsync();
        Assert.All(academicProgress, progress =>
        {
            Assert.Equal("Profesor", progress.AssignedBy.Role);
            Assert.Contains(professorCareers, career =>
                career.UserId == progress.AssignedById && career.CareerId == progress.Subject.CareerId);
        });
        var studentProgress = academicProgress.Where(progress => progress.UserId == EnterpriseDemoSeeder.StudentAds1Id).ToArray();
        Assert.Equal(3, studentProgress.Length);
        Assert.All(studentProgress, progress =>
            Assert.Equal(EnterpriseDemoSeeder.ProfessorAds1Id, progress.AssignedById));

        List<Comment> comments = await context.Comments
            .IgnoreQueryFilters()
            .AsNoTracking()
            .ToListAsync();
        Dictionary<Guid, Comment> commentsById = comments.ToDictionary(comment => comment.Id);
        Assert.DoesNotContain(
            comments,
            comment =>
                comment.ParentCommentId.HasValue &&
                commentsById[comment.ParentCommentId.Value].ParentCommentId.HasValue);
        Assert.DoesNotContain(
            await context.UserInteractions.AsNoTracking().ToListAsync(),
            interaction => interaction.ObserverId == interaction.TargetId);
    }

    [Fact]
    public async Task SeedAsync_PreservesExistingPrivacyChoiceActivityAndAcademicProgress()
    {
        await using var context = ServiceTestData.CreateContext();
        await EnterpriseDemoSeeder.SeedAsync(context, DemoPassword, password => BCrypt.Net.BCrypt.HashPassword(password, 4));

        User student = await context.Users.SingleAsync(user => user.Id == EnterpriseDemoSeeder.StudentAds1Id);
        student.IsPhonePublic = true;
        Inquiry publication = await context.Inquiries.FirstAsync(inquiry => inquiry.UserId == student.Id);
        var additionalLike = new Reaction
        {
            Id = Guid.NewGuid(),
            InquiryId = publication.Id,
            UserId = EnterpriseDemoSeeder.Employer1Id,
        };
        context.Reactions.Add(additionalLike);
        var seededProgress = await context.AcademicProgressRecords.FirstAsync(progress => progress.UserId == student.Id);
        context.AcademicProgressRecords.Remove(seededProgress);
        var existingProgress = new AcademicProgress
        {
            Id = Guid.NewGuid(),
            UserId = seededProgress.UserId,
            SubjectId = seededProgress.SubjectId,
            AssignedById = seededProgress.AssignedById,
            Status = AcademicProgressStatus.Approved,
            Score = 9m,
        };
        context.AcademicProgressRecords.Add(existingProgress);
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();
        SeedInventory inventory = await CaptureInventoryAsync(context);

        await EnterpriseDemoSeeder.SeedAsync(context, DemoPassword, password => BCrypt.Net.BCrypt.HashPassword(password, 4));

        Assert.Equal(inventory, await CaptureInventoryAsync(context));
        Assert.True((await context.Users.SingleAsync(user => user.Id == student.Id)).IsPhonePublic);
        Assert.True(await context.Reactions.AnyAsync(reaction => reaction.Id == additionalLike.Id));
        var progress = await context.AcademicProgressRecords.SingleAsync(progress =>
            progress.UserId == student.Id && progress.SubjectId == existingProgress.SubjectId);
        Assert.Equal(existingProgress.Id, progress.Id);
        Assert.Equal(existingProgress.AssignedById, progress.AssignedById);
        Assert.Equal(9m, progress.Score);
    }

    private static async Task AssertParticipationAsync(
        OneItbContext context, string email, (int Posts, int Comments, int LikesReceived) expected)
    {
        Guid authorId = await context.Accounts.Where(account => account.Email == email)
            .Select(account => account.Id)
            .SingleAsync();
        // The GraphQL metrics include historical activity and attribute reactions to the inquiry author.
        var actual = (
            await context.Inquiries.IgnoreQueryFilters().CountAsync(inquiry => inquiry.UserId == authorId),
            await context.Comments.IgnoreQueryFilters().CountAsync(comment => comment.UserId == authorId),
            await context.Reactions.IgnoreQueryFilters().CountAsync(reaction => reaction.Inquiry.UserId == authorId));
        Assert.Equal(expected, actual);
    }

    private static async Task<SeedInventory> CaptureInventoryAsync(OneItbContext context)
    {
        return new SeedInventory(
            await context.Accounts.CountAsync(),
            await context.Users.CountAsync(),
            await context.Careers.CountAsync(),
            await context.Subjects.IgnoreQueryFilters().CountAsync(),
            await context.SubjectPrerequisites.CountAsync(),
            await context.UserCareers.CountAsync(),
            await context.AcademicResources.IgnoreQueryFilters().CountAsync(),
            await context.AcademicProgressRecords.CountAsync(),
            await context.Inquiries.IgnoreQueryFilters().CountAsync(),
            await context.Comments.IgnoreQueryFilters().CountAsync(),
            await context.Reactions.IgnoreQueryFilters().CountAsync(),
            await context.CommunityReports.IgnoreQueryFilters().CountAsync(),
            await context.UserInteractions.CountAsync(),
            await context.Messages.CountAsync(),
            await context.NotificationPreferences.CountAsync(),
            await context.Notifications.CountAsync(),
            await context.JobOffers.CountAsync(),
            await context.JobApplications.CountAsync(),
            await context.EmployerRequests.CountAsync(),
            await context.EmployerOnboardingOutboxMessages.CountAsync(),
            await context.UserCvExperiences.CountAsync(),
            await context.UserCvEducations.CountAsync(),
            await context.UserCvProjects.CountAsync(),
            await context.UserCvSkills.CountAsync(),
            await context.UserCvLanguages.CountAsync());
    }

    private sealed record SeedInventory(
        int Accounts,
        int Users,
        int Careers,
        int Subjects,
        int SubjectPrerequisites,
        int UserCareers,
        int AcademicResources,
        int AcademicProgress,
        int Inquiries,
        int Comments,
        int Reactions,
        int CommunityReports,
        int UserInteractions,
        int Messages,
        int NotificationPreferences,
        int Notifications,
        int JobOffers,
        int JobApplications,
        int EmployerRequests,
        int EmployerOnboardingOutboxMessages,
        int CvExperiences,
        int CvEducations,
        int CvProjects,
        int CvSkills,
        int CvLanguages);
}
