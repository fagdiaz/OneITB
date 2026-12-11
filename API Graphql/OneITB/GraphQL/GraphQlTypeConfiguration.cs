using System;
using System.Security.Claims;
using System.Threading.Tasks;
using HotChocolate.Execution.Configuration;
using HotChocolate.Resolvers;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using OneItb.Entities.Models;
using OneItb.GraphQL.Infrastructure;
using OneITB.Core.Services.Interfaces;
using OneITB.GraphQL.Messaging;
using OneITB.GraphQL.Mutations;
using Services.Academic;
using Services.Messaging;
using Services.Social;
using Services.Support;

namespace GraphQL.GraphQL
{
    public static class GraphQlTypeConfiguration
    {
        // Modelos -> registra tipos y define qué campos se exponen o enmascaran -> esquema GraphQL
        public static IRequestExecutorBuilder ConfigureTypes(IRequestExecutorBuilder graphQlBuilder)
        {
            return graphQlBuilder
                .AddType<JobOfferFilter>()
                .AddType<JobOfferSort>()
                .AddType(new ObjectType<JobOfferCareer>(descriptor =>
                {
                    descriptor.Field(target => target.JobOffer).Ignore();
                }))
                .AddType(new ObjectType<PublicProfileSummary>(descriptor =>
                {
                    descriptor.Field(profile => profile.VisibleLikesReceived).Ignore();
                    descriptor.Field("participationMetrics")
                        .Type<ObjectType<ProfileParticipationMetrics>>()
                        .Resolve(async ctx => await ResolveProfileParticipationMetricsAsync(ctx));
                }))
                .AddType(new ObjectType<Account>(descriptor =>
                {
                    descriptor.BindFieldsExplicitly();
                    descriptor.Field(account => account.Id).Name("id").IsProjected(true);
                    descriptor.Field(account => account.CreatedAt).Name("createdAt");
                    // Account y actor -> devuelve null salvo al titular o a Administrador -> email
                    descriptor.Field(account => account.Email)
                        .Name("email")
                        .Type<StringType>()
                        .Use(next => async ctx =>
                        {
                            await next(ctx);
                            Account account = ctx.Parent<Account>();
                            if (!CanViewAccountOrEmail(account.Id, ResolveActor(ctx)))
                            {
                                ctx.Result = null;
                            }
                        });
                }))
                .AddType(new ObjectType<Message>(descriptor =>
                {
                    descriptor.Field(m => m.Attachments)
                        .Type<NonNullType<ListType<NonNullType<ObjectType<MessageAttachment>>>>>();
                }))
                .AddType(new ObjectType<MessageAttachment>(descriptor =>
                {
                    descriptor.Name("PrivateMessageAttachment");
                    descriptor.Field(a => a.Id).Type<NonNullType<UuidType>>();
                    descriptor.Field(a => a.FileName).Name("name").Type<NonNullType<StringType>>();
                    descriptor.Field(a => a.ContentType).Type<NonNullType<StringType>>();
                    descriptor.Field(a => a.ByteSize).Name("size").Type<NonNullType<LongType>>();
                    descriptor.Field(a => a.OrderIndex).Ignore();
                    descriptor.Field(a => a.MessageId).Ignore();
                    descriptor.Field(a => a.UploadId).Ignore();
                    descriptor.Field(a => a.Message).Ignore();
                    descriptor.Field(a => a.Upload).Ignore();
                }))
                .AddType(new ObjectType<MessagingPeer>(descriptor =>
                {
                    descriptor.Field(p => p.Id).Type<NonNullType<UuidType>>();
                    descriptor.Field(p => p.FirstName).Type<NonNullType<StringType>>();
                    descriptor.Field(p => p.LastName).Type<NonNullType<StringType>>();
                    descriptor.Field(p => p.AvatarUrl).Type<StringType>();
                }))
                .AddType(new ObjectType<JobApplication>(descriptor =>
                {
                    // Applicant -> copia identidad, avatar y vigencia sin datos privados -> User
                    descriptor.Field(a => a.Applicant).Resolve(ctx =>
                    {
                        var person = ctx.Parent<JobApplication>().Applicant;
                        return new User
                        {
                            Id = person.Id,
                            FirstName = person.FirstName,
                            LastName = person.LastName,
                            Role = person.Role,
                            AvatarUrl = person.AvatarUrl,
                            IsActive = person.IsActive,
                            IsPublicProfile = false
                        };
                    });
                }))
                .AddType(new ObjectType<User>(descriptor =>
                {
                    // Explicit whitelist: excludes sensitive EF navigations (SentMessages, ReceivedMessages,
                    // Notifications, NotificationPreferences, AcademicProgressRecords, JobApplications,
                    // ObservedInteractions, TargetedInteractions, etc.) from the GraphQL schema.
                    descriptor.BindFieldsExplicitly();

                    descriptor.Field(f => f.Id).Name("id").IsProjected(true);
                    descriptor.Field(f => f.FirstName).Name("firstName").IsProjected(true);
                    descriptor.Field("alias").Resolve(ctx => ctx.Parent<User>().FirstName);
                    descriptor.Field(f => f.LastName).Name("lastName").IsProjected(true);
                    descriptor.Field(f => f.Role).Name("role").IsProjected(true);
                    descriptor.Field(f => f.IsPublicProfile).Name("isPublicProfile").IsProjected(true);
                    descriptor.Field(f => f.IsPhonePublic)
                        .Name("isPhonePublic")
                        .Type<BooleanType>()
                        .IsProjected(true)
                        .Use(next => async ctx =>
                        {
                            await next(ctx);
                            if (!CanViewModerationFields(ctx.Parent<User>().Id, await ResolveActiveActorAsync(ctx)))
                                ctx.Result = null;
                        });
                    descriptor.Field(f => f.IsActive).Name("isActive");
                    descriptor.Field(f => f.AvatarUrl).Name("avatarUrl");

                    // Temporary compatibility fields for the current feed query.
                    descriptor.Field("idUsuario")
                        .Type<NonNullType<UuidType>>()
                        .Resolve(ctx => ctx.Parent<User>().Id);
                    descriptor.Field("nombre")
                        .Type<NonNullType<StringType>>()
                        .Resolve(ctx => ctx.Parent<User>().FirstName);
                    descriptor.Field("apellidos")
                        .Type<NonNullType<StringType>>()
                        .Resolve(ctx => ctx.Parent<User>().LastName);
                    descriptor.Field("fullName")
                        .Resolve(ctx => $"{ctx.Parent<User>().FirstName} {ctx.Parent<User>().LastName}".Trim());
                    descriptor.Field("password").Resolve(_ => "********");

                    // Strict Owner or Administrator only (never exposed on public profiles to peers).
                    // User y actor -> devuelve null salvo al titular o a Administrador -> account
                    descriptor.Field(f => f.Account)
                        .Name("account")
                        .Type<ObjectType<Account>>()
                        .Use(next => async ctx =>
                        {
                            await next(ctx);
                            if (!CanViewAccountOrEmail(ctx.Parent<User>().Id, ResolveActor(ctx)))
                            {
                                ctx.Result = null;
                            }
                        });
                    // User -> da correo cargado o por Id solo al titular o Administrador -> email o null
                    descriptor.Field("email")
                        .Type<StringType>()
                        .Resolve(ctx =>
                        {
                            User user = ctx.Parent<User>();
                            if (!CanViewAccountOrEmail(user.Id, ResolveActor(ctx)))
                            {
                                return Task.FromResult<string?>(null);
                            }

                            if (!string.IsNullOrEmpty(user.Account?.Email))
                            {
                                return Task.FromResult<string?>(user.Account.Email);
                            }

                            return ctx.DataLoader<UserEmailByIdDataLoader>()
                                .LoadAsync(user.Id, ctx.RequestAborted);
                        });

                    // Owner only.
                    // User y actor -> exige Id propio y HasExternalIdentity -> institutionalAccountLinked
                    descriptor.Field("institutionalAccountLinked")
                        .Type<NonNullType<BooleanType>>()
                        .Resolve(ctx =>
                        {
                            User user = ctx.Parent<User>();
                            (Guid? actorId, _) = ResolveActor(ctx);
                            return actorId.HasValue &&
                                actorId.Value == user.Id &&
                                user.Account?.HasExternalIdentity == true;
                        });

                    // Strict Owner, Administrator, or Moderador only.
                    // Actor -> devuelve null salvo al titular, Administrador o Moderador -> mutedUntil
                    descriptor.Field(f => f.MutedUntil)
                        .Name("mutedUntil")
                        .Use(next => async ctx =>
                        {
                            await next(ctx);
                            if (!CanViewModerationFields(ctx.Parent<User>().Id, ResolveActor(ctx)))
                            {
                                ctx.Result = null;
                            }
                        });

                    // Profile-privacy gated: visible only when IsPublicProfile || owner || Administrador || Moderador.
                    BindProfileScalarField(descriptor.Field(f => f.Biography).Name("biography"));
                    BindProfileScalarField(descriptor.Field(f => f.LinkedIn).Name("linkedIn"));
                    BindProfileScalarField(descriptor.Field(f => f.Facebook).Name("facebook"));
                    BindProfileScalarField(descriptor.Field(f => f.Instagram).Name("instagram"));
                    descriptor.Field(f => f.Phone).Name("phone").Use(next => async ctx =>
                    {
                        await next(ctx);
                        User user = ctx.Parent<User>();
                        if (!(user.IsPublicProfile && user.IsPhonePublic) &&
                            !CanViewPhone(user, await ResolveActiveActorAsync(ctx)))
                        {
                            ctx.Result = null;
                        }
                    });

                    BindProfileCollectionField<UserCareer>(descriptor.Field(f => f.UserCareers).Name("userCareers"));
                    BindProfileCollectionField<UserCvExperience>(descriptor.Field(f => f.CvExperiences).Name("cvExperiences"));
                    BindProfileCollectionField<UserCvEducation>(descriptor.Field(f => f.CvEducations).Name("cvEducations"));
                    BindProfileCollectionField<UserCvProject>(descriptor.Field(f => f.CvProjects).Name("cvProjects"));
                    BindProfileCollectionField<UserCvSkill>(descriptor.Field(f => f.CvSkills).Name("cvSkills"));
                    BindProfileCollectionField<UserCvLanguage>(descriptor.Field(f => f.CvLanguages).Name("cvLanguages"));

                    descriptor.Field("totalPosts")
                        .Type<NonNullType<IntType>>()
                        .Resolve(ctx =>
                        {
                            User user = ctx.Parent<User>();
                            return ctx.DataLoader<UserPostCountDataLoader>()
                                .LoadAsync(user.Id, ctx.RequestAborted);
                        });
                    descriptor.Field("totalComments")
                        .Type<NonNullType<IntType>>()
                        .Resolve(ctx =>
                        {
                            User user = ctx.Parent<User>();
                            return ctx.DataLoader<UserCommentCountDataLoader>()
                                .LoadAsync(user.Id, ctx.RequestAborted);
                        });
                    descriptor.Field("totalLikesReceived")
                        .Type<NonNullType<IntType>>()
                        .Resolve(ctx =>
                        {
                            User user = ctx.Parent<User>();
                            return ctx.DataLoader<UserLikesReceivedCountDataLoader>()
                                .LoadAsync(user.Id, ctx.RequestAborted);
                        });
                    descriptor.Field("totalReportsReceived").Type<NonNullType<IntType>>()
                        .Resolve(ctx => ResolveReceivedReportsCount(ctx));
                    descriptor.Field("receivedReportsCount").Type<NonNullType<IntType>>()
                        .Resolve(ctx => ResolveReceivedReportsCount(ctx));
                    descriptor.Field("receivedReportIds")
                        .Type<NonNullType<ListType<NonNullType<ObjectType<ReceivedReportSummary>>>>>()
                        .Resolve(async ctx =>
                        {
                            if (!await CanReadReceivedReportsAsync(ctx))
                                return Array.Empty<ReceivedReportSummary>();

                            return await ctx.DataLoader<UserReceivedReportIdsDataLoader>()
                                .LoadAsync(ctx.Parent<User>().Id, ctx.RequestAborted);
                        });
                }))
                .AddType(new ObjectType<UserCvExperience>(descriptor =>
                {
                    descriptor.Field(f => f.User).Ignore();
                    descriptor.Field(f => f.IsHidden).Name("isHidden");
                }))
                .AddType(new ObjectType<UserCvEducation>(descriptor =>
                {
                    descriptor.Field(f => f.User).Ignore();
                    descriptor.Field(f => f.IsHidden).Name("isHidden");
                }))
                .AddType(new ObjectType<UserCvProject>(descriptor =>
                {
                    descriptor.Field(f => f.User).Ignore();
                    descriptor.Field(f => f.IsHidden).Name("isHidden");
                }))
                .AddType(new ObjectType<UserCvSkill>(descriptor =>
                {
                    descriptor.Field(f => f.User).Ignore();
                    descriptor.Field(f => f.IsHidden).Name("isHidden");
                }))
                .AddType(new ObjectType<UserCvLanguage>(descriptor =>
                {
                    descriptor.Field(f => f.User).Ignore();
                    descriptor.Field(f => f.IsHidden).Name("isHidden");
                }))
                .AddType(new ObjectType<Inquiry>(descriptor =>
                {
                    descriptor.Field(i => i.Reports).Ignore();
                    descriptor.Field(i => i.UserId).IsProjected(true);
                    BindAppealField<Inquiry>(descriptor.Field(i => i.AppealStatus), null, inquiry => inquiry.UserId);
                    BindAppealField<Inquiry>(descriptor.Field(i => i.AppealReason), null, inquiry => inquiry.UserId);
                    BindAppealField<Inquiry>(descriptor.Field(i => i.ModeratorAppealMessage), null, inquiry => inquiry.UserId);
                    BindAppealField<Inquiry>(descriptor.Field(i => i.AppealCount), 0, inquiry => inquiry.UserId);
                    BindAppealField<Inquiry>(descriptor.Field(i => i.CanAuthorEdit), false, inquiry => inquiry.UserId);
                    // Inquiry y actor -> devuelve 0 salvo a Administrador o Moderador -> reportCount
                    descriptor.Field("reportCount")
                        .Type<NonNullType<IntType>>()
                        .Resolve(ctx =>
                        {
                            if (!IsModerationStaff(ResolveActor(ctx)))
                            {
                                return Task.FromResult(0);
                            }

                            Inquiry inquiry = ctx.Parent<Inquiry>();
                            return ctx.DataLoader<InquiryReportCountDataLoader>()
                                .LoadAsync(inquiry.Id, ctx.RequestAborted);
                        });
                }))
                .AddType(new ObjectType<Comment>(descriptor =>
                {
                    descriptor.Field(c => c.Reports).Ignore();
                    descriptor.Field(c => c.UserId).IsProjected(true);
                    BindAppealField<Comment>(descriptor.Field(c => c.AppealStatus), null, comment => comment.UserId);
                    BindAppealField<Comment>(descriptor.Field(c => c.AppealReason), null, comment => comment.UserId);
                    BindAppealField<Comment>(descriptor.Field(c => c.ModeratorAppealMessage), null, comment => comment.UserId);
                    BindAppealField<Comment>(descriptor.Field(c => c.AppealCount), 0, comment => comment.UserId);
                    BindAppealField<Comment>(descriptor.Field(c => c.CanAuthorEdit), false, comment => comment.UserId);
                    // Comment y actor -> devuelve 0 salvo a Administrador o Moderador -> reportCount
                    descriptor.Field("reportCount")
                        .Type<NonNullType<IntType>>()
                        .Resolve(ctx =>
                        {
                            if (!IsModerationStaff(ResolveActor(ctx)))
                            {
                                return Task.FromResult(0);
                            }

                            Comment comment = ctx.Parent<Comment>();
                            return ctx.DataLoader<CommentReportCountDataLoader>()
                                .LoadAsync(comment.Id, ctx.RequestAborted);
                        });
                }))
                .AddType(new ObjectType<SupportTicket>(descriptor =>
                {
                    descriptor.Field(ticket => ticket.Comments).Ignore();
                    descriptor.Field(ticket => ticket.Status)
                        .Resolve(ctx => SupportTicketService.NormalizeStatus(ctx.Parent<SupportTicket>().Status));
                    descriptor.Field("adminResponse").Type<StringType>()
                        .Resolve(ctx => ctx.Parent<SupportTicket>().ResolutionNote);
                    descriptor.Field("canSendFollowUp").Type<NonNullType<BooleanType>>()
                        .Resolve(ctx => SupportTicketService.CanSendFollowUp(ctx.Parent<SupportTicket>(), DateTime.UtcNow));

                    // Nota de derivación -> autoriza al administrador o profesor asignado activo -> valor
                    descriptor.Field(ticket => ticket.DerivationNote).Use(next => async ctx =>
                    {
                        var ticket = ctx.Parent<SupportTicket>();
                        var claims = ResolveActor(ctx);
                        if (claims.ActorRole == "Administrador" ||
                            (claims.ActorRole == "Profesor" && claims.ActorId == ticket.AssignedProfessorId))
                        {
                            var actor = await ResolveActiveActorAsync(ctx);
                            if (actor.ActorRole == "Administrador" ||
                                (actor.ActorRole == "Profesor" && actor.ActorId == ticket.AssignedProfessorId))
                            {
                                await next(ctx);
                                return;
                            }
                        }
                        ctx.Result = null;
                    });
                }))
                .AddType(new ObjectType<Subject>(descriptor =>
                {
                    descriptor.Field(s => s.Sections).Ignore();
                    descriptor.Field(s => s.AcademicProgressRecords).Ignore();
                    descriptor.Field(s => s.AcademicResources).Ignore();
                    descriptor.Field(s => s.Inquiries).Ignore();
                }))
                .AddType(new ObjectType<Career>(descriptor =>
                {
                    descriptor.Field(c => c.UserCareers).Ignore();
                }))
                .AddType(new ObjectType<CourseSection>(descriptor =>
                {
                    descriptor.Field(cs => cs.Enrollments).Ignore();
                    descriptor.Field(cs => cs.Grades).Ignore();
                    descriptor.Field(cs => cs.Instructors).Ignore();
                }))
                .AddType(new ObjectType<SectionEnrollment>(descriptor =>
                {
                    descriptor.Field(se => se.Grade).Ignore();
                    descriptor.Field(se => se.Student).Ignore();
                    descriptor.Field(se => se.Section).Ignore();
                }))
                .AddType(new ObjectType<CommentReportReceipt>(descriptor =>
                {
                    descriptor.Field(f => f.Id).Name("id");
                    descriptor.Field(f => f.InquiryId).Name("inquiryId");
                    descriptor.Field(f => f.CommentId).Name("commentId");
                }))
                .AddType(new ObjectType<SocialAttachment>(descriptor =>
                {
                    descriptor.Field(attachment => attachment.Inquiry).Ignore();
                    descriptor.Field(attachment => attachment.Comment).Ignore();
                }))
                .AddType(new ObjectType<CommentReaction>(descriptor =>
                {
                    descriptor.Field(reaction => reaction.Comment).Ignore();
                    descriptor.Field(reaction => reaction.User).Ignore();
                }))
                .AddType(new ObjectType<Notification>(descriptor =>
                {
                    descriptor.Field(notification => notification.GroupKey).Ignore();
                    descriptor.Field(notification => notification.RowVersion).Ignore();
                    descriptor.Field(notification => notification.RelatedInquiry).Ignore();
                }))
                .AddType(new ObjectType<EmployerRequest>(descriptor =>
                {
                    descriptor.Field(request => request.RowVersion).Ignore();
                    descriptor.Field(request => request.ProcessedByAdmin).Ignore();
                    descriptor.Field(request => request.ProvisionedUser).Ignore();
                    descriptor.Field(request => request.OutboxMessage).Ignore();
                }))
                .AddType(new ObjectType<EmployerOnboardingOutboxMessage>(descriptor =>
                {
                    descriptor.Field(message => message.RowVersion).Ignore();
                    descriptor.Field(message => message.EmployerRequest).Ignore();
                }))
                .AddType(new ObjectType<SectionGrade>(descriptor =>
                {
                    descriptor.Field(g => g.Id).Type<NonNullType<UuidType>>();
                    descriptor.Field(g => g.Score).Type<DecimalType>();
                    descriptor.Field(g => g.Status).Type<NonNullType<EnumType<AcademicProgressStatus>>>();
                    // RowVersion -> codifica los bytes en Base64 o devuelve cadena vacía -> version
                    descriptor.Field("version")
                        .Type<NonNullType<StringType>>()
                        .Resolve(ctx =>
                        {
                            var grade = ctx.Parent<SectionGrade>();
                            return grade.RowVersion != null && grade.RowVersion.Length > 0
                                ? Convert.ToBase64String(grade.RowVersion)
                                : string.Empty;
                        });
                    descriptor.Field(g => g.RowVersion).Ignore();
                    descriptor.Field(g => g.Section).Ignore();
                    descriptor.Field(g => g.Enrollment).Ignore();
                    descriptor.Field(g => g.Student).Ignore();
                    descriptor.Field(g => g.AssignedBy).Ignore();
                    descriptor.Field(g => g.SectionId).Ignore();
                    descriptor.Field(g => g.StudentId).Ignore();
                    descriptor.Field(g => g.AssignedById).Ignore();
                    descriptor.Field(g => g.UpdatedAtUtc).Ignore();
                }))
                .AddType(new ObjectType<RegularStudentCertificate>(descriptor =>
                {
                    descriptor.Field(c => c.Id).Type<NonNullType<UuidType>>();
                    descriptor.Field(c => c.FullName).Type<NonNullType<StringType>>();
                    descriptor.Field(c => c.CareerName).Type<NonNullType<StringType>>();
                    descriptor.Field(c => c.Term).Type<NonNullType<StringType>>();
                    descriptor.Field(c => c.IssuedAt).Type<NonNullType<DateTimeType>>();
                    descriptor.Field(c => c.ValidUntil).Type<NonNullType<DateTimeType>>();
                    descriptor.Field(c => c.Standing).Ignore();
                    descriptor.Field(c => c.StandingId).Ignore();
                }));
        }

