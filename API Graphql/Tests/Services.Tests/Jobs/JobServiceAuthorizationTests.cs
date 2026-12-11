using Microsoft.EntityFrameworkCore;
using OneItb.Entities.Models;
using Services.Jobs;
using Services.Tests.TestSupport;
using Xunit;

namespace Services.Tests.Jobs;

public sealed class JobServiceAuthorizationTests
{
    [Fact]
    public async Task TargetCareers_ValidateAndRestrictProfessorVisibilityWithAdminPriority()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        User employer = ServiceTestData.CreateUser(Guid.NewGuid(), "Empresa", "Uno", "Empleador", true);
        context.Accounts.Add(ServiceTestData.CreateAccount(employer, "jobs@itbeltran.test"));
        await context.SaveChangesAsync();

        var jobs = new JobService(context);
        var missing = await Assert.ThrowsAsync<ArgumentException>(() =>
            jobs.CreateJobOfferAsync(employer.Id, "Empleador", "Oferta", "Empresa", "Texto", "Ubicación"));
        Assert.Equal("Debés seleccionar al menos una carrera.", missing.Message);
        await Assert.ThrowsAsync<ArgumentException>(() =>
            jobs.CreateJobOfferAsync(employer.Id, "Empleador", "Oferta", "Empresa", "Texto", "Ubicación",
                [ServiceTestData.CareerId, -1]));

        JobOffer first = await jobs.CreateJobOfferAsync(employer.Id, "Empleador", "Primera", "Empresa", "Texto",
            "Ubicación", [ServiceTestData.CareerId, ServiceTestData.CareerId]);
        JobOffer second = await jobs.CreateJobOfferAsync(employer.Id, "Empleador", "Segunda", "Empresa", "Texto",
            "Ubicación", [ServiceTestData.OtherCareerId]);
        Assert.Equal(ServiceTestData.CareerId, Assert.Single(first.TargetCareers).CareerId);
        Assert.Equal(first.Id, (await jobs.GetJobOffers(true, ServiceTestData.TeacherUserId).SingleAsync()).Id);

