using System.Security.Claims;
using System.Text.Json;
using GraphQL.GraphQL;
using HotChocolate;
using HotChocolate.Execution;
using HotChocolate.Subscriptions;
using OneITB.GraphQL.Subscriptions;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;
using Services.Academic;
using Services.Auth;
using Services.Jobs;
using Services.Messaging;
using Services.Notifications;
using Services.Repositories;
using Services.Social;
using Services.Users;
using Services.Tests.TestSupport;
using Xunit;

namespace Services.Tests.GraphQL;

public sealed class UserGraphQlPrivacyHardeningTests
{
    private const string ValidBcryptHash = "$2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW";

    [Fact]
    public async Task UserAndAccountSchema_ExcludesSensitiveNavigationsAndLockoutFields()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-user-schema-{Guid.NewGuid():N}");
        IRequestExecutor executor = await GetExecutorAsync(provider);

        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              userType: __type(name: "User") { fields { name } }
              accountType: __type(name: "Account") { fields { name } }
            }
            """);

        string[] userFields = doc.RootElement
            .GetProperty("data").GetProperty("userType").GetProperty("fields")
            .EnumerateArray().Select(f => f.GetProperty("name").GetString()!).ToArray();

        string[] accountFields = doc.RootElement
            .GetProperty("data").GetProperty("accountType").GetProperty("fields")
            .EnumerateArray().Select(f => f.GetProperty("name").GetString()!).ToArray();

        // Dangerous EF navigations must be completely absent from GraphQL User schema.
        foreach (string forbidden in new[]
        {
            "sentMessages",
            "receivedMessages",
            "observedInteractions",
            "targetedInteractions",
            "uploadedAcademicResources",
            "academicProgressRecords",
            "assignedAcademicProgressRecords",
            "jobOffers",
            "jobApplications",
            "notifications",
            "notificationPreferences",
            "commentReactions"
        })
        {
            Assert.DoesNotContain(forbidden, userFields);
        }

        // Sensitive Account fields must be absent from GraphQL Account schema.
        foreach (string forbidden in new[]
        {
            "passwordHash",
            "externalProvider",
            "externalTenantId",
            "externalSubjectId",
            "lastExternalLoginAt",
            "hasExternalIdentity",
            "magicLinkEnabled",
            "failedLoginAttempts",
            "lockoutEnd",
            "user"
        })
        {
            Assert.DoesNotContain(forbidden, accountFields);
        }

        Assert.Contains("email", userFields);
        Assert.Contains("account", userFields);
        Assert.Contains("email", accountFields);
    }

    [Fact]
    public async Task InquiriesPage_MasksPrivateAuthorEmailAccountAndProfileFields_ForPeerStudent()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-feed-priv-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal peerStudent = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query($first: Int!) {
              inquiriesPage(first: $first) {
                items {
                  id
                  user {
                    id
                    firstName
                    lastName
                    isPublicProfile
                    email
                    account { email }
                    phone
                    biography
                    linkedIn
                    facebook
                    instagram
                    mutedUntil
                    userCareers { careerId }
                    cvExperiences { company }
                    cvSkills { name }
                  }
                }
              }
            }
            """, peerStudent, new Dictionary<string, object?> { ["first"] = 10 });

        AssertNoErrors(doc);
        JsonElement items = doc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items");
        JsonElement privateAuthor = items.EnumerateArray()
            .Select(i => i.GetProperty("user"))
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PrivateAuthorId);

        Assert.Equal("Privado", privateAuthor.GetProperty("firstName").GetString());
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("email").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("account").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("phone").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("biography").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("linkedIn").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("facebook").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("instagram").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("mutedUntil").ValueKind);
        Assert.Empty(privateAuthor.GetProperty("userCareers").EnumerateArray());
        Assert.Empty(privateAuthor.GetProperty("cvExperiences").EnumerateArray());
        Assert.Empty(privateAuthor.GetProperty("cvSkills").EnumerateArray());
    }

    [Fact]
    public async Task InquiriesPage_HidesEmailAccountAndMutedUntil_EvenWhenAuthorProfileIsPublic()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-feed-pub-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal peerStudent = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query($first: Int!) {
              inquiriesPage(first: $first) {
                items {
                  user {
                    id
                    firstName
                    isPublicProfile
                    email
                    account { email }
                    mutedUntil
                    phone
                    biography
                  }
                }
              }
            }
            """, peerStudent, new Dictionary<string, object?> { ["first"] = 10 });

        AssertNoErrors(doc);
        JsonElement publicAuthor = doc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray()
            .Select(i => i.GetProperty("user"))
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PublicAuthorId);

        Assert.Equal(JsonValueKind.Null, publicAuthor.GetProperty("email").ValueKind);
        Assert.Equal(JsonValueKind.Null, publicAuthor.GetProperty("account").ValueKind);
        Assert.Equal(JsonValueKind.Null, publicAuthor.GetProperty("mutedUntil").ValueKind);
        Assert.Equal("+54 11 4444-5555", publicAuthor.GetProperty("phone").GetString());
        Assert.Equal("Bio publica visible", publicAuthor.GetProperty("biography").GetString());
    }

    [Fact]
    public async Task MeQuery_ReturnsOwnEmailAccountAndPrivateProfileFields_ForPrivateOwner()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-me-priv-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal owner = CreatePrincipal(seeded.PrivateAuthorId, "Estudiante");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              me {
                id
                email
                account { email }
                phone
                biography
                mutedUntil
                cvExperiences { company }
              }
            }
            """, owner);

        AssertNoErrors(doc);
        JsonElement me = doc.RootElement.GetProperty("data").GetProperty("me");
        Assert.Equal("privado@itbeltran.com.ar", me.GetProperty("email").GetString());
        Assert.Equal("privado@itbeltran.com.ar", me.GetProperty("account").GetProperty("email").GetString());
        Assert.Equal("+54 11 9999-0000", me.GetProperty("phone").GetString());
        Assert.Equal("Bio privada sensible", me.GetProperty("biography").GetString());
        Assert.NotEqual(JsonValueKind.Null, me.GetProperty("mutedUntil").ValueKind);
        Assert.Single(me.GetProperty("cvExperiences").EnumerateArray());
    }

    [Fact]
    public async Task UsersProjectedQuery_AllowsAdminToReadAccountEmailMutedUntilAndProfileFields()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-admin-proj-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal admin = CreatePrincipal(seeded.AdminId, "Administrador");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              users {
                id
                firstName
                isActive
                mutedUntil
                phone
                biography
                account {
                  email
                }
              }
            }
            """, admin);

        AssertNoErrors(doc);
        JsonElement privateRow = doc.RootElement.GetProperty("data").GetProperty("users")
            .EnumerateArray()
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PrivateAuthorId);

        Assert.Equal("privado@itbeltran.com.ar", privateRow.GetProperty("account").GetProperty("email").GetString());
        Assert.Equal("+54 11 9999-0000", privateRow.GetProperty("phone").GetString());
        Assert.Equal("Bio privada sensible", privateRow.GetProperty("biography").GetString());
        Assert.NotEqual(JsonValueKind.Null, privateRow.GetProperty("mutedUntil").ValueKind);
    }

    [Fact]
    public async Task UsersProjectedQuery_DeniesNonAdminStudent()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-users-deny-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal student = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              users {
                id
                account { email }
              }
            }
            """, student);

        Assert.True(
            doc.RootElement.TryGetProperty("errors", out JsonElement errors) &&
            errors.ValueKind == JsonValueKind.Array &&
            errors.GetArrayLength() > 0);
    }

    [Fact]
    public async Task InquiriesPage_AllowsModeratorProfileAndMutedUntil_ButStillMasksEmailAndAccount()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-mod-priv-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal moderator = CreatePrincipal(seeded.ModeratorId, "Moderador");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query($first: Int!) {
              inquiriesPage(first: $first) {
                items {
                  user {
                    id
                    email
                    account { email }
                    mutedUntil
                    phone
                    biography
                  }
                }
              }
            }
            """, moderator, new Dictionary<string, object?> { ["first"] = 10 });

        AssertNoErrors(doc);
        JsonElement privateAuthor = doc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray()
            .Select(i => i.GetProperty("user"))
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PrivateAuthorId);

        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("email").ValueKind);
        Assert.Equal(JsonValueKind.Null, privateAuthor.GetProperty("account").ValueKind);
        Assert.NotEqual(JsonValueKind.Null, privateAuthor.GetProperty("mutedUntil").ValueKind);
        Assert.Equal("+54 11 9999-0000", privateAuthor.GetProperty("phone").GetString());
        Assert.Equal("Bio privada sensible", privateAuthor.GetProperty("biography").GetString());
    }

    [Fact]
    public async Task JobOffers_MasksEmployerEmailAndAccount_ForStudent()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-jobs-priv-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal student = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              jobOffers {
                nodes {
                  id
                  title
                  employer {
                    id
                    fullName
                    email
                    account { email }
                  }
                }
              }
            }
            """, student);

        AssertNoErrors(doc);
        JsonElement employer = doc.RootElement.GetProperty("data").GetProperty("jobOffers").GetProperty("nodes")
            .EnumerateArray().First().GetProperty("employer");

        Assert.Equal(seeded.EmployerId, employer.GetProperty("id").GetGuid());
        Assert.Equal("Empleador Empresa", employer.GetProperty("fullName").GetString());
        Assert.Equal(JsonValueKind.Null, employer.GetProperty("email").ValueKind);
        Assert.Equal(JsonValueKind.Null, employer.GetProperty("account").ValueKind);
    }

    [Fact]
    public async Task ConversationProjectedQuery_MasksPrivatePeerSensitiveFields_WhilePreservingOwnFields()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-chat-proj-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal viewer = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query($otherUserId: UUID!) {
              conversation(otherUserId: $otherUserId) {
                nodes {
                  id
                  sender {
                    id
                    firstName
                    email
                    account { email }
                    phone
                    biography
                    mutedUntil
                    cvExperiences { company }
                  }
                }
              }
            }
            """, viewer, new Dictionary<string, object?> { ["otherUserId"] = seeded.PrivateAuthorId });

        AssertNoErrors(doc);
        JsonElement nodes = doc.RootElement.GetProperty("data").GetProperty("conversation").GetProperty("nodes");
        JsonElement peerSender = nodes.EnumerateArray()
            .Select(m => m.GetProperty("sender"))
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PrivateAuthorId);

        Assert.Equal("Privado", peerSender.GetProperty("firstName").GetString());
        Assert.Equal(JsonValueKind.Null, peerSender.GetProperty("email").ValueKind);
        Assert.Equal(JsonValueKind.Null, peerSender.GetProperty("account").ValueKind);
        Assert.Equal(JsonValueKind.Null, peerSender.GetProperty("phone").ValueKind);
        Assert.Equal(JsonValueKind.Null, peerSender.GetProperty("biography").ValueKind);
        Assert.Equal(JsonValueKind.Null, peerSender.GetProperty("mutedUntil").ValueKind);
        Assert.Empty(peerSender.GetProperty("cvExperiences").EnumerateArray());

        JsonElement ownSender = nodes.EnumerateArray()
            .Select(m => m.GetProperty("sender"))
            .Single(u => u.GetProperty("id").GetGuid() == seeded.ViewerStudentId);

        Assert.Equal("Visor", ownSender.GetProperty("firstName").GetString());
        Assert.Equal("visor@itbeltran.com.ar", ownSender.GetProperty("email").GetString());
        Assert.Equal("visor@itbeltran.com.ar", ownSender.GetProperty("account").GetProperty("email").GetString());
        Assert.Equal("+54 11 1111-2222", ownSender.GetProperty("phone").GetString());
        Assert.Equal("Bio visor", ownSender.GetProperty("biography").GetString());
        Assert.Single(ownSender.GetProperty("cvExperiences").EnumerateArray());
    }

    [Fact]
    public async Task JobOffers_RejectsRelationalFilterOracleOnEmployerAndApplications_AndAllowsWhitelistedFilters()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-jobs-filter-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal student = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");

        JsonDocument employerOracle = await ExecuteJsonAsync(provider, executor, """
            query {
              jobOffers(where: { employer: { firstName: { eq: "Empleador" } } }) {
                nodes { id }
              }
            }
            """, student);

        AssertHasErrors(employerOracle);

        JsonDocument applicationsOracle = await ExecuteJsonAsync(provider, executor, """
            query {
              jobOffers(where: { applications: { some: { id: { neq: "00000000-0000-0000-0000-000000000000" } } } }) {
                nodes { id }
              }
            }
            """, student);

        AssertHasErrors(applicationsOracle);

        JsonDocument allowedFilter = await ExecuteJsonAsync(provider, executor, """
            query {
              jobOffers(where: { company: { eq: "Empresa Partner" } }, order: [{ createdAt: DESC }]) {
                nodes { id title company }
              }
            }
            """, student);

        AssertNoErrors(allowedFilter);
        JsonElement nodes = allowedFilter.RootElement.GetProperty("data").GetProperty("jobOffers").GetProperty("nodes");
        Assert.Single(nodes.EnumerateArray());
    }

    [Fact]
    public async Task UsersProjectedQuery_ResolvesSyntheticEmailViaDataLoader_WithoutSelectingAccount()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-users-email-dl-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal admin = CreatePrincipal(seeded.AdminId, "Administrador");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              users {
                id
                email
              }
            }
            """, admin);

        AssertNoErrors(doc);
        JsonElement privateRow = doc.RootElement.GetProperty("data").GetProperty("users")
            .EnumerateArray()
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PrivateAuthorId);

        Assert.Equal("privado@itbeltran.com.ar", privateRow.GetProperty("email").GetString());
    }

    [Fact]
    public async Task ModerationReportCounters_AreMaskedToZeroForStudents_AndVisibleForModeratorAndAdmin()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-mod-reports-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        const string query = """
            query($first: Int!) {
              inquiriesPage(first: $first) {
                items {
                  id
                  reportCount
                  user {
                    id
                    totalReportsReceived
                  }
                }
              }
            }
            """;
        var vars = new Dictionary<string, object?> { ["first"] = 10 };

        JsonDocument peerDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.ViewerStudentId, "Estudiante"), vars);
        AssertNoErrors(peerDoc);
        JsonElement peerItem = peerDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId);
        Assert.Equal(0, peerItem.GetProperty("reportCount").GetInt32());
        Assert.Equal(0, peerItem.GetProperty("user").GetProperty("totalReportsReceived").GetInt32());

        JsonDocument ownerDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.PrivateAuthorId, "Estudiante"), vars);
        AssertNoErrors(ownerDoc);
        JsonElement ownerItem = ownerDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId);
        Assert.Equal(0, ownerItem.GetProperty("reportCount").GetInt32());
        Assert.Equal(0, ownerItem.GetProperty("user").GetProperty("totalReportsReceived").GetInt32());

        JsonDocument modDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.ModeratorId, "Moderador"), vars);
        AssertNoErrors(modDoc);
        JsonElement modItem = modDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId);
        Assert.Equal(1, modItem.GetProperty("reportCount").GetInt32());
        Assert.Equal(2, modItem.GetProperty("user").GetProperty("totalReportsReceived").GetInt32());

        JsonDocument adminDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.AdminId, "Administrador"), vars);
        AssertNoErrors(adminDoc);
        JsonElement adminItem = adminDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId);
        Assert.Equal(1, adminItem.GetProperty("reportCount").GetInt32());
        Assert.Equal(2, adminItem.GetProperty("user").GetProperty("totalReportsReceived").GetInt32());
    }

    [Fact]
    public async Task SubjectSchema_ExcludesAcademicResourcesNavigation_FromPublicCatalog()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-subject-schema-{Guid.NewGuid():N}");
        await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        JsonDocument schemaDoc = await ExecuteJsonAsync(provider, executor, """
            query {
              subjectType: __type(name: "Subject") { fields { name } }
            }
            """);

        string[] subjectFields = schemaDoc.RootElement
            .GetProperty("data").GetProperty("subjectType").GetProperty("fields")
            .EnumerateArray().Select(f => f.GetProperty("name").GetString()!).ToArray();

        Assert.DoesNotContain("academicResources", subjectFields);

        JsonDocument anonProbe = await ExecuteJsonAsync(provider, executor, """
            query {
              subjects {
                id
                academicResources { id }
              }
            }
            """);

        AssertHasErrors(anonProbe);
    }

    [Fact]
    public async Task UsersProjectedQuery_ResolvesSyntheticEmail_WhenAccountSelectedWithoutEmail_Obs02()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-users-partial-acct-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal admin = CreatePrincipal(seeded.AdminId, "Administrador");
        JsonDocument doc = await ExecuteJsonAsync(provider, executor, """
            query {
              users {
                id
                email
                account {
                  createdAt
                }
              }
            }
            """, admin);

        AssertNoErrors(doc);
        JsonElement privateRow = doc.RootElement.GetProperty("data").GetProperty("users")
            .EnumerateArray()
            .Single(u => u.GetProperty("id").GetGuid() == seeded.PrivateAuthorId);

        Assert.Equal("privado@itbeltran.com.ar", privateRow.GetProperty("email").GetString());
        Assert.NotEqual(JsonValueKind.Null, privateRow.GetProperty("account").GetProperty("createdAt").ValueKind);
    }

    [Fact]
    public async Task CommentReportCount_IsMaskedToZeroForStudents_AndVisibleForModeratorAndAdmin_Obs02()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-comment-reports-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        const string query = """
            query($first: Int!) {
              inquiriesPage(first: $first) {
                items {
                  id
                  user { id }
                  comments {
                    id
                    reportCount
                  }
                }
              }
            }
            """;
        var vars = new Dictionary<string, object?> { ["first"] = 10 };

        JsonDocument peerDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.ViewerStudentId, "Estudiante"), vars);
        AssertNoErrors(peerDoc);
        JsonElement peerComment = peerDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId)
            .GetProperty("comments").EnumerateArray().Single();
        Assert.Equal(0, peerComment.GetProperty("reportCount").GetInt32());

        JsonDocument modDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.ModeratorId, "Moderador"), vars);
        AssertNoErrors(modDoc);
        JsonElement modComment = modDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId)
            .GetProperty("comments").EnumerateArray().Single();
        Assert.Equal(1, modComment.GetProperty("reportCount").GetInt32());

        JsonDocument adminDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.AdminId, "Administrador"), vars);
        AssertNoErrors(adminDoc);
        JsonElement adminComment = adminDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId)
            .GetProperty("comments").EnumerateArray().Single();
        Assert.Equal(1, adminComment.GetProperty("reportCount").GetInt32());
    }

    [Fact]
    public async Task MyJobOffers_RejectsRelationalFilterOracleOnEmployerAndApplications_Obs02()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-myjobs-filter-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal employer = CreatePrincipal(seeded.EmployerId, "Empleador");

        JsonDocument employerOracle = await ExecuteJsonAsync(provider, executor, """
            query {
              myJobOffers(where: { employer: { firstName: { eq: "Empleador" } } }) {
                nodes { id }
              }
            }
            """, employer);
        AssertHasErrors(employerOracle);

        JsonDocument applicationsOracle = await ExecuteJsonAsync(provider, executor, """
            query {
              myJobOffers(where: { applications: { some: { id: { neq: "00000000-0000-0000-0000-000000000000" } } } }) {
                nodes { id }
              }
            }
            """, employer);
        AssertHasErrors(applicationsOracle);
    }

    [Fact]
    public async Task MessageReceivedSubscription_MasksPrivateSenderFields_ForPeerRecipient_Obs02()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-ws-sub-priv-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);

        ClaimsPrincipal viewer = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        IHttpContextAccessor accessor = provider.GetRequiredService<IHttpContextAccessor>();
        accessor.HttpContext = new DefaultHttpContext { User = viewer };

        IOperationRequest subRequest = OperationRequestBuilder.New()
            .SetDocument("""
                subscription {
                  messageReceived {
                    id
                    sender {
                      id
                      firstName
                      email
                      account { email }
                      phone
                      biography
                      mutedUntil
                      totalReportsReceived
                    }
                  }
                }
                """)
            .SetGlobalState(nameof(ClaimsPrincipal), viewer)
            .Build();

        IExecutionResult execResult = await executor.ExecuteAsync(subRequest);
        IResponseStream stream = Assert.IsAssignableFrom<IResponseStream>(execResult);

        using (IServiceScope scope = provider.CreateScope())
        {
            OneItbContext db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            User privateSender = await db.Users.Include(u => u.Account).SingleAsync(u => u.Id == seeded.PrivateAuthorId);
            ITopicEventSender sender = provider.GetRequiredService<ITopicEventSender>();

            // Clear HttpContext before event delivery to prove GlobalState principal drives field masking
            accessor.HttpContext = null;

            await sender.SendAsync(
                PrivateMessageTopics.ForUser(seeded.ViewerStudentId),
                new Message
                {
                    Id = Guid.NewGuid(),
                    SenderId = privateSender.Id,
                    Sender = privateSender,
                    ReceiverId = seeded.ViewerStudentId,
                    Content = "Mensaje realtime",
                    SentAt = DateTime.UtcNow
                });
        }

        var enumerator = stream.ReadResultsAsync().GetAsyncEnumerator();
        try
        {
            Assert.True(await enumerator.MoveNextAsync());
            using JsonDocument doc = JsonDocument.Parse(enumerator.Current.ToJson());
            AssertNoErrors(doc);

            JsonElement senderNode = doc.RootElement.GetProperty("data")
                .GetProperty("messageReceived").GetProperty("sender");
            Assert.Equal("Privado", senderNode.GetProperty("firstName").GetString());
            Assert.Equal(JsonValueKind.Null, senderNode.GetProperty("email").ValueKind);
            Assert.Equal(JsonValueKind.Null, senderNode.GetProperty("account").ValueKind);
            Assert.Equal(JsonValueKind.Null, senderNode.GetProperty("phone").ValueKind);
            Assert.Equal(JsonValueKind.Null, senderNode.GetProperty("biography").ValueKind);
            Assert.Equal(JsonValueKind.Null, senderNode.GetProperty("mutedUntil").ValueKind);
            Assert.Equal(0, senderNode.GetProperty("totalReportsReceived").GetInt32());
        }
        finally
        {
            await enumerator.DisposeAsync();
            await stream.DisposeAsync();
        }
    }

    private static ServiceProvider BuildProvider(string databaseName)
    {
        var services = new ServiceCollection();
        services.AddLogging();
        services.AddHttpContextAccessor();
        services.AddDbContextFactory<OneItbContext>(options => options.UseInMemoryDatabase(databaseName));
        services.AddDbContext<OneItbContext>(options => options.UseInMemoryDatabase(databaseName));
        services.AddSingleton(new PublicRegistrationPolicy("itbeltran.com.ar"));
        services.AddSingleton(new PasswordHashingOptions(10));
        services.AddSingleton<IPasswordHasher, BcryptPasswordHasher>();
        services.AddScoped<IUserCareerAssignmentService, UserCareerAssignmentService>();
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IUsersService, UsersService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<ISocialService, SocialService>();
        services.AddScoped<IJobService, JobService>();
        services.AddScoped<IMessagingService, MessagingService>();

        var builder = services
            .AddGraphQLServer()
            .RegisterDbContextFactory<OneItbContext>()
            .AddInMemorySubscriptions()
            .AddProjections()
            .AddFiltering()
            .AddSorting()
            .AddAuthorization()
            .ModifyCostOptions(o =>
            {
                o.MaxFieldCost = 200000;
                o.MaxTypeCost = 200000;
                o.EnforceCostLimits = true;
            })
            .ModifyRequestOptions(o => o.IncludeExceptionDetails = true)
            .AddQueryType<Query>()
            .AddSubscriptionType<Subscription>();
        GraphQlTypeConfiguration.ConfigureTypes(builder);

        return services.BuildServiceProvider();
    }

    private static Task<IRequestExecutor> GetExecutorAsync(ServiceProvider provider) =>
        provider.GetRequiredService<IRequestExecutorResolver>().GetRequestExecutorAsync().AsTask();

    private static ClaimsPrincipal CreatePrincipal(Guid userId, string role) =>
        new(new ClaimsIdentity(
            new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(ClaimTypes.Role, role)
            },
            "TestAuth"));

    private static async Task<JsonDocument> ExecuteJsonAsync(
        ServiceProvider provider,
        IRequestExecutor executor,
        string query,
        ClaimsPrincipal? principal = null,
        IReadOnlyDictionary<string, object?>? variables = null)
    {
        IHttpContextAccessor accessor = provider.GetRequiredService<IHttpContextAccessor>();
        accessor.HttpContext = principal is null
            ? new DefaultHttpContext()
            : new DefaultHttpContext { User = principal };

        OperationRequestBuilder request = OperationRequestBuilder.New().SetDocument(query);
        if (principal is not null)
        {
            request.SetGlobalState(nameof(ClaimsPrincipal), principal);
        }

        if (variables is not null)
        {
            request.SetVariableValues(variables);
        }

        IExecutionResult result = await executor.ExecuteAsync(request.Build());
        string json = result.ToJson();
        return JsonDocument.Parse(json);
    }

    private static void AssertNoErrors(JsonDocument doc)
    {
        if (doc.RootElement.TryGetProperty("errors", out JsonElement errors) &&
            errors.ValueKind == JsonValueKind.Array &&
            errors.GetArrayLength() > 0)
        {
            Assert.Fail($"Unexpected GraphQL errors: {errors}");
        }
    }

    private static void AssertHasErrors(JsonDocument doc)
    {
        Assert.True(
            doc.RootElement.TryGetProperty("errors", out JsonElement errors) &&
            errors.ValueKind == JsonValueKind.Array &&
            errors.GetArrayLength() > 0,
            $"Expected GraphQL errors, got: {doc.RootElement}");
    }

    private sealed record SeedContext(
        Guid PrivateAuthorId,
        Guid PublicAuthorId,
        Guid ViewerStudentId,
        Guid AdminId,
        Guid ModeratorId,
        Guid EmployerId);

    private static async Task<SeedContext> SeedGraphAsync(ServiceProvider provider)
    {
        using IServiceScope scope = provider.CreateScope();
        OneItbContext db = scope.ServiceProvider.GetRequiredService<OneItbContext>();

        var career = new Career { Id = 1, Name = "Analisis de Sistemas", Code = "ADS", IsActive = true };
        var subject = new Subject { Id = 10, Name = "Base de Datos", Code = "BD1", CareerId = 1, Year = 2, IsActive = true };
        db.Careers.Add(career);
        db.Subjects.Add(subject);

        Guid privateId = Guid.NewGuid();
        Guid publicId = Guid.NewGuid();
        Guid viewerId = Guid.NewGuid();
        Guid adminId = Guid.NewGuid();
        Guid modId = Guid.NewGuid();
        Guid employerId = Guid.NewGuid();

        void AddUser(Guid id, string first, string last, string email, string role, bool isPublic, string? phone, string? bio, DateTime? muted)
        {
            db.Accounts.Add(new Account { Id = id, Email = email, PasswordHash = ValidBcryptHash, CreatedAt = DateTime.UtcNow });
            db.Users.Add(new User
            {
                Id = id,
                FirstName = first,
                LastName = last,
                Role = role,
                IsActive = true,
                IsPublicProfile = isPublic,
                Phone = phone,
                Biography = bio,
                LinkedIn = "https://linkedin.com/in/test",
                Facebook = "https://facebook.com/test",
                Instagram = "https://instagram.com/test",
                MutedUntil = muted
            });
            db.UserCareers.Add(new UserCareer { UserId = id, CareerId = 1 });
        }

        AddUser(privateId, "Privado", "Alumno", "privado@itbeltran.com.ar", "Estudiante", false, "+54 11 9999-0000", "Bio privada sensible", DateTime.UtcNow.AddHours(2));
        AddUser(publicId, "Publico", "Alumno", "publico@itbeltran.com.ar", "Estudiante", true, "+54 11 4444-5555", "Bio publica visible", DateTime.UtcNow.AddHours(2));
        AddUser(viewerId, "Visor", "Alumno", "visor@itbeltran.com.ar", "Estudiante", false, "+54 11 1111-2222", "Bio visor", null);
        AddUser(adminId, "Admin", "Sistema", "admin@itbeltran.com.ar", "Administrador", false, null, null, null);
        AddUser(modId, "Mod", "Sistema", "mod@itbeltran.com.ar", "Moderador", false, null, null, null);
        AddUser(employerId, "Empleador", "Empresa", "rrhh@empresa.com", "Empleador", true, "+54 11 7777-8888", "Empresa partner", null);

        db.UserCvExperiences.Add(new UserCvExperience
        {
            Id = Guid.NewGuid(),
            UserId = privateId,
            Company = "Confidencial SA",
            Role = "Analista",
            StartDate = "2025",
            SortOrder = 0
        });
        db.UserCvExperiences.Add(new UserCvExperience
        {
            Id = Guid.NewGuid(),
            UserId = viewerId,
            Company = "Visor Corp",
            Role = "Dev",
            StartDate = "2025",
            SortOrder = 0
        });
        db.UserCvSkills.Add(new UserCvSkill
        {
            Id = Guid.NewGuid(),
            UserId = privateId,
            Name = "SQL Server",
            Level = "Avanzado",
            SortOrder = 0
        });

        Guid privateInquiryId = Guid.NewGuid();
        db.Inquiries.Add(new Inquiry
        {
            Id = privateInquiryId,
            Title = "Consulta privada",
            Content = "Texto consulta privada",
            UserId = privateId,
            SubjectId = 10,
            PublishDate = DateTime.UtcNow,
            IsActive = true
        });
        db.CommunityReports.Add(new CommunityReport
        {
            Id = Guid.NewGuid(),
            InquiryId = privateInquiryId,
            ReporterId = viewerId,
            Reason = "Contenido inapropiado",
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        });
        Guid privateCommentId = Guid.NewGuid();
        db.Comments.Add(new Comment
        {
            Id = privateCommentId,
            InquiryId = privateInquiryId,
            UserId = privateId,
            Content = "Comentario con reporte",
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });
        db.CommunityReports.Add(new CommunityReport
        {
            Id = Guid.NewGuid(),
            InquiryId = privateInquiryId,
            CommentId = privateCommentId,
            ReporterId = viewerId,
            Reason = "Comentario inapropiado",
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        });
        db.Inquiries.Add(new Inquiry
        {
            Id = Guid.NewGuid(),
            Title = "Consulta publica",
            Content = "Texto consulta publica",
            UserId = publicId,
            SubjectId = 10,
            PublishDate = DateTime.UtcNow.AddMinutes(-1),
            IsActive = true
        });

        db.JobOffers.Add(new JobOffer
        {
            Id = Guid.NewGuid(),
            Title = "Desarrollador .NET Jr",
            Company = "Empresa Partner",
            Description = "Puesto junior",
            Location = "CABA",
            EmployerId = employerId,
            CreatedAt = DateTime.UtcNow,
            IsActive = true
        });

        db.Messages.Add(new Message
        {
            Id = Guid.NewGuid(),
            SenderId = privateId,
            ReceiverId = viewerId,
            Content = "Hola consulta TP",
            SentAt = DateTime.UtcNow,
            IsRead = false
        });
        db.Messages.Add(new Message
        {
            Id = Guid.NewGuid(),
            SenderId = viewerId,
            ReceiverId = privateId,
            Content = "Recibido gracias",
            SentAt = DateTime.UtcNow.AddSeconds(5),
            IsRead = false
        });

        await db.SaveChangesAsync();
        return new SeedContext(privateId, publicId, viewerId, adminId, modId, employerId);
    }
}