        // Campo de apelación -> limita su lectura al autor y al personal de moderación activo -> valor
        private static void BindAppealField<T>(
            IObjectFieldDescriptor field, object? redactedValue, Func<T, Guid> getUserId)
        {
            field.Use(next => async ctx =>
            {
                await next(ctx);
                var actor = ResolveActor(ctx);
                if (actor.ActorId == getUserId(ctx.Parent<T>()))
                    return;
                if (!IsModerationStaff(actor) || !IsModerationStaff(await ResolveActiveActorAsync(ctx)))
                    ctx.Result = redactedValue;
            });
        }

        // Campo de perfil -> aplica su regla de privacidad y enmascara si se deniega -> resultado
        private static void BindProfileScalarField(IObjectFieldDescriptor field)
        {
            field.Use(next => async ctx =>
            {
                await next(ctx);
                if (!CanViewProfileFields(ctx.Parent<User>(), ResolveActor(ctx)))
                {
                    ctx.Result = null;
                }
            });
        }

        // Colección de perfil -> devuelve arreglo vacío si CanViewProfileFields deniega -> resultado
        private static void BindProfileCollectionField<TItem>(IObjectFieldDescriptor field)
        {
            field.Use(next => async ctx =>
            {
                await next(ctx);
                if (!CanViewProfileFields(ctx.Parent<User>(), ResolveActor(ctx)))
                {
                    ctx.Result = Array.Empty<TItem>();
                }
            });
        }

