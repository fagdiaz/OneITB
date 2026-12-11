using System.Security.Claims;
using System.Text.Json;
using GraphQL.GraphQL;
using HotChocolate;
using HotChocolate.Execution;
using OneITB.GraphQL.Mutations;
using HotChocolate.Subscriptions;
using OneITB.GraphQL.Subscriptions;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using OneItb.Data;
using OneItb.Entities.Models;
using OneItb.GraphQL.Infrastructure;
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
        Assert.Equal(JsonValueKind.Null, publicAuthor.GetProperty("phone").ValueKind);
        Assert.Equal("Bio publica visible", publicAuthor.GetProperty("biography").GetString());
    }

    [Fact]
    public async Task PhonePrivacy_UsesIndependentDefaultAndAuthenticatedOwnerToggle_OnBothTypes()
    {
        Assert.False(new User().IsPhonePublic);
        await using ServiceProvider provider = BuildProvider($"oneitb-phone-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);
        var variables = new Dictionary<string, object?> { ["id"] = seeded.PublicAuthorId };
        const string query = """
            query($id: UUID!) {
              publicProfile(userId: $id) { phone isPhonePublic isPublicProfile }
              inquiriesPage(first: 10) { items { user { id phone isPhonePublic } } }
            }
            """;
        const string enablePhone = "mutation { togglePhonePrivacy(isPhonePublic: true) { id phone isPhonePublic } }";
        var owner = CreatePrincipal(seeded.PublicAuthorId, "Estudiante");
        var peer = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");

        async Task AssertVisibility(ClaimsPrincipal viewer, string? phone, bool? setting, bool isPublic)
        {
            using JsonDocument doc = await ExecuteJsonAsync(provider, executor, query, viewer, variables);
            AssertNoErrors(doc);
            JsonElement data = doc.RootElement.GetProperty("data");
            JsonElement profile = data.GetProperty("publicProfile");
            Assert.Equal(isPublic, profile.GetProperty("isPublicProfile").GetBoolean());
            JsonElement user = data.GetProperty("inquiriesPage").GetProperty("items").EnumerateArray()
                .Select(item => item.GetProperty("user"))
                .Single(item => item.GetProperty("id").GetGuid() == seeded.PublicAuthorId);
            foreach (JsonElement result in new[] { profile, user })
            {
                Assert.Equal(phone, result.GetProperty("phone").GetString());
                JsonElement flag = result.GetProperty("isPhonePublic");
                Assert.Equal(setting, flag.ValueKind == JsonValueKind.Null ? (bool?)null : flag.GetBoolean());
            }
        }

        const string number = "+54 11 4444-5555";
        using JsonDocument denied = await ExecuteJsonAsync(provider, executor, enablePhone);
        AssertHasErrors(denied);
        await AssertVisibility(peer, null, null, true);
        await AssertVisibility(owner, number, false, true);
        await AssertVisibility(CreatePrincipal(seeded.AdminId, "Administrador"), number, false, true);
        await AssertVisibility(CreatePrincipal(seeded.ModeratorId, "Moderador"), number, false, true);

        using JsonDocument updated = await ExecuteJsonAsync(provider, executor, enablePhone, owner);
        AssertNoErrors(updated);
        JsonElement updatedUser = updated.RootElement.GetProperty("data").GetProperty("togglePhonePrivacy");
        Assert.Equal(seeded.PublicAuthorId, updatedUser.GetProperty("id").GetGuid());
        Assert.True(updatedUser.GetProperty("isPhonePublic").GetBoolean());
        await AssertVisibility(peer, number, null, true);

        using JsonDocument privateProfile = await ExecuteJsonAsync(provider, executor,
            "mutation { toggleProfilePrivacy(isPublic: false) { success } }", owner);
        AssertNoErrors(privateProfile);
        await AssertVisibility(peer, null, null, false);
        await AssertVisibility(owner, number, true, false);

        await using (AsyncServiceScope scope = provider.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            var moderator = await db.Users.SingleAsync(user => user.Id == seeded.ModeratorId);
            moderator.Role = "Estudiante";
            await db.SaveChangesAsync();
        }
        await AssertVisibility(CreatePrincipal(seeded.ModeratorId, "Moderador"), null, null, false);
    }

    [Fact]
    public async Task ProfileParticipationMetrics_MatchFeedAndRespectProfilePrivacy()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-badges-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        await using (AsyncServiceScope scope = provider.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            Guid inquiryId = await db.Inquiries.Where(inquiry => inquiry.UserId == seeded.PublicAuthorId)
                .Select(inquiry => inquiry.Id).SingleAsync();
            db.Reactions.Add(new Reaction { InquiryId = inquiryId, UserId = seeded.ViewerStudentId });
            await db.SaveChangesAsync();
        }

        IRequestExecutor executor = await GetExecutorAsync(provider);
        var variables = new Dictionary<string, object?> { ["id"] = seeded.PublicAuthorId };
        const string profileQuery = """
            query($id: UUID!) {
              publicProfile(userId: $id) { participationMetrics { totalPosts totalComments totalLikesReceived } }
            }
            """;
        var owner = CreatePrincipal(seeded.PublicAuthorId, "Estudiante");
        var peer = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");

        using JsonDocument publicProfile = await ExecuteJsonAsync(provider, executor, profileQuery, peer, variables);
        AssertNoErrors(publicProfile);
        JsonElement metrics = publicProfile.RootElement.GetProperty("data").GetProperty("publicProfile")
            .GetProperty("participationMetrics");
        using JsonDocument feed = await ExecuteJsonAsync(provider, executor, """
            query { inquiriesPage(first: 10) { items { user { id totalPosts totalComments totalLikesReceived } } } }
            """, peer);
        AssertNoErrors(feed);
        JsonElement author = feed.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Select(item => item.GetProperty("user"))
            .Single(user => user.GetProperty("id").GetGuid() == seeded.PublicAuthorId);
        foreach (string field in new[] { "totalPosts", "totalComments", "totalLikesReceived" })
        {
            Assert.Equal(author.GetProperty(field).GetInt32(), metrics.GetProperty(field).GetInt32());
        }
        Assert.Equal(1, metrics.GetProperty("totalLikesReceived").GetInt32());

        using JsonDocument reactorProfile = await ExecuteJsonAsync(
            provider, executor, profileQuery, peer, new Dictionary<string, object?> { ["id"] = seeded.ViewerStudentId });
        AssertNoErrors(reactorProfile);
        Assert.Equal(0, reactorProfile.RootElement.GetProperty("data").GetProperty("publicProfile")
            .GetProperty("participationMetrics").GetProperty("totalLikesReceived").GetInt32());

        using JsonDocument anonymous = await ExecuteJsonAsync(provider, executor, profileQuery, variables: variables);
        AssertNoErrors(anonymous);
        Assert.Equal(JsonValueKind.Null, anonymous.RootElement.GetProperty("data").GetProperty("publicProfile")
            .GetProperty("participationMetrics").ValueKind);

        using JsonDocument update = await ExecuteJsonAsync(provider, executor,
            "mutation { toggleProfilePrivacy(isPublic: false) { success } }", owner);
        AssertNoErrors(update);
        using JsonDocument privateProfile = await ExecuteJsonAsync(provider, executor, profileQuery, peer, variables);
        AssertNoErrors(privateProfile);
        Assert.Equal(JsonValueKind.Null, privateProfile.RootElement.GetProperty("data").GetProperty("publicProfile")
            .GetProperty("participationMetrics").ValueKind);
        using JsonDocument ownProfile = await ExecuteJsonAsync(provider, executor, profileQuery, owner, variables);
        AssertNoErrors(ownProfile);
        Assert.Equal(JsonValueKind.Object, ownProfile.RootElement.GetProperty("data").GetProperty("publicProfile")
            .GetProperty("participationMetrics").ValueKind);
    }

    [Fact]
    public async Task ProfileAndChatSearch_ApplyCareerScopeBeforeLimit_AndMaskPrivateDirectoryData()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-directory-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        Guid peerId = Guid.NewGuid();
        Guid exactId = Guid.NewGuid();
        Guid publicPeerId = Guid.NewGuid();
        using (IServiceScope scope = provider.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            db.Careers.Add(new Career { Id = 2, Name = "Inactiva", Code = "INA", IsActive = false });
            db.UserCareers.Add(new UserCareer { UserId = seeded.ViewerStudentId, CareerId = 2 });

            void AddStudent(Guid id, string firstName, string lastName, string email, bool isPublic, bool isActive = true)
            {
                db.Accounts.Add(new Account { Id = id, Email = email, PasswordHash = ValidBcryptHash });
                db.Users.Add(new User
                {
                    Id = id, FirstName = firstName, LastName = lastName, Role = "Estudiante",
                    IsPublicProfile = isPublic, IsActive = isActive
                });
            }

            AddStudent(peerId, "Zara Juan", "Pérez", "priv-prefix@itbeltran.com.ar", false);
            db.UserCareers.Add(new UserCareer { UserId = peerId, CareerId = 1 });
            AddStudent(exactId, "Juan", "Pérez", "juan-test@itbeltran.com.ar", true);
            db.UserCareers.Add(new UserCareer { UserId = exactId, CareerId = 1 });
            AddStudent(publicPeerId, "Ariel", "Pérez", "ariel-test@itbeltran.com.ar", true);
            db.UserCareers.Add(new UserCareer { UserId = publicPeerId, CareerId = 1 });
            Guid inactiveId = Guid.NewGuid();
            AddStudent(inactiveId, "Juan", "Pérez", "inactive-test@itbeltran.com.ar", true, false);
            db.UserCareers.Add(new UserCareer { UserId = inactiveId, CareerId = 1 });
            db.Messages.Add(new Message { SenderId = inactiveId, ReceiverId = seeded.ViewerStudentId, Content = "Oculto" });
            for (int index = 0; index < 52; index++)
            {
                Guid otherId = Guid.NewGuid();
                AddStudent(otherId, "Abel", "Pérez", $"abel-{index}@itbeltran.com.ar", true);
                db.UserCareers.Add(new UserCareer { UserId = otherId, CareerId = 2 });
                db.Messages.Add(new Message { SenderId = otherId, ReceiverId = seeded.ViewerStudentId, Content = "Hola" });
            }
            await db.SaveChangesAsync();
        }

        IRequestExecutor executor = await GetExecutorAsync(provider);
        var viewer = CreatePrincipal(seeded.ViewerStudentId, "Estudiante");
        const string query = """
            query($term: String!) {
              searchPublicProfiles(searchTerm: $term, first: 2) { id careers canViewSensitiveProfile }
              searchChatContacts(searchTerm: $term, first: 2) { userId firstName lastName unreadCount }
            }
            """;

        foreach (var (term, expected) in new[]
        {
            ("jUaN   pÉrEz", new[] { exactId, peerId }),
            ("ju pé", new[] { exactId, peerId }),
            ("pérez", new[] { publicPeerId, exactId }), // A private career cannot boost the target's rank.
            ("juan-test", new[] { exactId }),
            ("priv-prefix", Array.Empty<Guid>())
        })
        {
            using JsonDocument doc = await ExecuteJsonAsync(provider, executor, query, viewer,
                new Dictionary<string, object?> { ["term"] = term });
            AssertNoErrors(doc);
            JsonElement data = doc.RootElement.GetProperty("data");
            JsonElement[] profiles = data.GetProperty("searchPublicProfiles").EnumerateArray().ToArray();
            JsonElement[] contacts = data.GetProperty("searchChatContacts").EnumerateArray().ToArray();
            Assert.Equal(expected, profiles.Select(profile => profile.GetProperty("id").GetGuid()));
            Assert.Equal(expected, contacts.Select(contact => contact.GetProperty("userId").GetGuid()));
            foreach (var profile in profiles.Where(profile => profile.GetProperty("id").GetGuid() == peerId))
            {
                Assert.False(profile.GetProperty("canViewSensitiveProfile").GetBoolean());
                Assert.Empty(profile.GetProperty("careers").EnumerateArray());
            }
        }

        using JsonDocument countDoc = await ExecuteJsonAsync(provider, executor, "{ unreadMessagesCount }", viewer);
        AssertNoErrors(countDoc);
        Assert.Equal(53, countDoc.RootElement.GetProperty("data").GetProperty("unreadMessagesCount").GetInt32());

        using JsonDocument denied = await ExecuteJsonAsync(provider, executor,
            """{ searchPublicProfiles(searchTerm: "Pérez", first: 1) { id } searchChatContacts(searchTerm: "Pérez", first: 1) { userId } unreadMessagesCount }""");
        AssertHasErrors(denied);
        Assert.Equal(3, denied.RootElement.GetProperty("errors").GetArrayLength());
    }

    [Fact]
    public async Task AcademicDirectoryAndSends_RequireAnActiveSharedCareer_ExceptExistingStaffThreads()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-academic-directory-{Guid.NewGuid():N}");
        SeedContext seed = await SeedGraphAsync(provider);
        using IServiceScope scope = provider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
        var executor = await GetExecutorAsync(provider);
        db.Careers.AddRange(
            new Career { Id = 2, Name = "Ciencia de Datos", Code = "CD", IsActive = true },
            new Career { Id = 3, Name = "Redes", Code = "RED", IsActive = true });
        db.UserCareers.Add(new UserCareer { UserId = seed.ViewerStudentId, CareerId = 2 });
        Guid professor = AddDirectoryUser(db, "Beatriz Alcance", "Profesor", 2);
        Guid graduate = AddDirectoryUser(db, "Celia Alcance", "Egresado", 2);
        Guid unrelatedStudent = AddDirectoryUser(db, "Dario Alcance", "Estudiante", 3);
        Guid unrelatedProfessor = AddDirectoryUser(db, "Elena Alcance", "Profesor", 3);
        db.Messages.AddRange(
            new Message { SenderId = unrelatedStudent, ReceiverId = seed.ViewerStudentId, Content = "Hilo anterior" },
            new Message { SenderId = seed.ModeratorId, ReceiverId = seed.ViewerStudentId, Content = "Soporte" });
        await db.SaveChangesAsync();

        await AssertDirectoryMatchesAsync(provider, executor, seed.ViewerStudentId, "Estudiante", "Alcance", professor, graduate);
        await AssertDirectoryMatchesAsync(provider, executor, seed.PrivateAuthorId, "Estudiante", "Alcance");
        await AssertDirectoryMatchesAsync(provider, executor, seed.ViewerStudentId, "Estudiante", "Publico", seed.PublicAuthorId);
        await AssertDirectoryMatchesAsync(provider, executor, seed.ViewerStudentId, "Estudiante", "Sistema", seed.ModeratorId);
        await AssertDirectoryMatchesAsync(provider, executor, professor, "Profesor", "Visor", seed.ViewerStudentId);
        await AssertDirectoryMatchesAsync(provider, executor, professor, "Profesor", "Dario");
        await AssertDirectoryMatchesAsync(provider, executor, graduate, "Egresado", "Beatriz", professor);
        await AssertDirectoryMatchesAsync(provider, executor, seed.AdminId, "Administrador", "Alcance",
            professor, graduate, unrelatedStudent, unrelatedProfessor);
        await AssertDirectoryMatchesAsync(provider, executor, seed.ModeratorId, "Moderador", "Alcance",
            professor, graduate, unrelatedStudent, unrelatedProfessor);

        var student = CreatePrincipal(seed.ViewerStudentId, "Estudiante");
        foreach (Guid peer in new[] { seed.PublicAuthorId, professor, graduate, seed.ModeratorId })
        {
            using var sent = await ExecutePrivateSendAsync(provider, executor, student, peer, "Hola");
            AssertNoErrors(sent);
        }

        foreach (Guid peer in new[] { unrelatedStudent, unrelatedProfessor, seed.AdminId })
        {
            using var denied = await ExecutePrivateSendAsync(provider, executor, student, peer, "Bloqueado");
            AssertSingleGraphQlError(denied, "Solo podés iniciar chat con personas de tus carreras activas.");
        }

        using var adminSend = await ExecutePrivateSendAsync(provider, executor,
            CreatePrincipal(seed.AdminId, "Administrador"), unrelatedStudent, "Hola");
        AssertNoErrors(adminSend);
        using var moderatorSend = await ExecutePrivateSendAsync(provider, executor,
            CreatePrincipal(seed.ModeratorId, "Moderador"), unrelatedProfessor, "Hola");
        AssertNoErrors(moderatorSend);
    }

    [Fact]
    public async Task EmployerDirectoryAndSends_RequireAnApplicationToAnOwnedOfferOrAnExistingThread()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-employer-directory-{Guid.NewGuid():N}");
        SeedContext seed = await SeedGraphAsync(provider);
        using IServiceScope scope = provider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
        var messaging = scope.ServiceProvider.GetRequiredService<IMessagingService>();
        var executor = await GetExecutorAsync(provider);
        Guid applicant = AddDirectoryUser(db, "Ana Candidatura", "Egresado", 1);
        Guid otherApplicant = AddDirectoryUser(db, "Bruno Candidatura", "Estudiante", 1);
        Guid existingPeer = AddDirectoryUser(db, "Ciro Candidatura", "Estudiante", 1);
        Guid otherEmployer = AddDirectoryUser(db, "Otra Empresa", "Empleador");
        Guid otherOffer = Guid.NewGuid();
        Guid ownOffer = await db.JobOffers.Where(offer => offer.EmployerId == seed.EmployerId)
            .Select(offer => offer.Id).SingleAsync();
        db.JobOffers.Add(new JobOffer { Id = otherOffer, EmployerId = otherEmployer });
        db.JobApplications.AddRange(
            new JobApplication { Id = Guid.NewGuid(), JobOfferId = ownOffer, ApplicantId = applicant },
            new JobApplication { Id = Guid.NewGuid(), JobOfferId = otherOffer, ApplicantId = otherApplicant });
        db.Messages.Add(new Message { SenderId = existingPeer, ReceiverId = seed.EmployerId, Content = "Hilo anterior" });
        await db.SaveChangesAsync();

        await AssertDirectoryMatchesAsync(provider, executor, seed.EmployerId, "Empleador", "Candidatura", applicant, existingPeer);
        Assert.Equal(new[] { applicant, existingPeer }, (await messaging.GetContacts(seed.EmployerId).ToListAsync())
            .Select(contact => contact.UserId));

        var employer = CreatePrincipal(seed.EmployerId, "Empleador");
        foreach (Guid peer in new[] { applicant, existingPeer })
        {
            using var sent = await ExecutePrivateSendAsync(provider, executor, employer, peer, "Hola");
            AssertNoErrors(sent);
        }

        foreach (Guid peer in new[] { otherApplicant, seed.PublicAuthorId })
        {
            using var denied = await ExecutePrivateSendAsync(provider, executor, employer, peer, "Bloqueado");
            AssertSingleGraphQlError(denied, "Solo podés iniciar chat con postulantes de tus ofertas laborales.");
        }

        var legacyDenied = await Assert.ThrowsAsync<ArgumentException>(() =>
            messaging.SendMessageAsync(seed.EmployerId, otherApplicant, "Bloqueado"));
        Assert.Equal("Solo podés iniciar chat con postulantes de tus ofertas laborales.", legacyDenied.Message);
        Assert.False(await db.Messages.AnyAsync(message => message.Content == "Bloqueado"));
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
        Guid reportedCommentId;
        using (IServiceScope scope = provider.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            Comment comment = await db.Comments.SingleAsync(item => item.Content == "Comentario con reporte");
            comment.UserId = seeded.PublicAuthorId;
            comment.IsActive = false;
            reportedCommentId = (await db.CommunityReports.SingleAsync(report => report.CommentId == comment.Id)).Id;
            await db.SaveChangesAsync();
        }

        const string query = """
            query($first: Int!) {
              inquiriesPage(first: $first) {
                items {
                  id
                  reportCount
                  user {
                    id
                    totalReportsReceived
                    receivedReportsCount
                    receivedReportIds { id targetType status }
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
        Assert.Equal(0, peerItem.GetProperty("user").GetProperty("receivedReportsCount").GetInt32());
        Assert.Empty(peerItem.GetProperty("user").GetProperty("receivedReportIds").EnumerateArray());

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
        Assert.Equal(1, modItem.GetProperty("user").GetProperty("totalReportsReceived").GetInt32());
        JsonElement commentAuthor = modDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Select(item => item.GetProperty("user"))
            .Single(user => user.GetProperty("id").GetGuid() == seeded.PublicAuthorId);
        Assert.Equal(1, commentAuthor.GetProperty("receivedReportsCount").GetInt32());
        JsonElement commentReport = Assert.Single(commentAuthor.GetProperty("receivedReportIds").EnumerateArray());
        Assert.Equal(reportedCommentId, commentReport.GetProperty("id").GetGuid());
        Assert.Equal("Comment", commentReport.GetProperty("targetType").GetString());
        Assert.Equal("Pending", commentReport.GetProperty("status").GetString());

        JsonDocument adminDoc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(seeded.AdminId, "Administrador"), vars);
        AssertNoErrors(adminDoc);
        JsonElement adminItem = adminDoc.RootElement.GetProperty("data").GetProperty("inquiriesPage").GetProperty("items")
            .EnumerateArray().Single(i => i.GetProperty("user").GetProperty("id").GetGuid() == seeded.PrivateAuthorId);
        Assert.Equal(1, adminItem.GetProperty("reportCount").GetInt32());
        Assert.Equal(1, adminItem.GetProperty("user").GetProperty("totalReportsReceived").GetInt32());
    }

    [Fact]
    public async Task CareerAudit_UsesCatalogCodeOnCreationAndPersistedIdOnUpdates()
    {
        var options = new DbContextOptionsBuilder<OneItbContext>()
            .UseInMemoryDatabase($"oneitb-career-audit-{Guid.NewGuid():N}")
            .AddInterceptors(new AuditSaveChangesInterceptor(new HttpContextAccessor()))
            .Options;
        await using var db = new OneItbContext(options);
        var catalog = new CareerCatalogService(db);
        Career career = await catalog.SaveAsync(null, "Programación", "prg", default);
        await catalog.SetStatusAsync(career.Id, false, default);

        var entries = await db.AuditLogs.Where(log => log.EntityName == nameof(Career)).ToArrayAsync();
        Assert.Equal("Code:PRG", Assert.Single(entries, log => log.Action == "Added").EntityId);
        Assert.Equal($"Id:{career.Id}", Assert.Single(entries, log => log.Action == "Modified").EntityId);
    }

    [Fact]
    public async Task AdminCareers_SupportsCatalogChangesAndPreservesActiveAssociations()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-admin-careers-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);
        ClaimsPrincipal admin = CreatePrincipal(seeded.AdminId, "Administrador");
        ClaimsPrincipal moderator = CreatePrincipal(seeded.ModeratorId, "Moderador");

        const string catalog = "query { adminCareers { id name code isActive } }";
        const string save = """
            mutation($id: Int, $name: String!, $code: String!) {
              saveCareer(id: $id, name: $name, code: $code) { id name code isActive }
            }
            """;
        const string status = """
            mutation($id: Int!, $active: Boolean!) {
              setCareerStatus(id: $id, isActive: $active) { id isActive }
            }
            """;
        var create = new Dictionary<string, object?> { ["name"] = "  Programación  ", ["code"] = " prg " };

        using JsonDocument deniedCatalog = await ExecuteJsonAsync(provider, executor, catalog, moderator);
        AssertHasErrors(deniedCatalog);
        using JsonDocument deniedSave = await ExecuteJsonAsync(provider, executor, save, moderator, create);
        AssertHasErrors(deniedSave);
        using JsonDocument deniedStatus = await ExecuteJsonAsync(provider, executor, status, moderator,
            new Dictionary<string, object?> { ["id"] = 1, ["active"] = false });
        AssertHasErrors(deniedStatus);

        using JsonDocument created = await ExecuteJsonAsync(provider, executor, save, admin, create);
        AssertNoErrors(created);
        JsonElement career = created.RootElement.GetProperty("data").GetProperty("saveCareer");
        Assert.Equal("Programación", career.GetProperty("name").GetString());
        Assert.Equal("PRG", career.GetProperty("code").GetString());
        int careerId = career.GetProperty("id").GetInt32();

        using JsonDocument duplicate = await ExecuteJsonAsync(provider, executor, save, admin,
            new Dictionary<string, object?> { ["name"] = "Otra carrera", ["code"] = "prg" });
        AssertHasErrors(duplicate);
        using JsonDocument edited = await ExecuteJsonAsync(provider, executor, save, admin,
            new Dictionary<string, object?> { ["id"] = careerId, ["name"] = "Programación Web", ["code"] = "PRG" });
        AssertNoErrors(edited);
        Assert.Equal("Programación Web", edited.RootElement.GetProperty("data").GetProperty("saveCareer")
            .GetProperty("name").GetString());

        var deactivate = new Dictionary<string, object?> { ["id"] = careerId, ["active"] = false };
        using JsonDocument activeSubject = await ExecuteJsonAsync(provider, executor, status, admin,
            new Dictionary<string, object?> { ["id"] = 1, ["active"] = false });
        AssertHasErrors(activeSubject);

        using (IServiceScope scope = provider.CreateScope())
        {
            OneItbContext db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            db.UserCareers.Add(new UserCareer { UserId = seeded.ViewerStudentId, CareerId = careerId });
            await db.SaveChangesAsync();
        }

        using JsonDocument activeEnrollment = await ExecuteJsonAsync(provider, executor, status, admin, deactivate);
        AssertHasErrors(activeEnrollment);

        using (IServiceScope scope = provider.CreateScope())
        {
            OneItbContext db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            User viewer = await db.Users.SingleAsync(user => user.Id == seeded.ViewerStudentId);
            viewer.IsActive = false;
            await db.SaveChangesAsync();
        }

        using JsonDocument deactivated = await ExecuteJsonAsync(provider, executor, status, admin, deactivate);
        AssertNoErrors(deactivated);
        Assert.False(deactivated.RootElement.GetProperty("data").GetProperty("setCareerStatus")
            .GetProperty("isActive").GetBoolean());

        using JsonDocument reactivateUser = await ExecuteJsonAsync(provider, executor,
            "mutation($id: UUID!) { updateUserStatus(userId: $id, isActive: true) { success } }", admin,
            new Dictionary<string, object?> { ["id"] = seeded.ViewerStudentId });
        AssertHasErrors(reactivateUser);

        using JsonDocument adminCatalog = await ExecuteJsonAsync(provider, executor, catalog, admin);
        AssertNoErrors(adminCatalog);
        Assert.Contains(adminCatalog.RootElement.GetProperty("data").GetProperty("adminCareers").EnumerateArray(),
            item => item.GetProperty("id").GetInt32() == careerId && !item.GetProperty("isActive").GetBoolean());
        using JsonDocument publicCatalog = await ExecuteJsonAsync(provider, executor, "query { careers { id } }");
        AssertNoErrors(publicCatalog);
        Assert.DoesNotContain(publicCatalog.RootElement.GetProperty("data").GetProperty("careers").EnumerateArray(),
            item => item.GetProperty("id").GetInt32() == careerId);

        deactivate["active"] = true;
        using JsonDocument reactivated = await ExecuteJsonAsync(provider, executor, status, admin, deactivate);
        AssertNoErrors(reactivated);
        using IServiceScope finalScope = provider.CreateScope();
        OneItbContext finalDb = finalScope.ServiceProvider.GetRequiredService<OneItbContext>();
        Assert.True(await finalDb.UserCareers.AnyAsync(link =>
            link.CareerId == careerId && link.UserId == seeded.ViewerStudentId));
    }

    [Fact]
    public async Task AdminSubjects_PreservesInactiveRowsForReactivationAndRequiresAdministrator()
    {
        await using ServiceProvider provider = BuildProvider($"oneitb-admin-subjects-{Guid.NewGuid():N}");
        SeedContext seeded = await SeedGraphAsync(provider);
        IRequestExecutor executor = await GetExecutorAsync(provider);
        ClaimsPrincipal admin = CreatePrincipal(seeded.AdminId, "Administrador");

        const string catalog = "query { adminSubjects { id isActive career { id } } }";
        const string toggle = "mutation { toggleSubjectStatus(id: 10) { id isActive } }";
        using JsonDocument inactive = await ExecuteJsonAsync(provider, executor, toggle, admin);
        AssertNoErrors(inactive);
        Assert.False(inactive.RootElement.GetProperty("data").GetProperty("toggleSubjectStatus")
            .GetProperty("isActive").GetBoolean());

        using JsonDocument adminResult = await ExecuteJsonAsync(provider, executor, catalog, admin);
        AssertNoErrors(adminResult);
        JsonElement inactiveRow = Assert.Single(adminResult.RootElement.GetProperty("data")
            .GetProperty("adminSubjects").EnumerateArray());
        Assert.Equal(10, inactiveRow.GetProperty("id").GetInt32());
        Assert.False(inactiveRow.GetProperty("isActive").GetBoolean());
        Assert.Equal(1, inactiveRow.GetProperty("career").GetProperty("id").GetInt32());

        using JsonDocument publicResult = await ExecuteJsonAsync(provider, executor, "query { subjects { id } }");
        AssertNoErrors(publicResult);
        Assert.Empty(publicResult.RootElement.GetProperty("data").GetProperty("subjects").EnumerateArray());

        using JsonDocument moderatorResult = await ExecuteJsonAsync(provider, executor, catalog,
            CreatePrincipal(seeded.ModeratorId, "Moderador"));
        AssertHasErrors(moderatorResult);
        using JsonDocument anonymousResult = await ExecuteJsonAsync(provider, executor, catalog);
        AssertHasErrors(anonymousResult);

        using IServiceScope careerScope = provider.CreateScope();
        var db = careerScope.ServiceProvider.GetRequiredService<OneItbContext>();
        Career parentCareer = await db.Careers.SingleAsync(item => item.Id == 1);
        parentCareer.IsActive = false;
        await db.SaveChangesAsync();
        using JsonDocument deniedReactivation = await ExecuteJsonAsync(provider, executor, toggle, admin);
        AssertHasErrors(deniedReactivation);
        Assert.False((await db.Subjects.AsNoTracking().SingleAsync(item => item.Id == 10)).IsActive);

        parentCareer.IsActive = true;
        await db.SaveChangesAsync();
        using JsonDocument reactivated = await ExecuteJsonAsync(provider, executor, toggle, admin);
        AssertNoErrors(reactivated);
        Assert.True(reactivated.RootElement.GetProperty("data").GetProperty("toggleSubjectStatus")
            .GetProperty("isActive").GetBoolean());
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

    [Fact]
    public async Task ChatQueries_ReturnNewestPageAndPreviewWithRecipientUnreadCount()
    {
        await using var provider = BuildProvider($"oneitb-chat-page-{Guid.NewGuid():N}");
        var seed = await SeedGraphAsync(provider);
        Guid sender = seed.PrivateAuthorId;
        Guid recipient = seed.ViewerStudentId;
        var sentAt = DateTime.UtcNow.AddDays(-1);
        Guid recentId;

        using (var scope = provider.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<OneItbContext>();
            db.Messages.RemoveRange(db.Messages);
            db.Messages.AddRange(Enumerable.Range(0, 55).Select(index => new Message
            {
                Id = Guid.NewGuid(), SenderId = recipient, ReceiverId = sender,
                Content = $"History {index}", SentAt = sentAt.AddMinutes(index), IsRead = true
            }));
            db.Messages.Add(new Message
            {
                Id = Guid.NewGuid(), SenderId = seed.PublicAuthorId, ReceiverId = recipient,
                Content = "Another thread", SentAt = sentAt, IsRead = true
            });
            await db.SaveChangesAsync();
            var messaging = scope.ServiceProvider.GetRequiredService<IMessagingService>();
            var sent = await messaging.SendPrivateMessageAsync(sender, recipient, Guid.NewGuid(),
                "Newest", Array.Empty<Guid>());
            Assert.False(sent.IsRead);
            recentId = sent.Id;
            Assert.Equal(recentId, (await messaging.GetConversation(recipient, sender).FirstAsync()).Id);
        }

        var executor = await GetExecutorAsync(provider);
        var viewer = CreatePrincipal(recipient, "Estudiante");
        const string chatQuery = """
            query Chat($peer: UUID!, $after: String) {
              conversation(otherUserId: $peer, first: 50, after: $after) {
                nodes { id content sentAt isRead }
                pageInfo { hasNextPage endCursor }
              }
              activeConversations(first: 1) { nodes { contact { id } lastMessage lastMessageAt unreadCount } }
              messagingContacts(first: 50) { nodes { userId lastMessageContent unreadCount } }
              unreadMessagesCount
            }
            """;
        var variables = new Dictionary<string, object?> { ["peer"] = sender };
        using var firstPage = await ExecuteJsonAsync(provider, executor, chatQuery, viewer, variables);
        AssertNoErrors(firstPage);
        var data = firstPage.RootElement.GetProperty("data");
        var conversation = data.GetProperty("conversation");
        var nodes = conversation.GetProperty("nodes");
        Assert.Equal(50, nodes.GetArrayLength());
        Assert.True(recentId == nodes[0].GetProperty("id").GetGuid(), nodes[0].ToString());
        Assert.False(nodes[0].GetProperty("isRead").GetBoolean());
        Assert.Equal("History 6", nodes[49].GetProperty("content").GetString());
        Assert.True(conversation.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());
        var active = Assert.Single(data.GetProperty("activeConversations").GetProperty("nodes").EnumerateArray());
        Assert.Equal(sender, active.GetProperty("contact").GetProperty("id").GetGuid());
        Assert.Equal("Newest", active.GetProperty("lastMessage").GetString());
        Assert.Equal(1, active.GetProperty("unreadCount").GetInt32());
        var contact = Assert.Single(data.GetProperty("messagingContacts").GetProperty("nodes").EnumerateArray(),
            node => node.GetProperty("userId").GetGuid() == sender);
        Assert.Equal("Newest", contact.GetProperty("lastMessageContent").GetString());
        Assert.Equal(1, contact.GetProperty("unreadCount").GetInt32());
        Assert.Equal(1, data.GetProperty("unreadMessagesCount").GetInt32());

        variables["after"] = conversation.GetProperty("pageInfo").GetProperty("endCursor").GetString();
        using var olderPage = await ExecuteJsonAsync(provider, executor, chatQuery, viewer, variables);
        AssertNoErrors(olderPage);
        var older = olderPage.RootElement.GetProperty("data").GetProperty("conversation");
        Assert.Equal(Enumerable.Range(0, 6).Reverse().Select(index => $"History {index}"),
            older.GetProperty("nodes").EnumerateArray().Select(node => node.GetProperty("content").GetString()));
        Assert.False(older.GetProperty("pageInfo").GetProperty("hasNextPage").GetBoolean());

        variables.Remove("after");
        using var unrelatedActor = await ExecuteJsonAsync(provider, executor, chatQuery,
            CreatePrincipal(seed.PublicAuthorId, "Estudiante"), variables);
        AssertNoErrors(unrelatedActor);
        var unrelatedData = unrelatedActor.RootElement.GetProperty("data");
        Assert.Empty(unrelatedData.GetProperty("conversation").GetProperty("nodes").EnumerateArray());
        Assert.Equal(0, unrelatedData.GetProperty("unreadMessagesCount").GetInt32());

        using var anonymous = await ExecuteJsonAsync(provider, executor, chatQuery, variables: variables);
        AssertHasErrors(anonymous);
    }

    private static Guid AddDirectoryUser(OneItbContext db, string name, string role, int? careerId = null)
    {
        Guid id = Guid.NewGuid();
        string[] parts = name.Split(' ', 2);
        db.Users.Add(new User
        {
            Id = id, FirstName = parts[0], LastName = parts[1], Role = role,
            IsActive = true, IsPublicProfile = true
        });
        db.Accounts.Add(new Account { Id = id, Email = $"{id:N}@itbeltran.com.ar", PasswordHash = ValidBcryptHash });
        if (careerId.HasValue)
            db.UserCareers.Add(new UserCareer { UserId = id, CareerId = careerId.Value });
        return id;
    }

    private static async Task AssertDirectoryMatchesAsync(
        ServiceProvider provider, IRequestExecutor executor, Guid viewer, string role, string term, params Guid[] expected)
    {
        const string query = """
            query($term: String!) {
              searchPublicProfiles(searchTerm: $term, first: 10) { id }
              searchChatContacts(searchTerm: $term, first: 10) { userId }
            }
            """;
        using JsonDocument doc = await ExecuteJsonAsync(provider, executor, query, CreatePrincipal(viewer, role),
            new Dictionary<string, object?> { ["term"] = term });
        AssertNoErrors(doc);
        JsonElement data = doc.RootElement.GetProperty("data");
        Assert.Equal(expected, data.GetProperty("searchPublicProfiles").EnumerateArray()
            .Select(profile => profile.GetProperty("id").GetGuid()));
        Assert.Equal(expected, data.GetProperty("searchChatContacts").EnumerateArray()
            .Select(contact => contact.GetProperty("userId").GetGuid()));
    }

    private static Task<JsonDocument> ExecutePrivateSendAsync(ServiceProvider provider, IRequestExecutor executor,
        ClaimsPrincipal sender, Guid receiver, string content) =>
        ExecuteJsonAsync(provider, executor,
            """mutation($input: PrivateMessageInput!) { sendPrivateMessage(input: $input) { id } }""", sender,
            new Dictionary<string, object?>
            {
                ["input"] = new Dictionary<string, object?>
                {
                    ["receiverId"] = receiver,
                    ["clientMessageId"] = Guid.NewGuid(),
                    ["content"] = content,
                    ["uploadIds"] = Array.Empty<Guid>()
                }
            });

    private static void AssertSingleGraphQlError(JsonDocument doc, string message)
    {
        AssertHasErrors(doc);
        Assert.Equal(message, Assert.Single(doc.RootElement.GetProperty("errors").EnumerateArray())
            .GetProperty("message").GetString());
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
        services.AddScoped<CareerCatalogService>();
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
            .AddMutationType<Mutation>()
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