        JobOffer updated = await jobs.UpdateJobOfferAsync(employer.Id, "Empleador", second.Id, "Segunda", "Empresa",
            "Texto", "Ubicación", [ServiceTestData.CareerId]);
        Assert.Equal(ServiceTestData.CareerId, Assert.Single(updated.TargetCareers).CareerId);
        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            jobs.SetJobOfferAdminStatusAsync(employer.Id, first.Id, null, true, null));
        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            jobs.SetJobOfferAdminStatusAsync(ServiceTestData.AdminUserId, first.Id, null, true, null));

        context.EmployerRequests.Add(new EmployerRequest
        {
            ProvisionedUserId = employer.Id, Status = EmployerRequestStatus.Approved
        });
        await context.SaveChangesAsync();
        JobOffer prioritized = await jobs.SetJobOfferAdminStatusAsync(
            ServiceTestData.AdminUserId, first.Id, null, true, "Revisá la descripción.");
        Assert.True(prioritized.IsHighPriority);
        Assert.True(prioritized.IsActive);
        Assert.Equal(new[] { first.Id, second.Id }, await jobs.GetJobOffers(true, ServiceTestData.TeacherUserId)
            .Select(offer => offer.Id).ToArrayAsync());
        Assert.Contains("Revisá la descripción.", (await context.Notifications.SingleAsync()).Message);
        await jobs.SetJobOfferAdminStatusAsync(ServiceTestData.AdminUserId, first.Id, false, null, null);
        Assert.Equal(second.Id, (await jobs.GetJobOffers(true, ServiceTestData.TeacherUserId).SingleAsync()).Id);
        JobOffer deactivated = await jobs.GetJobOffers(false, ServiceTestData.AdminUserId)
            .SingleAsync(offer => offer.Id == first.Id);
        Assert.False(deactivated.IsActive);
        JobOffer reactivated = await jobs.SetJobOfferAdminStatusAsync(
            ServiceTestData.AdminUserId, first.Id, true, null, null);
        Assert.True(reactivated.IsActive);
        Assert.True(await jobs.GetJobOffers(true, ServiceTestData.TeacherUserId).AnyAsync(offer => offer.Id == first.Id));


        (await context.Careers.SingleAsync(career => career.Id == ServiceTestData.CareerId)).IsActive = false;
        await context.SaveChangesAsync();
        Assert.Empty(await jobs.GetJobOffers(false, ServiceTestData.TeacherUserId).ToListAsync());
    }

    [Fact]
    public async Task GetJobOffers_RestrictsEmployersToTheirOwnOffers()
    {
        await using var context = ServiceTestData.CreateContext();
        User employer = ServiceTestData.CreateUser(Guid.NewGuid(), "Empresa", "Uno", "Empleador", true);
        User other = ServiceTestData.CreateUser(Guid.NewGuid(), "Empresa", "Dos", "Empleador", true);
        User student = ServiceTestData.CreateUser(Guid.NewGuid(), "Estudiante", "Uno", "Estudiante", true);
        context.Accounts.AddRange(
            ServiceTestData.CreateAccount(employer, "owner@itbeltran.test"),
            ServiceTestData.CreateAccount(other, "other@itbeltran.test"),
            ServiceTestData.CreateAccount(student, "student@itbeltran.test"));
        var open = new JobOffer { Id = Guid.NewGuid(), Employer = employer };
        var closed = new JobOffer { Id = Guid.NewGuid(), Employer = employer, IsActive = false };
        var foreign = new JobOffer { Id = Guid.NewGuid(), Employer = other };
        context.JobOffers.AddRange(open, closed, foreign);
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        var jobs = new JobService(context);
        Assert.Equal(open.Id, (await jobs.GetJobOffers(true, employer.Id).SingleAsync()).Id);
        Assert.Equal(2, await jobs.GetJobOffers(false, employer.Id).CountAsync());
        Assert.Contains(await jobs.GetJobOffers(true, student.Id).ToListAsync(), offer => offer.Id == foreign.Id);
    }

    [Theory]
    [InlineData(JobApplicationStatus.Reviewed)]
    [InlineData(JobApplicationStatus.Rejected)]
    public async Task UpdateApplicationStatusAsync_OnlyOwnerCanRevertToPending(JobApplicationStatus initialStatus)
    {
        await using var context = ServiceTestData.CreateContext();
        User owner = ServiceTestData.CreateUser(Guid.NewGuid(), "Empresa", "Uno", "Empleador", true);
        User otherEmployer = ServiceTestData.CreateUser(Guid.NewGuid(), "Empresa", "Dos", "Empleador", true);
        User applicant = ServiceTestData.CreateUser(Guid.NewGuid(), "Alumno", "Postulante", "Estudiante", true);
        context.Accounts.AddRange(
            ServiceTestData.CreateAccount(owner, "owner@itbeltran.test"),
            ServiceTestData.CreateAccount(otherEmployer, "other.employer@itbeltran.test"),
            ServiceTestData.CreateAccount(applicant, "applicant@itbeltran.test"));

        var offer = new JobOffer
        {
            Id = Guid.NewGuid(),
            EmployerId = owner.Id,
            Title = "Desarrollador junior",
            Company = "Empresa Uno",
            Description = "Primera experiencia profesional.",
            Location = "Avellaneda",
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };
        var application = new JobApplication
        {
            Id = Guid.NewGuid(),
            JobOfferId = offer.Id,
            ApplicantId = applicant.Id,
            AppliedAt = DateTime.UtcNow,
            Status = initialStatus
        };
        context.JobOffers.Add(offer);
        context.JobApplications.Add(application);
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        var service = new JobService(context);
        InvalidOperationException exception = await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.UpdateApplicationStatusAsync(
                otherEmployer.Id,
                "Empleador",
                application.Id,
                JobApplicationStatus.Pending));

        Assert.Contains("creador", exception.Message, StringComparison.OrdinalIgnoreCase);
        JobApplication persisted = await context.JobApplications
            .AsNoTracking()
            .SingleAsync(item => item.Id == application.Id);
        Assert.Equal(initialStatus, persisted.Status);

        JobApplication reverted = await service.UpdateApplicationStatusAsync(
            owner.Id, "Empleador", application.Id, JobApplicationStatus.Pending);

        Assert.Equal(JobApplicationStatus.Pending, reverted.Status);
        Assert.Equal(JobApplicationStatus.Pending, await context.JobApplications
            .Where(item => item.Id == application.Id)
            .Select(item => item.Status)
            .SingleAsync());
    }

    [Theory]
    [InlineData("Employer")]
    [InlineData("Admin")]
    [InlineData("Student")]
    [InlineData("Graduate")]
    public async Task CanonicalRoleChecks_RejectLegacyEnglishAliases(string role)
    {
        await using var context = ServiceTestData.CreateContext();
        var service = new JobService(context);

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.CreateJobOfferAsync(
                Guid.NewGuid(),
                role,
                "Oferta",
                "Empresa",
                "Descripcion",
                "Ubicacion"));
    }
}