        // Perfil visible y actor autenticado -> recupera los contadores del muro -> métricas de insignias
        private static async Task<ProfileParticipationMetrics?> ResolveProfileParticipationMetricsAsync(IResolverContext ctx)
        {
            PublicProfileSummary profile = ctx.Parent<PublicProfileSummary>();
            if (!profile.CanViewSensitiveProfile ||
                (await ResolveActiveActorAsync(ctx)) is not (Guid actorId, string actorRole))
            {
                return null;
            }
            if (actorId != profile.Id && !IsModerationStaff((actorId, actorRole)))
                return new ProfileParticipationMetrics(profile.TotalPublications, profile.TotalComments,
                    profile.VisibleLikesReceived);

            Task<int> posts = ctx.DataLoader<UserPostCountDataLoader>().LoadAsync(profile.Id, ctx.RequestAborted);
            Task<int> comments = ctx.DataLoader<UserCommentCountDataLoader>().LoadAsync(profile.Id, ctx.RequestAborted);
            Task<int> likes = ctx.DataLoader<UserLikesReceivedCountDataLoader>().LoadAsync(profile.Id, ctx.RequestAborted);
            return new ProfileParticipationMetrics(await posts, await comments, await likes);
        }

        // Identidad autenticada -> verifica la cuenta activa y su rol por solicitud -> actor vigente
        private static async Task<(Guid? ActorId, string? ActorRole)> ResolveActiveActorAsync(IResolverContext ctx)
        {
            if (ResolveActor(ctx).ActorId is not Guid actorId)
                return (null, null);

            string? role = await ctx.DataLoader<ActiveUserRoleDataLoader>().LoadAsync(actorId, ctx.RequestAborted);
            return role is null ? (null, null) : (actorId, role);
        }

