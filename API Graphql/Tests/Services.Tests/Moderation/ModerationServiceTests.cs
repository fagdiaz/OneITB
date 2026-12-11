using System.Security.Claims;
using System.Text.Json;
using GraphQL.GraphQL;
using HotChocolate;
using HotChocolate.Execution;
using OneITB.GraphQL.Mutations;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using OneItb.Data;
using OneITB.Core.Services.Interfaces;
using Microsoft.EntityFrameworkCore;
using OneItb.Entities.Models;
using Services.Moderation;
using Services.Tests.TestSupport;
using Xunit;

namespace Services.Tests.Moderation;

public sealed class ModerationServiceTests
{
    [Fact]
    public async Task ModerateInquiryVisibilityAsync_HidesContentAndCreatesOneAudit()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        var inquiry = new Inquiry
        {
            Id = Guid.NewGuid(),
            UserId = ServiceTestData.StudentUserId,
            SubjectId = ServiceTestData.SubjectId,
            Title = "Contenido reportado",
            Content = "Contenido a revisar",
            PublishDate = DateTime.UtcNow,
            IsActive = true
        };
        context.Inquiries.Add(inquiry);
        await context.SaveChangesAsync();
        var service = new ModerationService(context);

        await service.ModerateInquiryVisibilityAsync(
            ServiceTestData.AdminUserId,
            inquiry.Id,
            true,
            "Incumple las normas institucionales.");
        await service.ModerateInquiryVisibilityAsync(
            ServiceTestData.AdminUserId,
            inquiry.Id,
            true,
            "Solicitud repetida.");

