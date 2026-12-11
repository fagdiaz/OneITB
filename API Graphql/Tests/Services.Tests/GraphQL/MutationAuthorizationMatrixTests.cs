using System.Reflection;
using System.Security.Claims;
using System.Text.Json;
using GraphQL.GraphQL;
using HotChocolate;
using HotChocolate.Execution;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using OneITB.Core.Services.Interfaces;
using OneITB.GraphQL.Mutations;
using OneItb.Data;
using OneItb.Entities.Models;
using Services.Academic;
using Services.Auth;
using Services.Moderation;
using Services.Repositories;
using Services.Support;
using Services.Tests.TestSupport;
using Services.Users;
using Xunit;

namespace Services.Tests.GraphQL;

public sealed class MutationAuthorizationMatrixTests
{
    private static readonly HashSet<string> PublicMutations = new(StringComparer.Ordinal)
    {
        nameof(Mutation.RegisterUserAsync),
        nameof(Mutation.Login),
        nameof(Mutation.MicrosoftLogin),
        nameof(Mutation.RequestMagicLink),
        nameof(Mutation.SubmitEmployerRequest),
        nameof(Mutation.LoginWithMagicLink)
    };

    private static readonly IReadOnlyDictionary<string, string[]> RoleRestrictedMutations =
        new Dictionary<string, string[]>(StringComparer.Ordinal)
        {
            [nameof(Mutation.CreateStaffUser)] = ["Administrador"],
            [nameof(Mutation.UnsilenceUser)] = ["Administrador", "Moderador"],
            [nameof(Mutation.UpdateUserRole)] = ["Administrador"],
            [nameof(Mutation.UpdateUserStatus)] = ["Administrador"],
            [nameof(Mutation.SilenceUser)] = ["Administrador", "Moderador"],
            [nameof(Mutation.UpdateReportStatus)] = ["Administrador", "Moderador"],
            [nameof(Mutation.SaveCareer)] = ["Administrador"],
            [nameof(Mutation.SetCareerStatus)] = ["Administrador"],
            [nameof(Mutation.AddSubject)] = ["Administrador"],
            [nameof(Mutation.UpdateSubject)] = ["Administrador"],
            [nameof(Mutation.ToggleSubjectStatus)] = ["Administrador"],
            [nameof(Mutation.ModerateInquiryVisibility)] = ["Administrador", "Moderador"],
            [nameof(Mutation.ModerateCommentVisibility)] = ["Administrador", "Moderador"],
            [nameof(Mutation.AddAcademicResource)] = ["Administrador", "Profesor"],
            [nameof(Mutation.UploadAcademicResource)] = ["Administrador", "Profesor"],
            [nameof(Mutation.DeleteResource)] = ["Administrador", "Profesor"],
            [nameof(Mutation.ToggleAcademicResourceStatus)] = ["Administrador", "Profesor"],
            [nameof(Mutation.UpsertAcademicProgress)] = ["Administrador", "Profesor"],
            [nameof(Mutation.SyncSiuGrades)] = ["Administrador"],
            [nameof(Mutation.CreateJobOffer)] = ["Administrador", "Empleador"],
            [nameof(Mutation.UpdateJobOffer)] = ["Administrador", "Empleador"],
            [nameof(Mutation.CloseJobOffer)] = ["Administrador", "Empleador"],
            [nameof(Mutation.SetJobOfferAdminStatus)] = ["Administrador", "Moderador"],
            [nameof(Mutation.RespondToInquiryAppeal)] = ["Administrador", "Moderador"],
            [nameof(Mutation.RespondToCommentAppeal)] = ["Administrador", "Moderador"],
            [nameof(Mutation.DeriveSupportTicketToProfessor)] = ["Administrador"],
            [nameof(Mutation.ResolveSupportTicket)] = ["Administrador", "Profesor"],
            [nameof(Mutation.UpdateSupportTicketStatus)] = ["Administrador", "Profesor"],
            [nameof(Mutation.ApplyToJob)] = ["Egresado", "Estudiante", "Moderador"],
            [nameof(Mutation.UpdateApplicationStatus)] = ["Administrador", "Empleador"]
            ,
            [nameof(Mutation.ApproveEmployerRequest)] = ["Administrador"],
            [nameof(Mutation.RejectEmployerRequest)] = ["Administrador"],
            [nameof(Mutation.ResendEmployerWelcome)] = ["Administrador"]
        };

