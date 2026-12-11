using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using GraphQL.GraphQL;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Moq;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.GraphQL.Messaging;
using Services.Academic;
using Services.Jobs;
using Services.Tests.TestSupport;
using Xunit;

namespace Services.Tests.Notifications;

public sealed class NotificationTargetResolutionTests
{
    private static IHttpContextAccessor CreateHttpContextAccessor(Guid userId, string role)
    {
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Role, role)
        };
        var identity = new ClaimsIdentity(claims, "TestAuth");
        var principal = new ClaimsPrincipal(identity);
        var httpContext = new DefaultHttpContext { User = principal };

        var mock = new Mock<IHttpContextAccessor>();
        mock.Setup(x => x.HttpContext).Returns(httpContext);
        return mock.Object;
    }

    [Fact]
    public async Task AcademicTarget_ResolvesWhenCallerHasCareerAndEntitiesBelongToSubject()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);

        var resource = new AcademicResource
        {
            Id = Guid.NewGuid(),
            SubjectId = ServiceTestData.SubjectId,
            UploaderId = ServiceTestData.TeacherUserId,
            Title = "Apunte 1",
            Category = AcademicResourceCategory.Apunte,
            ResourceType = "File"
        };
        context.AcademicResources.Add(resource);

        var progress = new AcademicProgress
        {
            Id = Guid.NewGuid(),
            SubjectId = ServiceTestData.SubjectId,
            UserId = ServiceTestData.StudentUserId,
            AssignedById = ServiceTestData.TeacherUserId,
            Status = AcademicProgressStatus.Approved,
            Score = 9.0m
        };
        context.AcademicProgressRecords.Add(progress);
        await context.SaveChangesAsync();

        var query = new Query();
        var http = CreateHttpContextAccessor(ServiceTestData.StudentUserId, "Estudiante");

        // Positive case: student queries academicTarget for their subject, resource, progress
        var target = await query.GetAcademicTarget(
            ServiceTestData.SubjectId,
            resource.Id,
            progress.Id,
            context,
            http,
            CancellationToken.None);

        Assert.NotNull(target);
        Assert.Equal(ServiceTestData.CareerId, target.CareerId);
        Assert.Equal(ServiceTestData.SubjectId, target.SubjectId);
        Assert.Equal(resource.Id, target.ResourceId);
        Assert.Equal(progress.Id, target.ProgressId);
    }

    [Fact]
    public async Task AcademicTarget_ReturnsNullWhenUserLacksCareerAccessOrResourceNotFound()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);

        var query = new Query();
        // OtherStudentUserId belongs to OtherCareerId (Diseno Industrial), not Subject 101 (Analisis de Sistemas)
        var httpOtherCareer = CreateHttpContextAccessor(ServiceTestData.OtherStudentUserId, "Estudiante");

        var target = await query.GetAcademicTarget(
            ServiceTestData.SubjectId,
            null,
            null,
            context,
            httpOtherCareer,
            CancellationToken.None);

        Assert.Null(target);

        // Valid student, but non-existent resource ID
        var httpValidStudent = CreateHttpContextAccessor(ServiceTestData.StudentUserId, "Estudiante");
        var targetMissingResource = await query.GetAcademicTarget(
            ServiceTestData.SubjectId,
            Guid.NewGuid(),
            null,
            context,
            httpValidStudent,
            CancellationToken.None);

        Assert.Null(targetMissingResource);
    }

    [Fact]
    public async Task EmploymentApplication_OwnerAndEmployerCanResolve_ThirdPartyIsDeniedWithoutLeaking()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);

        Guid employerId = Guid.NewGuid();
        User employer = ServiceTestData.CreateUser(employerId, "Empresa", "S.A.", "Empleador", true);
        context.Users.Add(employer);

        var offer = new JobOffer
        {
            Id = Guid.NewGuid(),
            EmployerId = employerId,
            Title = "Dev .NET",
            Company = "Beltran Corp",
            Description = "Puesto backend",
            Location = "Remoto",
            IsActive = true
        };
        context.JobOffers.Add(offer);

        var app = new JobApplication
        {
            Id = Guid.NewGuid(),
            JobOfferId = offer.Id,
            ApplicantId = ServiceTestData.StudentUserId,
            Status = JobApplicationStatus.Pending,
            AppliedAt = DateTime.UtcNow
        };
        context.JobApplications.Add(app);
        await context.SaveChangesAsync();

        var query = new Query();

        // 1. Applicant can resolve
        var httpApplicant = CreateHttpContextAccessor(ServiceTestData.StudentUserId, "Estudiante");
        var appForApplicant = await query.GetEmploymentApplication(app.Id, context, httpApplicant, CancellationToken.None);
        Assert.NotNull(appForApplicant);
        Assert.Equal(app.Id, appForApplicant.Id);

        // 2. Employer can resolve
        var httpEmployer = CreateHttpContextAccessor(employerId, "Empleador");
        var appForEmployer = await query.GetEmploymentApplication(app.Id, context, httpEmployer, CancellationToken.None);
        Assert.NotNull(appForEmployer);
        Assert.Equal(app.Id, appForEmployer.Id);
        Assert.Equal(ServiceTestData.StudentUserId, appForEmployer.ApplicantId);

        // 3. Unrelated third-party student cannot resolve (returns null, no leak)
        var httpThirdParty = CreateHttpContextAccessor(ServiceTestData.OtherStudentUserId, "Estudiante");
        var appForThirdParty = await query.GetEmploymentApplication(app.Id, context, httpThirdParty, CancellationToken.None);
        Assert.Null(appForThirdParty);

        User applicant = await context.Users.SingleAsync(user => user.Id == ServiceTestData.StudentUserId);
        applicant.IsActive = false;
        await context.SaveChangesAsync();
        var inactiveApplicant = await query.GetEmploymentApplication(app.Id, context, httpEmployer, CancellationToken.None);
        Assert.NotNull(inactiveApplicant);
        Assert.Null(inactiveApplicant.ApplicantId);

        employer.Role = "Estudiante";
        await context.SaveChangesAsync();
        Assert.Null(await query.GetEmploymentApplication(app.Id, context, httpEmployer, CancellationToken.None));
    }

    [Fact]
    public async Task MessagingPeer_ResolvesActiveUser_ReturnsNullForInactiveOrMissing()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);

        var query = new Query();

        // Active user resolves
        var peer = await query.GetMessagingPeer(ServiceTestData.StudentUserId, context, CancellationToken.None);
        Assert.NotNull(peer);
        Assert.Equal(ServiceTestData.StudentUserId, peer.Id);
        Assert.Equal("Sofia", peer.FirstName);

        // Inactive user returns null
        var inactivePeer = await query.GetMessagingPeer(ServiceTestData.InactiveUserId, context, CancellationToken.None);
        Assert.Null(inactivePeer);

        // Missing user returns null
        var missingPeer = await query.GetMessagingPeer(Guid.NewGuid(), context, CancellationToken.None);
        Assert.Null(missingPeer);
    }
}