        Assert.Empty(await context.Inquiries.AsNoTracking().ToListAsync());
        Inquiry hidden = await context.Inquiries.IgnoreQueryFilters().SingleAsync(item => item.Id == inquiry.Id);
        Assert.True(hidden.IsHiddenByModerator);
        ModerationAudit audit = Assert.Single(context.ModerationAudits);
        Assert.Equal("HideInquiry", audit.Action);
        Assert.Equal(ServiceTestData.AdminUserId, audit.ActorUserId);
        Notification notification = Assert.Single(context.Notifications);
        Assert.Equal(inquiry.UserId, notification.UserId);
        Assert.Contains("desactivó tu publicación", notification.Message);
    }

    [Fact]
    public async Task ModerateInquiryVisibilityAsync_RejectsNonModerator()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        var inquiry = new Inquiry
        {
            Id = Guid.NewGuid(),
            UserId = ServiceTestData.TeacherUserId,
            SubjectId = ServiceTestData.SubjectId,
            Title = "Contenido valido",
            Content = "Sin cambios",
            PublishDate = DateTime.UtcNow,
            IsActive = true
        };
        context.Inquiries.Add(inquiry);
        await context.SaveChangesAsync();
        var service = new ModerationService(context);

        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.ModerateInquiryVisibilityAsync(
                ServiceTestData.StudentUserId,
                inquiry.Id,
                true,
                "Intento sin permisos."));

        Assert.False((await context.Inquiries.IgnoreQueryFilters().SingleAsync()).IsHiddenByModerator);
        Assert.Empty(context.ModerationAudits);
    }

    [Fact]
    public async Task ModerateInquiryVisibilityAsync_ModeratorCanHideAndRestoreWithAuditTrail()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        var inquiry = new Inquiry
        {
            Id = Guid.NewGuid(),
            UserId = ServiceTestData.StudentUserId,
            SubjectId = ServiceTestData.SubjectId,
            Title = "Contenido bajo revision",
            Content = "Contenido preservado",
            PublishDate = DateTime.UtcNow,
            IsActive = true
        };
        context.Inquiries.Add(inquiry);
        await context.SaveChangesAsync();
        var service = new ModerationService(context);

        await service.ModerateInquiryVisibilityAsync(
            ServiceTestData.ModeratorUserId,
            inquiry.Id,
            true,
            "Reporte validado por moderacion.");
        await service.ModerateInquiryVisibilityAsync(
            ServiceTestData.ModeratorUserId,
            inquiry.Id,
            false,
            "Contenido restaurado tras revision.");

        context.ChangeTracker.Clear();
        Inquiry restored = await context.Inquiries
            .IgnoreQueryFilters()
            .SingleAsync(item => item.Id == inquiry.Id);
        ModerationAudit[] audits = await context.ModerationAudits
            .AsNoTracking()
            .Where(audit => audit.TargetInquiryId == inquiry.Id)
            .OrderBy(audit => audit.CreatedAt)
            .ToArrayAsync();

        Assert.False(restored.IsHiddenByModerator);
        Assert.Equal("Contenido preservado", restored.Content);
        Assert.Collection(
            audits,
            audit =>
            {
                Assert.Equal("HideInquiry", audit.Action);
                Assert.Equal(ServiceTestData.ModeratorUserId, audit.ActorUserId);
            },
            audit =>
            {
                Assert.Equal("RestoreInquiry", audit.Action);
                Assert.Equal(ServiceTestData.ModeratorUserId, audit.ActorUserId);
            });
    }

    [Fact]
    public async Task ModerationGraphQl_IncludesHiddenContentAndPersistsCommentVisibility()
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddHttpContextAccessor();
        services.AddDbContextFactory<OneItbContext>(options =>
            options.UseInMemoryDatabase($"moderation-{Guid.NewGuid():N}"));
        services.AddScoped<IModerationService, ModerationService>();
        var builder = services.AddGraphQLServer()
            .RegisterDbContextFactory<OneItbContext>()
            .AddAuthorization().AddProjections().AddFiltering().AddSorting()
            .AddQueryType<Query>().AddMutationType<Mutation>();
        GraphQlTypeConfiguration.ConfigureTypes(builder);
        await using ServiceProvider provider = services.BuildServiceProvider();
        var factory = provider.GetRequiredService<IDbContextFactory<OneItbContext>>();
        await using var context = await factory.CreateDbContextAsync();
        await ServiceTestData.SeedAcademicGraphAsync(context);

        var post = new Inquiry
        {
            Id = Guid.NewGuid(), UserId = ServiceTestData.StudentUserId, SubjectId = ServiceTestData.SubjectId,
            Title = "Publicación de prueba", Content = "Contenido", PublishDate = DateTime.UtcNow,
        };
        var inactive = new Inquiry
        {
            Id = Guid.NewGuid(), UserId = post.UserId, SubjectId = post.SubjectId,
            Title = "Publicación dada de baja", Content = "Contenido", IsActive = false,
        };
        var comment = new Comment { InquiryId = post.Id, UserId = post.UserId, Content = "Respuesta" };
        var reply = new Comment
        {
            InquiryId = post.Id, UserId = post.UserId, Content = "Respuesta dada de baja",
            ParentCommentId = comment.Id, IsActive = false,
        };
        context.Inquiries.AddRange(post, inactive);
        context.Comments.AddRange(comment, reply);
        var commentReport = new CommunityReport
        {
            InquiryId = post.Id, CommentId = comment.Id, ReporterId = ServiceTestData.TeacherUserId,
            Reason = "Contenido reportado",
        };
        var publicationReport = new CommunityReport
        {
            InquiryId = post.Id, ReporterId = ServiceTestData.TeacherUserId, Reason = "Publicación reportada",
        };
        context.CommunityReports.AddRange(commentReport, publicationReport);
        await context.SaveChangesAsync();

        IRequestExecutor executor = await provider.GetRequiredService<IRequestExecutorResolver>().GetRequestExecutorAsync();
        var accessor = provider.GetRequiredService<IHttpContextAccessor>();

        async Task<JsonDocument> Execute(string document, Guid actor, string role)
        {
            var principal = new ClaimsPrincipal(new ClaimsIdentity(
                [new(ClaimTypes.NameIdentifier, actor.ToString()), new(ClaimTypes.Role, role)], "Test"));
            accessor.HttpContext = new DefaultHttpContext { User = principal };
            IExecutionResult result = await executor.ExecuteAsync(OperationRequestBuilder.New()
                .SetDocument(document).SetGlobalState(nameof(ClaimsPrincipal), principal).Build());
            return JsonDocument.Parse(result.ToJson());
        }

        string ToggleComment(string hidden, string extra = "") => $$"""
            mutation { moderateCommentVisibility(commentId: "{{comment.Id}}", isHidden: {{hidden}},
              reason: "Prueba de moderación" {{extra}}) { id isActive isHiddenByModerator } }
            """;

        string hideWithReport = ToggleComment("true", $", reportId: \"{commentReport.Id}\"");
        using var denied = await Execute(hideWithReport, ServiceTestData.StudentUserId, "Estudiante");
        Assert.True(denied.RootElement.TryGetProperty("errors", out _));
        using var mismatch = await Execute(ToggleComment("true", $", reportId: \"{publicationReport.Id}\""),
            ServiceTestData.ModeratorUserId, "Moderador");
        Assert.True(mismatch.RootElement.TryGetProperty("errors", out _));
        Assert.False((await context.Comments.AsNoTracking().SingleAsync(item => item.Id == comment.Id)).IsHiddenByModerator);
        using var hidden = await Execute(hideWithReport, ServiceTestData.ModeratorUserId, "Moderador");
        Assert.False(hidden.RootElement.TryGetProperty("errors", out _), hidden.RootElement.ToString());
        Assert.True(hidden.RootElement.GetProperty("data").GetProperty("moderateCommentVisibility")
            .GetProperty("isHiddenByModerator").GetBoolean());
        Assert.Equal("Resolved", (await context.CommunityReports.AsNoTracking()
            .SingleAsync(report => report.Id == commentReport.Id)).Status);
        Assert.Equal("Pending", (await context.CommunityReports.AsNoTracking()
            .SingleAsync(report => report.Id == publicationReport.Id)).Status);

        string query = $$"""
            query {
              page: moderationInquiries(first: 10) {
                nodes { id isActive isHiddenByModerator reportCount user { firstName } subject { name } }
              }
              all: moderationInquiries(first: 1) { totalCount }
              active: moderationInquiries(visible: true, first: 1) { totalCount }
              comments: moderationComments(visible: false, first: 10) {
                totalCount nodes { id isActive isHiddenByModerator reportCount inquiry { id } }
              }
              moderationPublication(inquiryId: "{{post.Id}}") {
                publishDate authorAvatarUrl comments { id isActive isHiddenByModerator parentCommentId reactionCount }
              }
              inspectedComment: moderationContent(commentId: "{{comment.Id}}") { content isHiddenByModerator }
              inspectedPost: moderationContent(inquiryId: "{{inactive.Id}}") { title isActive }
            }
            """;
        using var listing = await Execute(query, ServiceTestData.AdminUserId, "Administrador");
        Assert.False(listing.RootElement.TryGetProperty("errors", out _), listing.RootElement.ToString());
        JsonElement data = listing.RootElement.GetProperty("data");
        Assert.Equal(2, data.GetProperty("all").GetProperty("totalCount").GetInt32());
        Assert.Equal(1, data.GetProperty("active").GetProperty("totalCount").GetInt32());
        Assert.Contains(data.GetProperty("page").GetProperty("nodes").EnumerateArray(),
            item => item.GetProperty("id").GetGuid() == inactive.Id && !item.GetProperty("isActive").GetBoolean());
        Assert.Equal(2, data.GetProperty("comments").GetProperty("totalCount").GetInt32());
        var thread = data.GetProperty("moderationPublication").GetProperty("comments").EnumerateArray().ToArray();
        Assert.Contains(thread, item => item.GetProperty("id").GetGuid() == comment.Id &&
            item.GetProperty("isHiddenByModerator").GetBoolean());
        Assert.Contains(thread, item => !item.GetProperty("isActive").GetBoolean() &&
            item.GetProperty("parentCommentId").GetGuid() == comment.Id);
        Assert.True(data.GetProperty("inspectedComment").GetProperty("isHiddenByModerator").GetBoolean());
        Assert.Equal(comment.Content, data.GetProperty("inspectedComment").GetProperty("content").GetString());
        Assert.False(data.GetProperty("inspectedPost").GetProperty("isActive").GetBoolean());
        Assert.Equal(inactive.Title, data.GetProperty("inspectedPost").GetProperty("title").GetString());

        using var deniedRead = await Execute(query, ServiceTestData.StudentUserId, "Estudiante");
        Assert.True(deniedRead.RootElement.TryGetProperty("errors", out _));
        using var reevaluated = await Execute($$"""
            mutation { updateReportStatus(reportId: "{{commentReport.Id}}", status: "Rejected") { status } }
            """, ServiceTestData.AdminUserId, "Administrador");
        Assert.False(reevaluated.RootElement.TryGetProperty("errors", out _), reevaluated.RootElement.ToString());
        Assert.Equal("Rejected", reevaluated.RootElement.GetProperty("data")
            .GetProperty("updateReportStatus").GetProperty("status").GetString());
        using var restored = await Execute(ToggleComment("false"), ServiceTestData.AdminUserId, "Administrador");
        Assert.False(restored.RootElement.TryGetProperty("errors", out _), restored.RootElement.ToString());

        var service = new ModerationService(context);
        await service.ModerateInquiryVisibilityAsync(ServiceTestData.AdminUserId, inactive.Id, false,
            "Reactivación explícita", reactivateInactive: true);
        await service.ModerateCommentVisibilityAsync(ServiceTestData.AdminUserId, reply.Id, false,
            "Reactivación explícita", reactivateInactive: true);

        context.ChangeTracker.Clear();
        Assert.False((await context.Comments.SingleAsync(item => item.Id == comment.Id)).IsHiddenByModerator);
        Assert.True(await context.Comments.AnyAsync(item => item.Id == reply.Id));
        Assert.True(await context.Inquiries.AnyAsync(item => item.Id == inactive.Id));
        Assert.Equal(post.UserId, (await context.Notifications.SingleAsync()).UserId);
        Assert.Equal(6, await context.ModerationAudits.CountAsync());
    }
}