        // Actor de moderación -> solicita el total en lote o enmascara el dato -> conteo visible
        private static async Task<int> ResolveReceivedReportsCount(IResolverContext ctx) =>
            await CanReadReceivedReportsAsync(ctx)
                ? await ctx.DataLoader<UserReportsReceivedCountDataLoader>().LoadAsync(ctx.Parent<User>().Id, ctx.RequestAborted)
                : 0;

        // Acceso al reporte recibido -> exige rol de moderación en sesión y base -> permiso de lectura
        private static async Task<bool> CanReadReceivedReportsAsync(IResolverContext ctx) =>
            IsModerationStaff(ResolveActor(ctx)) && IsModerationStaff(await ResolveActiveActorAsync(ctx));

        // Contexto -> usa principal autenticado de estado global o HTTP -> ActorId y ActorRole
        internal static (Guid? ActorId, string? ActorRole) ResolveActor(IResolverContext ctx)
        {
            ClaimsPrincipal? principal = ctx.GetGlobalStateOrDefault<ClaimsPrincipal>(nameof(ClaimsPrincipal));
            if (principal?.Identity?.IsAuthenticated != true)
            {
                IHttpContextAccessor? accessor = ctx.Services.GetService<IHttpContextAccessor>();
                principal = accessor?.HttpContext?.User;
            }

            if (principal?.Identity?.IsAuthenticated != true)
            {
                return (null, null);
            }

            string? idClaim = principal.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? principal.FindFirstValue("sub");
            Guid? actorId = Guid.TryParse(idClaim, out Guid parsed) ? parsed : null;
            string? actorRole = principal.FindFirstValue(ClaimTypes.Role)
                ?? principal.FindFirstValue("role");

            return (actorId, actorRole);
        }