    [Fact]
    public void MutationAuthorizationMatrix_CoversEveryResolver()
    {
        MethodInfo[] mutationMethods = typeof(Mutation)
            .GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly);

        Assert.NotEmpty(mutationMethods);
        foreach (MethodInfo method in mutationMethods)
        {
            object? authorizeAttribute = GetAuthorizeAttribute(method);
            if (PublicMutations.Contains(method.Name))
            {
                Assert.Null(authorizeAttribute);
                continue;
            }

            Assert.NotNull(authorizeAttribute);
        }

        Assert.Equal(
            PublicMutations.Count,
            mutationMethods.Count(method => GetAuthorizeAttribute(method) is null));
    }

    [Fact]
    public void RoleRestrictedMutations_UseCanonicalRoleSets()
    {
        foreach ((string methodName, string[] expectedRoles) in RoleRestrictedMutations)
        {
            MethodInfo method = typeof(Mutation).GetMethod(methodName)
                ?? throw new InvalidOperationException($"Mutation method {methodName} was not found.");
            object attribute = GetAuthorizeAttribute(method)
                ?? throw new InvalidOperationException($"Mutation method {methodName} is not protected.");

            string[] actualRoles = ReadRoles(attribute)
                .OrderBy(role => role, StringComparer.Ordinal)
                .ToArray();

            Assert.Equal(
                expectedRoles.OrderBy(role => role, StringComparer.Ordinal),
                actualRoles);
        }
    }

    [Fact]
    public void AsyncMutationResolvers_AcceptCancellationToken()
    {
        MethodInfo[] asyncMutationMethods = typeof(Mutation)
            .GetMethods(BindingFlags.Instance | BindingFlags.Public | BindingFlags.DeclaredOnly)
            .Where(method => typeof(Task).IsAssignableFrom(method.ReturnType))
            .ToArray();

        Assert.NotEmpty(asyncMutationMethods);
        foreach (MethodInfo method in asyncMutationMethods)
        {
            Assert.Contains(
                method.GetParameters(),
                parameter => parameter.ParameterType == typeof(CancellationToken));
        }
    }

    [Fact]
    public async Task AppealsAndTickets_EnforceOwnershipAndPersistWorkflow()
    {
        string databaseName = $"appeals-tickets-{Guid.NewGuid():N}";
        var services = new ServiceCollection();
        services.AddDbContextFactory<OneItbContext>(options => options.UseInMemoryDatabase(databaseName));
        await using var dbProvider = services.BuildServiceProvider();
        await using var context = dbProvider.GetRequiredService<IDbContextFactory<OneItbContext>>().CreateDbContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        Guid authorId = ServiceTestData.StudentUserId;
        Guid peerId = ServiceTestData.OtherStudentUserId;
        Guid adminId = ServiceTestData.AdminUserId;
        Guid moderatorId = ServiceTestData.ModeratorUserId;
        var inquiry = new Inquiry
        {
            Id = Guid.NewGuid(), Title = "Original", Content = "Publicación a revisar.",
            UserId = authorId, SubjectId = ServiceTestData.SubjectId, IsHiddenByModerator = true
        };
        var comment = new Comment
        {
            Id = Guid.NewGuid(), InquiryId = inquiry.Id, UserId = authorId,
            Content = "Comentario original.", IsHiddenByModerator = true
        };
        Guid teacherId = ServiceTestData.TeacherUserId;
        Guid otherTeacherId = Guid.NewGuid();
        context.Inquiries.Add(inquiry);
        context.Comments.Add(comment);
        context.Accounts.Add(ServiceTestData.CreateAccount(
            ServiceTestData.CreateUser(otherTeacherId, "Otro", "Profesor", "Profesor", true), "other.teacher@itbeltran.test"));
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        var httpContext = new DefaultHttpContext();
        services.AddLogging().AddAuthorization();
        services.AddSingleton<IHttpContextAccessor>(new HttpContextAccessor { HttpContext = httpContext });
        services.AddSingleton<IModerationService>(new ModerationService(context));
        services.AddSingleton<ISupportTicketService>(new SupportTicketService(context));
        GraphQlTypeConfiguration.ConfigureTypes(services.AddGraphQLServer()
            .AddAuthorization().AddProjections().AddFiltering().AddSorting()
            .AddQueryType<Query>().AddMutationType<Mutation>());
        await using var provider = services.BuildServiceProvider();
        var executor = await provider.GetRequiredService<IRequestExecutorResolver>().GetRequestExecutorAsync();

        async Task<JsonElement> ExecuteAsync(Guid actorId, string role, string operation, bool expectError = false)
        {
            httpContext.User = new ClaimsPrincipal(new ClaimsIdentity(
                [new(ClaimTypes.NameIdentifier, actorId.ToString()), new(ClaimTypes.Role, role)], "test"));
            await using var result = await executor.ExecuteAsync(OperationRequestBuilder.New()
                .SetDocument(operation).SetUser(httpContext.User).Build());
            using var json = JsonDocument.Parse(result.ToJson());
            Assert.True(json.RootElement.TryGetProperty("errors", out _) == expectError, json.RootElement.GetRawText());
            return json.RootElement.Clone();
        }

        string submit = $$"""
            mutation { submitInquiryAppeal(inquiryId: "{{inquiry.Id}}", reason: "Solicito revisión.") { appealStatus appealCount } }
            """;
        await ExecuteAsync(peerId, "Estudiante", submit, expectError: true);
        var submitted = await ExecuteAsync(authorId, "Estudiante", submit);
        Assert.Equal("Pending", submitted.GetProperty("data").GetProperty("submitInquiryAppeal")
            .GetProperty("appealStatus").GetString());
        await ExecuteAsync(authorId, "Estudiante", submit, expectError: true);
        await ExecuteAsync(authorId, "Estudiante", "{ moderationAppeals { id } }", expectError: true);
        var appeals = await ExecuteAsync(moderatorId, "Moderador", "{ moderationAppeals { id } }");
        Assert.Equal(inquiry.Id, appeals.GetProperty("data").GetProperty("moderationAppeals")[0].GetProperty("id").GetGuid());

        string enable = $$"""
            mutation { respondToInquiryAppeal(inquiryId: "{{inquiry.Id}}", action: "EnableEdit") { isActive } }
            """;
        await ExecuteAsync(authorId, "Estudiante", enable, expectError: true);
        await ExecuteAsync(moderatorId, "Moderador", enable);
        string update = $$"""
            mutation { updateAppealedInquiry(inquiryId: "{{inquiry.Id}}", title: "Corregido", content: "Texto revisado.") { appealStatus } }
            """;
        await ExecuteAsync(peerId, "Estudiante", update, expectError: true);
        await ExecuteAsync(authorId, "Estudiante", update);
        await ExecuteAsync(authorId, "Estudiante", update, expectError: true);
        await ExecuteAsync(moderatorId, "Moderador", enable.Replace("EnableEdit", "Reactivate"));
        var approved = await context.Inquiries.AsNoTracking().SingleAsync(item => item.Id == inquiry.Id);
        Assert.Equal("Approved", approved.AppealStatus);
        Assert.Equal("Corregido", approved.Title);
        Assert.False(approved.CanAuthorEdit);
        Assert.Single(await context.ModerationAudits.ToListAsync());
        Assert.Equal(6, await context.Notifications.CountAsync(item => item.Type == NotificationType.ModerationAppeal));

        var created = await ExecuteAsync(authorId, "Estudiante",
            """mutation { createSupportTicket(subject: "Consulta", description: "Necesito ayuda.") { id status } }""");
        Guid ticketId = created.GetProperty("data").GetProperty("createSupportTicket").GetProperty("id").GetGuid();
        var peerTickets = await ExecuteAsync(peerId, "Estudiante", "{ mySupportTickets { id } }");
        Assert.Empty(peerTickets.GetProperty("data").GetProperty("mySupportTickets").EnumerateArray());
        await ExecuteAsync(moderatorId, "Moderador", "{ allSupportTickets { id } }", expectError: true);
        string resolve = $$"""
            mutation { resolveSupportTicket(ticketId: "{{ticketId}}", status: "Approved", adminResponse: "Resuelto.") {
              user { id } resolvedByUser { id } status
            } }
            """;
        await ExecuteAsync(moderatorId, "Moderador", resolve, expectError: true);
        var resolved = (await ExecuteAsync(adminId, "Administrador", resolve))
            .GetProperty("data").GetProperty("resolveSupportTicket");
        Assert.Equal(authorId, resolved.GetProperty("user").GetProperty("id").GetGuid());
        Assert.Equal(adminId, resolved.GetProperty("resolvedByUser").GetProperty("id").GetGuid());
        var tickets = await ExecuteAsync(adminId, "Administrador", """{ allSupportTickets(status: "Approved") { id } }""");
        Assert.Equal(ticketId, tickets.GetProperty("data").GetProperty("allSupportTickets")[0].GetProperty("id").GetGuid());
        Assert.Single(await context.Notifications.Where(item => item.Type == NotificationType.SupportTicket &&
            item.UserId == authorId).ToListAsync());

        string ownComments = $$"""
            { myDeactivatedComments(inquiryId: "{{inquiry.Id}}") { id } }
            """;
        var peerComments = await ExecuteAsync(peerId, "Estudiante", ownComments);
        Assert.Empty(peerComments.GetProperty("data").GetProperty("myDeactivatedComments").EnumerateArray());
        var authorComments = await ExecuteAsync(authorId, "Estudiante", ownComments);
        Assert.Equal(comment.Id, authorComments.GetProperty("data").GetProperty("myDeactivatedComments")[0].GetProperty("id").GetGuid());
        string submitComment = $$"""
            mutation { submitCommentAppeal(commentId: "{{comment.Id}}", reason: "Solicito revisión.") { appealStatus } }
            """;
        await ExecuteAsync(peerId, "Estudiante", submitComment, expectError: true);
        await ExecuteAsync(authorId, "Estudiante", submitComment);
        await ExecuteAsync(authorId, "Estudiante", submitComment, expectError: true);
        const string moderationCommentAppeals = "{ moderationCommentAppeals { id appealReason } }";
        await ExecuteAsync(authorId, "Estudiante", moderationCommentAppeals, expectError: true);
        var commentAppeals = await ExecuteAsync(moderatorId, "Moderador", moderationCommentAppeals);
        Assert.Equal(comment.Id, commentAppeals.GetProperty("data").GetProperty("moderationCommentAppeals")[0].GetProperty("id").GetGuid());

        string changeComment = $$"""
            mutation { updateAppealedComment(commentId: "{{comment.Id}}", content: "Comentario corregido.") { appealStatus } }
            """;
        await ExecuteAsync(authorId, "Estudiante", changeComment, expectError: true);
        string decideComment = $$"""
            mutation { respondToCommentAppeal(commentId: "{{comment.Id}}", action: "EnableEdit") { id } }
            """;
        await ExecuteAsync(authorId, "Estudiante", decideComment, expectError: true);
        await ExecuteAsync(moderatorId, "Moderador", decideComment);
        await ExecuteAsync(peerId, "Estudiante", changeComment, expectError: true);
        var updatedComment = await ExecuteAsync(authorId, "Estudiante", changeComment);
        Assert.Equal("Resubmitted", updatedComment.GetProperty("data").GetProperty("updateAppealedComment")
            .GetProperty("appealStatus").GetString());
        await ExecuteAsync(authorId, "Estudiante", changeComment, expectError: true);
        await ExecuteAsync(moderatorId, "Moderador", decideComment.Replace("EnableEdit", "Reactivate"));
        var visibleComment = await context.Comments.AsNoTracking().SingleAsync(item => item.Id == comment.Id);
        Assert.Equal("Approved", visibleComment.AppealStatus);
        Assert.Equal("Comentario corregido.", visibleComment.Content);
        Assert.Equal(2, await context.ModerationAudits.CountAsync(item => item.TargetCommentId == comment.Id));
        Assert.Equal(12, await context.Notifications.CountAsync(item => item.Type == NotificationType.ModerationAppeal));

        var secondTicket = await ExecuteAsync(authorId, "Estudiante",
            """mutation { createSupportTicket(subject: "Nota", description: "Revisar el parcial.") { id } }""");
        Guid secondTicketId = secondTicket.GetProperty("data").GetProperty("createSupportTicket").GetProperty("id").GetGuid();
        string derive = $$"""
            mutation {
              deriveSupportTicketToProfessor(ticketId: "{{secondTicketId}}", professorId: "{{teacherId}}",
                derivationNote: "Verificar la nota.") { status assignedProfessor { id } }
            }
            """;
        await ExecuteAsync(teacherId, "Profesor", derive, expectError: true);
        await ExecuteAsync(adminId, "Administrador", derive.Replace(teacherId.ToString(), authorId.ToString()), expectError: true);
        var derived = await ExecuteAsync(adminId, "Administrador", derive);
        Assert.Equal("Pending", derived.GetProperty("data").GetProperty("deriveSupportTicketToProfessor")
            .GetProperty("status").GetString());
        const string assignedTickets = "{ assignedSupportTickets { id derivationNote } }";
        var otherTeacherTickets = await ExecuteAsync(otherTeacherId, "Profesor", assignedTickets);
        Assert.Empty(otherTeacherTickets.GetProperty("data").GetProperty("assignedSupportTickets").EnumerateArray());
        var teacherTickets = await ExecuteAsync(teacherId, "Profesor", assignedTickets);
        Assert.Equal("Verificar la nota.", teacherTickets.GetProperty("data").GetProperty("assignedSupportTickets")[0]
            .GetProperty("derivationNote").GetString());
        var studentTickets = await ExecuteAsync(authorId, "Estudiante", "{ mySupportTickets { derivationNote } }");
        Assert.All(studentTickets.GetProperty("data").GetProperty("mySupportTickets").EnumerateArray(),
            ticket => Assert.Equal(JsonValueKind.Null, ticket.GetProperty("derivationNote").ValueKind));

        string detail = $$"""
            { supportTicketDetail(ticketId: "{{secondTicketId}}") {
                ticket { id status isHighPriority appealedAt resolvedAt resolutionNote }
                comments { message isAppeal author { id role } }
              } }
            """;
        string commentTicket = $$"""
            mutation { addSupportTicketComment(ticketId: "{{secondTicketId}}", message: "Solicito una revisión.") {
              status isHighPriority appealedAt resolvedAt
            } }
            """;
        await ExecuteAsync(peerId, "Estudiante", detail, expectError: true);
        await ExecuteAsync(otherTeacherId, "Profesor", detail, expectError: true);
        await ExecuteAsync(authorId, "Estudiante", commentTicket, expectError: true);
        await ExecuteAsync(otherTeacherId, "Profesor", commentTicket, expectError: true);

        string startReview = $$"""
            mutation { updateSupportTicketStatus(ticketId: "{{secondTicketId}}", status: "InProgress", note: "Reviso la nota.") {
              status updatedAt
            } }
            """;
        await ExecuteAsync(otherTeacherId, "Profesor", startReview, expectError: true);
        var inProgress = await ExecuteAsync(teacherId, "Profesor", startReview);
        Assert.Equal("InProgress", inProgress.GetProperty("data").GetProperty("updateSupportTicketStatus")
            .GetProperty("status").GetString());
        var ownerReply = await ExecuteAsync(authorId, "Estudiante", commentTicket);
        Assert.False(ownerReply.GetProperty("data").GetProperty("addSupportTicketComment")
            .GetProperty("isHighPriority").GetBoolean());

        string resolveDerived = resolve.Replace(ticketId.ToString(), secondTicketId.ToString()).Replace("Approved", "Rejected");
        await ExecuteAsync(otherTeacherId, "Profesor", resolveDerived, expectError: true);
        await ExecuteAsync(teacherId, "Profesor", resolveDerived);
        var closed = await context.SupportTickets.AsNoTracking().SingleAsync(item => item.Id == secondTicketId);
        Assert.Equal(teacherId, closed.ResolvedByUserId);
        Assert.Equal("Rejected", closed.Status);
        var supportNotices = await context.Notifications.AsNoTracking()
            .Where(item => item.Type == NotificationType.SupportTicket)
            .ToListAsync();
        Assert.Contains(supportNotices, notice => notice.UserId == authorId && notice.Message == "Tu ticket fue aprobado: Resuelto.");
        Assert.Contains(supportNotices, notice => notice.UserId == authorId && notice.Message == "Tu ticket fue rechazado: Resuelto." &&
            notice.ActionUrl == $"/profile?supportTicket={secondTicketId:D}&supportTab=mine");
        Assert.Contains(supportNotices, notice => notice.UserId == teacherId && notice.Message == "Te derivaron un ticket de soporte: Nota" &&
            notice.ActionUrl == $"/profile?supportTicket={secondTicketId:D}&supportTab=assigned");
        Assert.Contains(supportNotices, notice => notice.UserId == adminId &&
            notice.ActionUrl == $"/profile?supportTicket={secondTicketId:D}&supportTab=admin");

        var appealed = (await ExecuteAsync(authorId, "Estudiante", commentTicket))
            .GetProperty("data").GetProperty("addSupportTicketComment");
        Assert.Equal("Pending", appealed.GetProperty("status").GetString());
        Assert.Equal(JsonValueKind.String, appealed.GetProperty("appealedAt").ValueKind);
        Assert.Equal(JsonValueKind.Null, appealed.GetProperty("resolvedAt").ValueKind);
        await ExecuteAsync(authorId, "Estudiante", commentTicket, expectError: true);

        var trackedTicket = await context.SupportTickets.SingleAsync(item => item.Id == secondTicketId);
        trackedTicket.CreatedAt = DateTime.UtcNow.AddDays(-10);
        await context.SaveChangesAsync();
        var followUp = (await ExecuteAsync(authorId, "Estudiante", commentTicket))
            .GetProperty("data").GetProperty("addSupportTicketComment");
        Assert.True(followUp.GetProperty("isHighPriority").GetBoolean());
        await ExecuteAsync(teacherId, "Profesor", resolveDerived);
        await ExecuteAsync(authorId, "Estudiante", commentTicket, expectError: true);

        var thread = (await ExecuteAsync(teacherId, "Profesor", detail)).GetProperty("data").GetProperty("supportTicketDetail");
        Assert.Equal("Resuelto.", thread.GetProperty("ticket").GetProperty("resolutionNote").GetString());
        Assert.Equal(JsonValueKind.String, thread.GetProperty("ticket").GetProperty("resolvedAt").ValueKind);
        var comments = thread.GetProperty("comments").EnumerateArray().ToList();
        Assert.Equal(6, comments.Count);
        var appealComment = Assert.Single(comments, item => item.GetProperty("isAppeal").GetBoolean());
        Assert.Equal(authorId, appealComment.GetProperty("author").GetProperty("id").GetGuid());
        var orderedQueue = await ExecuteAsync(adminId, "Administrador", "{ allSupportTickets { id } }");
        Assert.Equal(secondTicketId, orderedQueue.GetProperty("data").GetProperty("allSupportTickets")[0].GetProperty("id").GetGuid());
    }

    [Theory]
    [InlineData(5, false)]
    [InlineData(6, true)]
    [InlineData(7, true)]
    public void SupportTicketFollowUp_CountsFourFullBusinessDaysAcrossTheWeekend(int calendarDays, bool expected)
    {
        var friday = new DateTime(2026, 12, 4, 10, 0, 0, DateTimeKind.Utc);
        Assert.Equal(expected, SupportTicketService.HasElapsedBusinessDays(friday, friday.AddDays(calendarDays)));
        Assert.False(SupportTicketService.HasElapsedBusinessDays(friday, friday.AddDays(6).AddTicks(-1)));
    }

    [Fact]
    public async Task StaffAndModerationOperations_EnforceRolesAndPersistAllowedChanges()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        var inquiryId = Guid.NewGuid();
        context.Inquiries.Add(new Inquiry
        {
            Id = inquiryId, Title = "Título", Content = "Texto completo de la publicación",
            SubjectId = ServiceTestData.SubjectId, UserId = ServiceTestData.TeacherUserId,
            PublishDate = DateTime.UtcNow, IsHiddenByModerator = true
        });
        context.Comments.Add(new Comment
        {
            Id = Guid.NewGuid(), InquiryId = inquiryId, UserId = ServiceTestData.StudentUserId,
            Content = "Comentario", IsActive = true, CreatedAt = DateTime.UtcNow
        });
        context.Reactions.Add(new Reaction { InquiryId = inquiryId, UserId = ServiceTestData.StudentUserId });
        context.CommunityReports.Add(new CommunityReport
        {
            InquiryId = inquiryId, ReporterId = ServiceTestData.StudentUserId, Reason = "Revisión"
        });
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        var httpContext = new DefaultHttpContext();
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddAuthorization();
        services.AddSingleton(context);
        services.AddSingleton<IHttpContextAccessor>(new HttpContextAccessor { HttpContext = httpContext });
        services.AddSingleton<IUsersService>(new UsersService(
            new UnitOfWork(context), context, new BcryptPasswordHasher(new PasswordHashingOptions(10)),
            new PublicRegistrationPolicy(), new UserCareerAssignmentService(context)));
        services.AddSingleton<IModerationService>(new ModerationService(context));
        GraphQlTypeConfiguration.ConfigureTypes(services.AddGraphQLServer()
            .AddAuthorization().AddProjections().AddFiltering().AddSorting()
            .AddQueryType<Query>().AddMutationType<Mutation>());
        await using var provider = services.BuildServiceProvider();
        IRequestExecutor executor = await provider.GetRequiredService<IRequestExecutorResolver>().GetRequestExecutorAsync();

        async Task<JsonElement> ExecuteAsync(Guid actorId, string role, string operation)
        {
            httpContext.User = new ClaimsPrincipal(new ClaimsIdentity(
                [new Claim(ClaimTypes.NameIdentifier, actorId.ToString()), new Claim(ClaimTypes.Role, role)], "test"));
            await using var result = await executor.ExecuteAsync(OperationRequestBuilder.New()
                .SetDocument(operation).SetUser(httpContext.User).Build());
            using JsonDocument document = JsonDocument.Parse(result.ToJson());
            return document.RootElement.Clone();
        }

        const string staffMutation = """
            mutation { createStaffUser(input: {
              name: "  laura ", lastName: "soto", email: " Laura@Example.test ", password: "Acceptance123!",
              roleName: "Profesor", careerIds: [10, 20, 10]
            }) { id success message } }
            """;
        const string usersQuery = "{ users { id mutedUntil account { email } } }";
        string detailQuery = $$"""
            { moderationPublication(inquiryId: "{{inquiryId}}") {
              content authorName isHiddenByModerator reactionCount comments { content authorName }
            } }
            """;
        string userId = ServiceTestData.StudentUserId.ToString();

        foreach (string operation in new[]
        {
            staffMutation,
            $$"""mutation { updateUserRole(userId: "{{userId}}", newRole: "Moderador") { success } }""",
            $$"""mutation { updateUserStatus(userId: "{{userId}}", isActive: false) { success } }"""
        })
        {
            JsonElement denied = await ExecuteAsync(ServiceTestData.ModeratorUserId, "Moderador", operation);
            Assert.Equal("AUTH_NOT_AUTHORIZED", denied.GetProperty("errors")[0].GetProperty("extensions").GetProperty("code").GetString());
        }
        foreach (string operation in new[] { usersQuery, detailQuery })
        {
            JsonElement denied = await ExecuteAsync(ServiceTestData.StudentUserId, "Estudiante", operation);
            Assert.Equal("AUTH_NOT_AUTHORIZED", denied.GetProperty("errors")[0].GetProperty("extensions").GetProperty("code").GetString());
        }

        JsonElement listed = await ExecuteAsync(ServiceTestData.ModeratorUserId, "Moderador", usersQuery);
        Assert.False(listed.TryGetProperty("errors", out _), listed.GetRawText());
        Assert.All(listed.GetProperty("data").GetProperty("users").EnumerateArray().Where(
            user => user.GetProperty("id").GetGuid() != ServiceTestData.ModeratorUserId),
            user => Assert.Equal(JsonValueKind.Null, user.GetProperty("account").ValueKind));

        JsonElement detail = await ExecuteAsync(ServiceTestData.ModeratorUserId, "Moderador", detailQuery);
        Assert.False(detail.TryGetProperty("errors", out _), detail.GetRawText());
        JsonElement publication = detail.GetProperty("data").GetProperty("moderationPublication");
        Assert.Equal("Texto completo de la publicación", publication.GetProperty("content").GetString());
        Assert.Equal("Tomas Profesor", publication.GetProperty("authorName").GetString());
        Assert.True(publication.GetProperty("isHiddenByModerator").GetBoolean());
        Assert.Equal(1, publication.GetProperty("reactionCount").GetInt32());
        Assert.Equal("Comentario", publication.GetProperty("comments")[0].GetProperty("content").GetString());

        foreach (string operation in new[]
        {
            $$"""mutation { silenceUser(userId: "{{userId}}", hours: 24) { success } }""",
            $$"""mutation { unsilenceUser(userId: "{{userId}}") { success } }"""
        })
        {
            JsonElement denied = await ExecuteAsync(ServiceTestData.StudentUserId, "Estudiante", operation);
            Assert.Equal("AUTH_NOT_AUTHORIZED", denied.GetProperty("errors")[0].GetProperty("extensions").GetProperty("code").GetString());
            JsonElement updated = await ExecuteAsync(ServiceTestData.ModeratorUserId, "Moderador", operation);
            Assert.False(updated.TryGetProperty("errors", out _), updated.GetRawText());
            Assert.True(updated.GetProperty("data").EnumerateObject().Single().Value.GetProperty("success").GetBoolean());
        }
        Assert.Null((await context.Users.FindAsync(ServiceTestData.StudentUserId))!.MutedUntil);
        Assert.Equal(2, await context.ModerationAudits.CountAsync());

        foreach (bool hidden in new[] { false, true })
        {
            string toggle = $$"""
                mutation {
                  moderateInquiryVisibility(inquiryId: "{{inquiryId}}", isHidden: {{(hidden ? "true" : "false")}},
                    reason: "Revisión de publicación reportada.") { isHiddenByModerator }
                }
                """;
            JsonElement result = await ExecuteAsync(ServiceTestData.ModeratorUserId, "Moderador", toggle);
            Assert.False(result.TryGetProperty("errors", out _), result.GetRawText());
            Assert.Equal(hidden, result.GetProperty("data").GetProperty("moderateInquiryVisibility")
                .GetProperty("isHiddenByModerator").GetBoolean());
        }

        foreach (string invalidInput in new[]
        {
            staffMutation.Replace("Profesor", "Administrador"),
            staffMutation.Replace("Profesor", "profesor"),
            staffMutation.Replace("Profesor", "Moderador"),
            staffMutation.Replace("Acceptance123!", "short"),
            staffMutation.Replace("[10, 20, 10]", "[999]")
        })
        {
            JsonElement invalid = await ExecuteAsync(ServiceTestData.AdminUserId, "Administrador", invalidInput);
            Assert.True(invalid.TryGetProperty("errors", out _), invalid.GetRawText());
        }
        Assert.False(await context.Accounts.AnyAsync(account => account.Email == "laura@example.test"));

        JsonElement created = await ExecuteAsync(ServiceTestData.AdminUserId, "Administrador", staffMutation);
        Assert.False(created.TryGetProperty("errors", out _), created.GetRawText());
        Assert.True(created.GetProperty("data").GetProperty("createStaffUser").GetProperty("success").GetBoolean());
        Account account = await context.Accounts.Include(item => item.User).ThenInclude(user => user.UserCareers)
            .SingleAsync(item => item.Email == "laura@example.test");
        Assert.Equal("Profesor", account.User.Role);
        Assert.Equal("Laura", account.User.FirstName);
        Assert.True(account.User.IsActive);
        Assert.Equal(new[] { 10, 20 }, account.User.UserCareers.Select(link => link.CareerId).OrderBy(id => id));
        Assert.Equal("12", account.PasswordHash!.Split('$')[2]);
        Assert.True(BCrypt.Net.BCrypt.Verify("Acceptance123!", account.PasswordHash));

        JsonElement duplicate = await ExecuteAsync(ServiceTestData.AdminUserId, "Administrador", staffMutation);
        Assert.False(duplicate.GetProperty("data").GetProperty("createStaffUser").GetProperty("success").GetBoolean());

        string moderatorMutation = staffMutation.Replace("Profesor", "Moderador")
            .Replace(", careerIds: [10, 20, 10]", "")
            .Replace("Laura@Example.test", "Moderador@Example.test");
        JsonElement moderator = await ExecuteAsync(ServiceTestData.AdminUserId, "Administrador", moderatorMutation);
        Assert.False(moderator.TryGetProperty("errors", out _), moderator.GetRawText());
        Assert.True(moderator.GetProperty("data").GetProperty("createStaffUser").GetProperty("success").GetBoolean());
    }

    private static object? GetAuthorizeAttribute(MemberInfo method)
    {
        return method
            .GetCustomAttributes(inherit: true)
            .SingleOrDefault(attribute =>
                string.Equals(
                    attribute.GetType().FullName,
                    "HotChocolate.Authorization.AuthorizeAttribute",
                    StringComparison.Ordinal));
    }

    private static IReadOnlyList<string> ReadRoles(object authorizeAttribute)
    {
        object? roles = authorizeAttribute
            .GetType()
            .GetProperty("Roles", BindingFlags.Instance | BindingFlags.Public)
            ?.GetValue(authorizeAttribute);

        return roles is IEnumerable<string> values
            ? values.ToArray()
            : Array.Empty<string>();
    }
}