        // Id objetivo y actor -> permite solo al titular o a Administrador -> acceso a Account o email
        internal static bool CanViewAccountOrEmail(Guid targetUserId, (Guid? ActorId, string? ActorRole) actor)
        {
            return (actor.ActorId.HasValue && actor.ActorId.Value == targetUserId) ||
                   string.Equals(actor.ActorRole, "Administrador", StringComparison.Ordinal);
        }

        // ActorRole -> compara exactamente con Administrador o Moderador -> indicador de moderación
        internal static bool IsModerationStaff((Guid? ActorId, string? ActorRole) actor)
        {
            return string.Equals(actor.ActorRole, "Administrador", StringComparison.Ordinal) ||
                   string.Equals(actor.ActorRole, "Moderador", StringComparison.Ordinal);
        }

        // Id objetivo y actor -> permite al titular, Administrador o Moderador -> campos de moderación
        internal static bool CanViewModerationFields(Guid targetUserId, (Guid? ActorId, string? ActorRole) actor)
        {
            return (actor.ActorId.HasValue && actor.ActorId.Value == targetUserId) ||
                   IsModerationStaff(actor);
        }

        // User y actor -> admite IsPublicProfile, titular, Administrador o Moderador -> acceso al perfil
        internal static bool CanViewProfileFields(User targetUser, (Guid? ActorId, string? ActorRole) actor)
        {
            return targetUser.IsPublicProfile || CanViewModerationFields(targetUser.Id, actor);
        }

        // Usuario y actor -> exige ambas visibilidades o acceso de titular o moderación -> acceso al teléfono
        internal static bool CanViewPhone(User targetUser, (Guid? ActorId, string? ActorRole) actor)
        {
            return (targetUser.IsPublicProfile && targetUser.IsPhonePublic) ||
                   CanViewModerationFields(targetUser.Id, actor);
        }
    }

    public sealed record ProfileParticipationMetrics(int TotalPosts, int TotalComments, int TotalLikesReceived);
}
