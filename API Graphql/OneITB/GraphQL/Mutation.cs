using System;
using System.Collections.Generic;
using System.Data;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using HotChocolate;
using HotChocolate.Authorization;
using HotChocolate.Types;
using Services.Users;
using Services.Accounts;
using OneITB.Core.Services.Interfaces;
using OneItb.Data;
using OneItb.Entities.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using HotChocolate.Subscriptions;
using OneITB.GraphQL.Subscriptions;
using Services.Academic;
using Services.Notifications;
using Services.Siu;
using Services.Jobs;
using Services.Support;
using Services.Auth;
using OneItb.GraphQL.Infrastructure;
using OneItb.GraphQL.Services.Security;
using OneITB.GraphQL.Messaging;

namespace OneITB.GraphQL.Mutations
{
    internal static class GraphQlRoles
    {
        public const string Administrator = "Administrador";
        public const string Moderator = "Moderador";
        public const string Professor = "Profesor";
        public const string Student = "Estudiante";
        public const string Graduate = "Egresado";
        public const string Employer = "Empleador";
    }

    public class Mutation
    {
        /// <summary>
        /// Resolver blindado contra inyecciones y DoS para el registro de usuarios.
        /// </summary>
        // Registro público -> limita origen/correo y oculta detalles de ArgumentException -> alta o error
        public async Task<UserPayload> RegisterUserAsync(
            RegisterInput input,
            [Service] IUsersService usersService,
            [Service] IPublicRegistrationRateLimiter rateLimiter,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            ArgumentNullException.ThrowIfNull(input);
            MagicLinkRateLimitDecision decision = await rateLimiter.TryAcquireAsync(
                GetClientSource(httpContextAccessor),
                input.Email,
                cancellationToken);
            EnsurePublicRegistrationAllowed(decision, logger);

            try
            {
                return await usersService.RegisterAsync(input, cancellationToken);
            }
            catch (PublicRegistrationException exception)
            {
                throw new GraphQLException(
                    ErrorBuilder.New()
                        .SetMessage(exception.Message)
                        .SetCode(exception.Code)
                        .Build());
            }
            catch (ArgumentException)
            {
                throw new GraphQLException(
                    ErrorBuilder.New()
                        .SetMessage("No se pudo completar el registro con los datos proporcionados.")
                        .SetCode("REGISTRATION_NOT_AVAILABLE")
                        .Build());
            }
        }

        /// <summary>
        /// Resolver blindado para la autenticación segura (Login).
        /// </summary>
        // LoginInput -> rechaza la entrada nula y delega la autenticación -> IAccountService
        public async Task<AuthPayload> Login(
            LoginInput input,
            [Service] IAccountService accountService,
            CancellationToken cancellationToken)
        {
            if (input == null) throw new ArgumentNullException(nameof(input));
            var authResult = await accountService.Login(input, cancellationToken);
            return authResult;
        }

        // Token Entra -> delega el acceso con IP y correlación y conserva el código de error -> GraphQL
        public async Task<AuthPayload> MicrosoftLogin(
            string accessToken,
            [Service] IMicrosoftEntraAuthService authService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await authService.LoginAsync(
                    accessToken,
                    GetClientSource(httpContextAccessor),
                    httpContextAccessor.HttpContext?
                        .Response
                        .Headers[CorrelationIdMiddleware.HeaderName]
                        .FirstOrDefault(),
                    cancellationToken);
            }
            catch (MicrosoftEntraAuthenticationException exception)
            {
                throw new GraphQLException(
                    ErrorBuilder.New()
                        .SetMessage(exception.Message)
                        .SetCode(exception.Code)
                        .Build());
            }
        }

        // Perfil -> permite editar al titular o Administrador y delega los cambios -> IUsersService
        [Authorize]
        public async Task<UpdateProfilePayload> UpdateProfile(
            UpdateProfileInput input,
            [Service] IUsersService usersService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            if (input == null) throw new ArgumentNullException(nameof(input));
            Guid actorUserId = GetAuthenticatedUserId(httpContextAccessor);
            string? actorRole = GetAuthenticatedRole(httpContextAccessor);
            if (input.Id != actorUserId && actorRole != "Administrador")
                throw new GraphQLException("No se puede editar el perfil de otro usuario.");

            try
            {
                var payload = await usersService.UpdateProfileAsync(input, cancellationToken);
                return payload;
            }
            catch (StudentEnrollmentException ex)
            {
                throw CreateStudentEnrollmentError(ex);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega el cambio de visibilidad de su perfil -> IUsersService
        [Authorize]
        public async Task<UserPayload> ToggleProfilePrivacy(
            bool isPublic,
            [Service] IUsersService usersService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid actorUserId = GetAuthenticatedUserId(httpContextAccessor);
                return await usersService.ToggleProfilePrivacyAsync(
                    actorUserId,
                    isPublic,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Usuario autenticado -> delega el cambio de visibilidad de su teléfono -> User actualizado
        [Authorize]
        public async Task<User> TogglePhonePrivacy(
            bool isPhonePublic,
            [Service] IUsersService usersService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await usersService.TogglePhonePrivacyAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    isPhonePublic,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Administrador -> delega el alta de Profesor o Moderador -> UserPayload
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<UserPayload> CreateStaffUser(
            CreateStaffUserInput input,
            [Service] IUsersService usersService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await usersService.CreateStaffUserAsync(
                    GetAuthenticatedUserId(httpContextAccessor), input, cancellationToken);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (StudentEnrollmentException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (UnauthorizedAccessException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Administrador -> delega el cambio de rol y registra la auditoría -> UserPayload
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<UserPayload> UpdateUserRole(
            Guid userId,
            string newRole,
            string? adminPassword,
            [Service] IUsersService usersService,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid actorUserId = GetAuthenticatedUserId(httpContextAccessor);
                UserPayload payload = await usersService.UpdateUserRoleAsync(
                    actorUserId,
                    userId,
                    newRole,
                    adminPassword,
                    cancellationToken);
                await moderationService.RecordAuditAsync(
                    actorUserId,
                    "UpdateUserRole",
                    $"Rol actualizado a {newRole}.",
                    targetUserId: userId,
                    cancellationToken: cancellationToken);
                return payload;
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador -> delega la activación o desactivación y registra la auditoría -> UserPayload
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<UserPayload> UpdateUserStatus(
            Guid userId,
            bool isActive,
            [Service] IUsersService usersService,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                UserPayload payload = await usersService.UpdateUserStatusAsync(
                    userId,
                    isActive,
                    cancellationToken);
                await moderationService.RecordAuditAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    "UpdateUserStatus",
                    isActive ? "Usuario activado." : "Usuario desactivado.",
                    targetUserId: userId,
                    cancellationToken: cancellationToken);
                return payload;
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Moderación -> delega el silencio temporal y audita si tiene éxito -> UserPayload
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public async Task<UserPayload> SilenceUser(
            Guid userId,
            int hours,
            [Service] IUsersService usersService,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            UserPayload payload = await usersService.SilenceUserAsync(
                userId,
                hours,
                cancellationToken);
            if (payload.Success)
            {
                await moderationService.RecordAuditAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    "SilenceUser",
                    $"Usuario silenciado por {hours} horas.",
                    targetUserId: userId,
                    cancellationToken: cancellationToken);
            }

            return payload;
        }

        // Moderación -> quita el silencio y audita si tiene éxito -> UserPayload
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public async Task<UserPayload> UnsilenceUser(
            Guid userId,
            [Service] IUsersService usersService,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            Guid actorId = GetAuthenticatedUserId(httpContextAccessor);
            UserPayload payload = await usersService.UnsilenceUserAsync(userId, cancellationToken);
            if (payload.Success)
            {
                await moderationService.RecordAuditAsync(
                    actorId, "UnsilenceUser", "Silencio quitado.",
                    targetUserId: userId, cancellationToken: cancellationToken);
            }

            return payload;
        }

        // Correo y CUIT -> limita por origen y correo y delega la solicitud -> IEmployerAuthService
        public async Task<MagicLinkRequestPayload> RequestMagicLink(
            string email,
            string cuit,
            [Service] IEmployerAuthService authService,
            [Service] IMagicLinkRateLimiter rateLimiter,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            MagicLinkRateLimitDecision decision = await rateLimiter.TryAcquireRequestAsync(
                GetClientSource(httpContextAccessor),
                email,
                cancellationToken);
            EnsureMagicLinkRequestAllowed(decision, "request", logger);
            return await authService.RequestMagicLinkAsync(email, cuit, cancellationToken);
        }

        // Solicitud -> pasa origen y el par Email/TaxId al limitador y delega si admite -> solicitud
        public async Task<EmployerRequestSubmissionPayload> SubmitEmployerRequest(
            EmployerRequestInput input,
            [Service] IEmployerRequestService employerRequestService,
            [Service] IEmployerRequestRateLimiter rateLimiter,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            ArgumentNullException.ThrowIfNull(input);
            MagicLinkRateLimitDecision decision = await rateLimiter.TryAcquireAsync(
                GetClientSource(httpContextAccessor),
                $"{input.Email}|{input.TaxId}",
                cancellationToken);
            EnsureEmployerRequestAllowed(decision, logger);

            try
            {
                return await employerRequestService.SubmitAsync(input, cancellationToken);
            }
            catch (EmployerRequestException exception)
            {
                throw CreateEmployerRequestError(exception);
            }
        }

        // Administrador -> delega la aprobación con actor y correlación -> IEmployerRequestService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<EmployerRequestActionPayload> ApproveEmployerRequest(
            Guid requestId,
            [Service] IEmployerRequestService employerRequestService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await employerRequestService.ApproveAsync(
                    requestId,
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetCorrelationId(httpContextAccessor),
                    cancellationToken);
            }
            catch (EmployerRequestException exception)
            {
                throw CreateEmployerRequestError(exception);
            }
        }

        // Administrador -> delega el rechazo con motivo, actor y correlación -> IEmployerRequestService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<EmployerRequestActionPayload> RejectEmployerRequest(
            Guid requestId,
            string reason,
            [Service] IEmployerRequestService employerRequestService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await employerRequestService.RejectAsync(
                    requestId,
                    reason,
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetCorrelationId(httpContextAccessor),
                    cancellationToken);
            }
            catch (EmployerRequestException exception)
            {
                throw CreateEmployerRequestError(exception);
            }
        }

        // Administrador -> delega el reenvío con actor y correlación -> IEmployerRequestService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<EmployerRequestActionPayload> ResendEmployerWelcome(
            Guid requestId,
            [Service] IEmployerRequestService employerRequestService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await employerRequestService.ResendWelcomeAsync(
                    requestId,
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetCorrelationId(httpContextAccessor),
                    cancellationToken);
            }
            catch (EmployerRequestException exception)
            {
                throw CreateEmployerRequestError(exception);
            }
        }

        // Token -> limita el canje por origen y token antes de delegarlo -> IEmployerAuthService
        public async Task<string> LoginWithMagicLink(
            string token,
            [Service] IEmployerAuthService authService,
            [Service] IMagicLinkRateLimiter rateLimiter,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            MagicLinkRateLimitDecision decision = await rateLimiter.TryAcquireRedemptionAsync(
                GetClientSource(httpContextAccessor),
                token,
                cancellationToken);
            EnsureMagicLinkRequestAllowed(decision, "redemption", logger);
            return await authService.LoginWithMagicLinkAsync(token, cancellationToken);
        }

        // Actor y motivo -> delega el reporte de la publicación indicada -> IModerationService
        [Authorize]
        public async Task<CommunityReport> ReportInquiry(
            Guid inquiryId,
            string reason,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            return await moderationService.ReportInquiryAsync(
                GetAuthenticatedUserId(httpContextAccessor),
                inquiryId,
                reason,
                cancellationToken);
        }

        // Usuario autenticado -> delega el reporte del comentario con su motivo -> ISocialService
        [Authorize]
        public async Task<CommentReportReceipt> ReportComment(
            Guid commentId,
            string reason,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            return await socialService.ReportCommentAsync(
                GetAuthenticatedUserId(httpContextAccessor),
                commentId,
                reason,
                cancellationToken);
        }

        // Moderación -> exige un reporte existente, guarda su estado y lo audita -> CommunityReport
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public async Task<CommunityReport> UpdateReportStatus(
            Guid reportId,
            string status,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await moderationService.UpdateReportStatusAsync(
                    GetAuthenticatedUserId(httpContextAccessor), reportId, status, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Administrador -> delega el alta o edición de nombre y código -> Career guardada
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<Career> SaveCareer(
            int? id,
            string name,
            string code,
            [Service] CareerCatalogService careerCatalog,
            CancellationToken cancellationToken)
        {
            try
            {
                return await careerCatalog.SaveAsync(id, name, code, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Administrador -> delega la validación de vínculos y el estado pedido -> Career guardada
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<Career> SetCareerStatus(
            int id,
            bool isActive,
            [Service] CareerCatalogService careerCatalog,
            CancellationToken cancellationToken)
        {
            try
            {
                return await careerCatalog.SetStatusAsync(id, isActive, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Administrador -> normaliza y valida unicidad, año, carrera y correlativas -> Subject activa
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<Subject> AddSubject(
            string name,
            string code,
            int careerId,
            int? year,
            IReadOnlyList<int>? prerequisiteIds,
            [Service] OneItbContext context,
            CancellationToken cancellationToken)
        {
            await using var transaction = context.Database.IsRelational()
                ? await context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                : null;
            string normalizedCode = code.Trim().ToUpperInvariant();
            string normalizedName = name.Trim();
            ValidateSubjectYear(year);

            if (await context.Subjects.AnyAsync(
                    subject =>
                        subject.Code == normalizedCode ||
                        subject.Name == normalizedName,
                    cancellationToken))
                throw new GraphQLException("Ya existe una materia con el mismo codigo o nombre.");

            (Career career, List<Subject> prerequisites) = await LoadSubjectAcademicDataAsync(
                context,
                careerId,
                year,
                prerequisiteIds,
                null,
                cancellationToken);

            var subject = new Subject
            {
                Code = normalizedCode,
                Name = normalizedName,
                CareerId = career.Id,
                Career = career,
                Year = year,
                IsActive = true,
                Prerequisites = prerequisites
            };

            context.Subjects.Add(subject);
            await context.SaveChangesAsync(cancellationToken);
            if (transaction is not null)
                await transaction.CommitAsync(cancellationToken);
            return subject;
        }

        // Administrador -> valida unicidad, año y carrera y reemplaza correlativas -> Subject
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<Subject> UpdateSubject(
            int id,
            string name,
            string code,
            int careerId,
            int? year,
            IReadOnlyList<int>? prerequisiteIds,
            [Service] OneItbContext context,
            CancellationToken cancellationToken)
        {
            await using var transaction = context.Database.IsRelational()
                ? await context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                : null;
            var subject = await context.Subjects
                .Include(item => item.Career)
                .Include(item => item.Prerequisites)
                .SingleOrDefaultAsync(item => item.Id == id, cancellationToken);
            if (subject == null) throw new GraphQLException("Materia no encontrada.");

            string normalizedCode = code.Trim().ToUpperInvariant();
            string normalizedName = name.Trim();
            ValidateSubjectYear(year);

            if (await context.Subjects.AnyAsync(
                    item =>
                        item.Id != id &&
                        (item.Code == normalizedCode || item.Name == normalizedName),
                    cancellationToken))
                throw new GraphQLException("Ya existe otra materia con el mismo codigo o nombre.");

            (Career career, List<Subject> prerequisites) = await LoadSubjectAcademicDataAsync(
                context,
                careerId,
                year,
                prerequisiteIds,
                id,
                cancellationToken);

            subject.Code = normalizedCode;
            subject.Name = normalizedName;
            subject.CareerId = career.Id;
            subject.Career = career;
            subject.Year = year;
            subject.Prerequisites.Clear();
            foreach (Subject prerequisite in prerequisites)
                subject.Prerequisites.Add(prerequisite);

            await context.SaveChangesAsync(cancellationToken);
            if (transaction is not null)
                await transaction.CommitAsync(cancellationToken);
            return subject;
        }

        // Administrador -> exige carrera activa para reactivar la materia -> Subject guardada
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<Subject> ToggleSubjectStatus(
            int id,
            [Service] OneItbContext context,
            CancellationToken cancellationToken)
        {
            await using var transaction = context.Database.IsRelational()
                ? await context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                : null;
            var subject = await context.Subjects.Include(item => item.Career)
                .SingleOrDefaultAsync(item => item.Id == id, cancellationToken);
            if (subject == null) throw new GraphQLException("Materia no encontrada.");
            if (!subject.IsActive && !subject.Career.IsActive)
                throw CreateUserError("Activá la carrera antes de reactivar la materia.");
            subject.IsActive = !subject.IsActive;
            await context.SaveChangesAsync(cancellationToken);
            if (transaction is not null)
                await transaction.CommitAsync(cancellationToken);
            return subject;
        }

        // Autor -> delega la publicación con preferAttachmentCover en false por defecto -> Inquiry
        [Authorize]
        public async Task<Inquiry> AddInquiry(
            int subjectId,
            string title,
            string content,
            string? fileUrl,
            IReadOnlyList<SocialAttachmentInput>? attachments,
            bool? preferAttachmentCover,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialService.AddInquiryAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    subjectId,
                    title,
                    content,
                    fileUrl,
                    attachments,
                    preferAttachmentCover ?? false,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Autor -> delega el comentario con padre, destino de respuesta y adjuntos -> Comment
        [Authorize]
        public async Task<Comment> AddComment(
            Guid inquiryId,
            string content,
            Guid? parentCommentId,
            Guid? replyTargetCommentId,
            string? fileUrl,
            IReadOnlyList<SocialAttachmentInput>? attachments,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialService.AddCommentAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    inquiryId,
                    content,
                    parentCommentId,
                    fileUrl,
                    attachments,
                    replyTargetCommentId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Usuario autenticado -> delega alternar su reacción a la publicación -> ISocialService
        [Authorize]
        public async Task<ToggleReactionPayload> ToggleReaction(
            Guid inquiryId,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialService.ToggleReactionAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    inquiryId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Usuario autenticado -> delega la alternancia de su reacción al comentario -> ISocialService
        [Authorize]
        public async Task<ToggleCommentReactionPayload> ToggleCommentReaction(
            Guid commentId,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            return await socialService.ToggleCommentReactionAsync(
                GetAuthenticatedUserId(httpContextAccessor),
                commentId,
                cancellationToken);
        }

        // Estudiante -> delega la confirmación de su carrera -> IStudentEnrollmentService
        [Authorize(Roles = new[] { GraphQlRoles.Student })]
        public async Task<Career> ConfirmStudentCareer(
            int careerId,
            [Service] IStudentEnrollmentService enrollmentService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await enrollmentService.ConfirmStudentCareerAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    careerId,
                    cancellationToken);
            }
            catch (StudentEnrollmentException exception)
            {
                throw CreateStudentEnrollmentError(exception);
            }
        }

        // Usuario autenticado -> delega el reemplazo de sus carreras -> IStudentEnrollmentService
        [Authorize]
        public async Task<IReadOnlyList<Career>> LinkUserToCareers(
            IReadOnlyList<int> careerIds,
            [Service] IStudentEnrollmentService enrollmentService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await enrollmentService.ReplaceSelfServiceCareersAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    careerIds,
                    cancellationToken);
            }
            catch (StudentEnrollmentException exception)
            {
                throw CreateStudentEnrollmentError(exception);
            }
        }

        // Usuario autenticado -> delega la edición de texto, adjuntos y portada -> ISocialService
        [Authorize]
        public async Task<Inquiry> EditInquiry(
            Guid inquiryId,
            string newTitle,
            string newContent,
            IReadOnlyList<SocialAttachmentInput>? attachments,
            bool? preferAttachmentCover,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialService.EditInquiryAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    inquiryId,
                    newTitle,
                    newContent,
                    attachments,
                    preferAttachmentCover,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega la alternancia de estado y audita el resultado -> Inquiry
        [Authorize]
        public async Task<Inquiry> ToggleInquiryStatus(
            Guid inquiryId,
            [Service] ISocialService socialService,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid actorUserId = GetAuthenticatedUserId(httpContextAccessor);
                Inquiry inquiry = await socialService.ToggleInquiryStatusAsync(
                    actorUserId,
                    inquiryId,
                    cancellationToken);
                await moderationService.RecordAuditAsync(
                    actorUserId,
                    "ToggleInquiryStatus",
                    inquiry.IsActive ? "Publicacion reactivada." : "Publicacion desactivada.",
                    targetInquiryId: inquiryId,
                    cancellationToken: cancellationToken);
                return inquiry;
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega la edición del contenido y los adjuntos -> ISocialService
        [Authorize]
        public async Task<Comment> EditComment(
            Guid commentId,
            string newContent,
            IReadOnlyList<SocialAttachmentInput>? attachments,
            [Service] ISocialService socialService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialService.EditCommentAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    commentId,
                    newContent,
                    attachments,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega la alternancia de estado y audita el resultado -> Comment
        [Authorize]
        public async Task<Comment> ToggleCommentStatus(
            Guid commentId,
            [Service] ISocialService socialService,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid actorUserId = GetAuthenticatedUserId(httpContextAccessor);
                Comment comment = await socialService.ToggleCommentStatusAsync(
                    actorUserId,
                    commentId,
                    cancellationToken);
                await moderationService.RecordAuditAsync(
                    actorUserId,
                    "ToggleCommentStatus",
                    comment.IsActive ? "Comentario reactivado." : "Comentario desactivado.",
                    targetCommentId: commentId,
                    targetInquiryId: comment.InquiryId,
                    cancellationToken: cancellationToken);
                return comment;
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Moderación -> delega el cambio de visibilidad de la publicación y su motivo -> Inquiry
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public async Task<Inquiry> ModerateInquiryVisibility(
            Guid inquiryId,
            bool isHidden,
            string reason,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken,
            bool? reactivateInactive,
            Guid? reportId = null)
        {
            try
            {
                return await moderationService.ModerateInquiryVisibilityAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    inquiryId,
                    isHidden,
                    reason,
                    cancellationToken,
                    reactivateInactive == true,
                    reportId);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Moderación -> delega el cambio de visibilidad del comentario y su motivo -> Comment
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public async Task<Comment> ModerateCommentVisibility(
            Guid commentId,
            bool isHidden,
            string reason,
            [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken,
            bool? reactivateInactive,
            Guid? reportId = null)
        {
            try
            {
                return await moderationService.ModerateCommentVisibilityAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    commentId,
                    isHidden,
                    reason,
                    cancellationToken,
                    reactivateInactive == true,
                    reportId);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Actor autenticado -> delega la interacción indicada con otro usuario -> ISocialGraphService
        [Authorize]
        public async Task<UserInteraction> InteractWithUser(
            Guid targetUserId,
            InteractionType type,
            [Service] ISocialGraphService socialGraphService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialGraphService.SetInteractionAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    targetUserId,
                    type,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Usuario autenticado -> delega el seguimiento del usuario indicado -> ISocialGraphService
        [Authorize]
        public async Task<FollowStatePayload> FollowUser(
            Guid targetUserId,
            [Service] ISocialGraphService socialGraphService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialGraphService.FollowUserAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    targetUserId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Actor autenticado -> delega dejar de seguir al usuario indicado -> ISocialGraphService
        [Authorize]
        public async Task<FollowStatePayload> UnfollowUser(
            Guid targetUserId,
            [Service] ISocialGraphService socialGraphService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await socialGraphService.UnfollowUserAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    targetUserId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Administrador o Profesor -> delega el alta del recurso de la materia -> IAcademicService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public async Task<AcademicResource> AddAcademicResource(
            int subjectId,
            string title,
            string? description,
            AcademicResourceCategory? category,
            int? version,
            string? fileUrl,
            string? externalUrl,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.AddAcademicResourceAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId,
                    title,
                    description,
                    category,
                    version,
                    fileUrl,
                    externalUrl,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> delega con su ID y rol el alta por URL -> IAcademicService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public async Task<AcademicResource> UploadAcademicResource(
            int subjectId,
            string title,
            string? description,
            AcademicResourceCategory? category,
            int? version,
            string? fileUrl,
            string? externalUrl,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.AddAcademicResourceAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId,
                    title,
                    description,
                    category,
                    version,
                    fileUrl,
                    externalUrl,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> delega con su ID y rol el borrado del recurso -> IAcademicService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public async Task<AcademicResource> DeleteResource(
            Guid resourceId,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.DeleteResourceAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    resourceId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> delega el cambio de estado del recurso -> IAcademicService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public async Task<AcademicResource> ToggleAcademicResourceStatus(
            Guid resourceId,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.ToggleAcademicResourceStatusAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    resourceId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> delega guardar progreso por usuario y materia -> AcademicProgress
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public async Task<AcademicProgress> UpsertAcademicProgress(
            Guid userId,
            int subjectId,
            decimal? score,
            AcademicProgressStatus status,
            string? notes,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.UpsertAcademicProgressAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    userId,
                    subjectId,
                    score,
                    status,
                    notes,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador -> delega sincronizar notas SIU de la materia indicada -> IAcademicService
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public async Task<SiuSyncResult> SyncSiuGrades(
            int subjectId,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.SyncSiuGradesAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    subjectId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Administrador o Profesor -> guarda nota y traduce conflictos -> nota o CONCURRENCY_CONFLICT
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        [GraphQLName("saveSectionGrade")]
        public async Task<SectionGrade> SaveSectionGrade(
            SectionGradeInput input,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.SaveSectionGradeAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    GetAuthenticatedRole(httpContextAccessor),
                    input,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (DbUpdateConcurrencyException)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage("Conflicto de concurrencia: la nota fue modificada por otro usuario.").SetCode("CONCURRENCY_CONFLICT").Build());
            }
        }

        // Estudiante -> delega emitir su certificado de la carrera indicada -> IAcademicService
        [Authorize(Roles = new[] { GraphQlRoles.Student })]
        [GraphQLName("issueRegularStudentCertificate")]
        public async Task<RegularStudentCertificate> IssueRegularStudentCertificate(
            int careerId,
            [Service] IAcademicService academicService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await academicService.IssueRegularStudentCertificateAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    careerId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega marcar como leída una notificación por ID -> Notification
        [Authorize]
        public async Task<Notification> MarkNotificationRead(
            Guid notificationId,
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await notificationService.MarkReadAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    notificationId,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega marcar todas como leídas y devuelve el total -> GraphQL
        [Authorize]
        public async Task<int> MarkAllNotificationsRead(
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await notificationService.MarkAllReadAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega habilitar o deshabilitar avisos por tipo -> preferencia
        [Authorize]
        public async Task<NotificationPreference> UpdateNotificationPreference(
            NotificationType type,
            bool isEnabled,
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await notificationService.UpdatePreferenceAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    type,
                    isEnabled,
                    cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Empleador o Administrador -> crea la oferta, intenta publicar el evento y notifica -> JobOffer
        [Authorize(Roles = new[] { GraphQlRoles.Employer, GraphQlRoles.Administrator })]
        public async Task<JobOffer> CreateJobOffer(
            string title,
            string company,
            string description,
            string location,
            IReadOnlyList<int>? careerIds,
            [Service] IJobService jobService,
            [Service] INotificationService notificationService,
            [Service] ITopicEventSender eventSender,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid employerId = GetAuthenticatedUserId(httpContextAccessor);
                string? role = GetAuthenticatedRole(httpContextAccessor);
                JobOffer jobOffer = await jobService.CreateJobOfferAsync(
                    employerId,
                    role,
                    title,
                    company,
                    description,
                    location,
                    careerIds,
                    cancellationToken);

                try
                {
                    await eventSender.SendAsync(JobOfferTopics.Created, jobOffer, cancellationToken);
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    logger.LogWarning(
                        ex,
                        "Job offer {JobOfferId} persisted but real-time publication failed.",
                        jobOffer.Id);
                }

                Guid[] recipients = await jobService.GetJobNotificationRecipientIdsAsync(
                    employerId,
                    jobOffer.Id,
                    cancellationToken);
                await notificationService.CreateNotificationsAsync(
                    recipients,
                    NotificationType.JobOffer,
                    $"Nueva oferta laboral: {jobOffer.Title} en {jobOffer.Company}.",
                    $"/empleos?jobOfferId={jobOffer.Id:D}",
                    cancellationToken);

                return jobOffer;
            }
            catch (InvalidOperationException ex)
            {
                throw new GraphQLException(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Empleador o Administrador -> delega la edición de su oferta activa -> oferta actualizada
        [Authorize(Roles = new[] { GraphQlRoles.Employer, GraphQlRoles.Administrator })]
        public async Task<JobOffer> UpdateJobOffer(
            Guid jobOfferId, string title, string company, string description, string location,
            IReadOnlyList<int>? careerIds,
            [Service] IJobService jobService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await jobService.UpdateJobOfferAsync(
                    GetAuthenticatedUserId(httpContextAccessor), GetAuthenticatedRole(httpContextAccessor),
                    jobOfferId, title, company, description, location, careerIds, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Personal de moderación -> delega acciones según el rol -> oferta gestionada
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public Task<JobOffer> SetJobOfferAdminStatus(
            Guid offerId, bool? isActive, bool? isHighPriority, string? reviewNote,
            [Service] IJobService jobService, [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => jobService.SetJobOfferAdminStatusAsync(
                GetAuthenticatedUserId(httpContextAccessor), offerId, isActive, isHighPriority, reviewNote, cancellationToken));

        // Autor autenticado -> envía el motivo de apelación -> publicación pendiente
        [Authorize]
        public Task<Inquiry> SubmitInquiryAppeal(
            Guid inquiryId, string reason, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => moderationService.SubmitInquiryAppealAsync(
                GetAuthenticatedUserId(httpContextAccessor), inquiryId, reason, cancellationToken));

        // Moderación -> envía la decisión y el mensaje opcional -> publicación apelada
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public Task<Inquiry> RespondToInquiryAppeal(
            Guid inquiryId, string action, string? moderatorMessage, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => moderationService.RespondToInquiryAppealAsync(
                GetAuthenticatedUserId(httpContextAccessor), inquiryId, action, moderatorMessage, cancellationToken));

        // Autor autenticado -> reenvía texto corregido al servicio -> publicación en revisión
        [Authorize]
        public Task<Inquiry> UpdateAppealedInquiry(
            Guid inquiryId, string title, string content, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => moderationService.UpdateAppealedInquiryAsync(
                GetAuthenticatedUserId(httpContextAccessor), inquiryId, title, content, cancellationToken));

        // Autor autenticado -> envía el motivo -> comentario apelado
        [Authorize]
        public Task<Comment> SubmitCommentAppeal(
            Guid commentId, string reason, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => moderationService.SubmitCommentAppealAsync(
                GetAuthenticatedUserId(httpContextAccessor), commentId, reason, cancellationToken));

        // Moderación -> aplica su decisión y mensaje -> comentario apelado
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Moderator })]
        public Task<Comment> RespondToCommentAppeal(
            Guid commentId, string action, string? moderatorMessage, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => moderationService.RespondToCommentAppealAsync(
                GetAuthenticatedUserId(httpContextAccessor), commentId, action, moderatorMessage, cancellationToken));

        // Autor habilitado -> envía el contenido corregido -> comentario en revisión
        [Authorize]
        public Task<Comment> UpdateAppealedComment(
            Guid commentId, string content, [Service] IModerationService moderationService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => moderationService.UpdateAppealedCommentAsync(
                GetAuthenticatedUserId(httpContextAccessor), commentId, content, cancellationToken));

        // Administrador -> envía profesor y nota al servicio -> ticket derivado
        [Authorize(Roles = new[] { GraphQlRoles.Administrator })]
        public Task<SupportTicket> DeriveSupportTicketToProfessor(
            Guid ticketId, Guid professorId, string derivationNote, [Service] ISupportTicketService ticketService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => ticketService.DeriveAsync(
                GetAuthenticatedUserId(httpContextAccessor), ticketId, professorId, derivationNote, cancellationToken));

        // Usuario autenticado -> envía asunto y descripción a soporte -> ticket pendiente
        [Authorize]
        public Task<SupportTicket> CreateSupportTicket(
            string subject, string description, [Service] ISupportTicketService ticketService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => ticketService.CreateAsync(
                GetAuthenticatedUserId(httpContextAccessor), subject, description, cancellationToken));

        // Administrador o profesor asignado -> envía la decisión y respuesta -> ticket resuelto
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public Task<SupportTicket> ResolveSupportTicket(
            Guid ticketId, string status, string adminResponse, [Service] ISupportTicketService ticketService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => ticketService.ResolveAsync(
                GetAuthenticatedUserId(httpContextAccessor), ticketId, status, adminResponse, cancellationToken));

        // Usuario autenticado -> valida participación y estado -> comenta, apela o eleva la prioridad
        [Authorize]
        public Task<SupportTicket> AddSupportTicketComment(
            Guid ticketId, string message, [Service] ISupportTicketService ticketService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => ticketService.AddCommentAsync(
                GetAuthenticatedUserId(httpContextAccessor), ticketId, message, cancellationToken));

        // Administrador o profesor asignado -> aplica el estado y la nota opcional -> ticket actualizado
        [Authorize(Roles = new[] { GraphQlRoles.Administrator, GraphQlRoles.Professor })]
        public Task<SupportTicket> UpdateSupportTicketStatus(
            Guid ticketId, string status, string? note, [Service] ISupportTicketService ticketService,
            [Service] IHttpContextAccessor httpContextAccessor, CancellationToken cancellationToken) =>
            RunWorkflowAsync(() => ticketService.UpdateStatusAsync(
                GetAuthenticatedUserId(httpContextAccessor), ticketId, status, note, cancellationToken));

        // Empleador o Administrador -> desactiva su oferta a través del servicio -> oferta cerrada
        [Authorize(Roles = new[] { GraphQlRoles.Employer, GraphQlRoles.Administrator })]
        public async Task<JobOffer> CloseJobOffer(
            Guid jobOfferId,
            [Service] IJobService jobService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await jobService.CloseJobOfferAsync(
                    GetAuthenticatedUserId(httpContextAccessor), GetAuthenticatedRole(httpContextAccessor),
                    jobOfferId, cancellationToken);
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Postulante y versión de CV -> guarda la postulación y publica el aviso -> resumen
        [Authorize(Roles = new[] { GraphQlRoles.Student, GraphQlRoles.Graduate, GraphQlRoles.Moderator })]
        public async Task<ApplicationSummary> ApplyWithCv(
            Guid jobOfferId, string expectedCvVersion, [Service] IJobService jobs,
            [Service] INotificationService notifications, [Service] IHttpContextAccessor http,
            CancellationToken cancellationToken)
        {
            try
            {
                var result = await jobs.ApplyWithCvAsync(GetAuthenticatedUserId(http), GetAuthenticatedRole(http),
                    jobOfferId, expectedCvVersion, cancellationToken);
                if (result.NotificationId is Guid notificationId)
                    await notifications.PublishCommittedAsync(notificationId, cancellationToken);
                return result.Application;
            }
            catch (ApplicationCvException ex)
            {
                throw new GraphQLException(ErrorBuilder.New().SetMessage(ex.Message).SetCode(ex.Code).Build());
            }
        }

        // Postulante habilitado -> postula y notifica al empleador -> JobApplication
        [Authorize(Roles = new[] { GraphQlRoles.Student, GraphQlRoles.Graduate, GraphQlRoles.Moderator })]
        public async Task<JobApplication> ApplyToJob(
            Guid jobOfferId,
            [Service] IJobService jobService,
            [Service] INotificationService notificationService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid applicantId = GetAuthenticatedUserId(httpContextAccessor);
                JobApplication application = await jobService.ApplyToJobAsync(
                    applicantId,
                    GetAuthenticatedRole(httpContextAccessor),
                    jobOfferId,
                    cancellationToken);

                await notificationService.CreateNotificationsAsync(
                    new[] { application.JobOffer.EmployerId },
                    NotificationType.JobApplication,
                    $"{application.Applicant.FirstName} {application.Applicant.LastName} se postulo a {application.JobOffer.Title}.",
                    $"/empleos/mis-ofertas?applicationId={application.Id:D}&offerId={jobOfferId:D}",
                    cancellationToken);

                return application;
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Empleador o Administrador -> notifica y solo en Reviewed o Rejected intenta correo -> estado
        [Authorize(Roles = new[] { GraphQlRoles.Employer, GraphQlRoles.Administrator })]
        public async Task<JobApplication> UpdateApplicationStatus(
            Guid applicationId,
            JobApplicationStatus status,
            [Service] IJobService jobService,
            [Service] INotificationService notificationService,
            [Service] IEmailSender emailSender,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid actorId = GetAuthenticatedUserId(httpContextAccessor);
                JobApplication application = await jobService.UpdateApplicationStatusAsync(
                    actorId,
                    GetAuthenticatedRole(httpContextAccessor),
                    applicationId,
                    status,
                    cancellationToken);

                string statusLabel = status switch
                {
                    JobApplicationStatus.Reviewed => "revisada",
                    JobApplicationStatus.Rejected => "rechazada",
                    _ => "actualizada"
                };

                await notificationService.CreateNotificationsAsync(
                    new[] { application.ApplicantId },
                    NotificationType.JobApplication,
                    $"Tu postulacion a {application.JobOffer.Title} fue {statusLabel}.",
                    $"/empleos?applicationId={application.Id:D}&jobOfferId={application.JobOfferId:D}",
                    cancellationToken);

                if (status is JobApplicationStatus.Reviewed or JobApplicationStatus.Rejected)
                {
                    await TrySendApplicationStatusEmailAsync(
                        application,
                        statusLabel,
                        emailSender,
                        logger,
                        cancellationToken);
                }

                return application;
            }
            catch (InvalidOperationException ex)
            {
                throw CreateUserError(ex.Message);
            }
            catch (ArgumentException ex)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Envío -> intenta publicar a remitente y receptor y propaga cancelación solicitada -> Message
        [Authorize]
        public async Task<Message> SendMessage(
            Guid receiverId,
            string content,
            [Service] IMessagingService messagingService,
            [Service] ITopicEventSender eventSender,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid senderId = GetAuthenticatedUserId(httpContextAccessor);
                Message message = await messagingService.SendMessageAsync(
                    senderId,
                    receiverId,
                    content,
                    cancellationToken);

                try
                {
                    await eventSender.SendAsync(
                        PrivateMessageTopics.ForUser(senderId),
                        message,
                        cancellationToken);
                    await eventSender.SendAsync(
                        PrivateMessageTopics.ForUser(receiverId),
                        message,
                        cancellationToken);
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    logger.LogWarning(
                        ex,
                        "Message {MessageId} persisted but real-time publication failed.",
                        message.Id);
                }

                return message;
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Envío -> intenta publicar a remitente y receptor y propaga cancelación solicitada -> Message
        [Authorize]
        public async Task<Message> SendPrivateMessage(
            PrivateMessageInput input,
            [Service] IMessagingService messagingService,
            [Service] ITopicEventSender eventSender,
            [Service] IHttpContextAccessor httpContextAccessor,
            [Service] ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            try
            {
                Guid senderId = GetAuthenticatedUserId(httpContextAccessor);
                Message message = await messagingService.SendPrivateMessageAsync(
                    senderId,
                    input.ReceiverId,
                    input.ClientMessageId,
                    input.Content,
                    input.UploadIds,
                    cancellationToken);

                try
                {
                    await eventSender.SendAsync(
                        PrivateMessageTopics.ForUser(senderId),
                        message,
                        cancellationToken);
                    await eventSender.SendAsync(
                        PrivateMessageTopics.ForUser(input.ReceiverId),
                        message,
                        cancellationToken);
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    logger.LogWarning(
                        ex,
                        "Message {MessageId} persisted but real-time publication failed.",
                        message.Id);
                }

                return message;
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // Usuario autenticado -> delega marcar la conversación con otherUserId como leída -> servicio
        [Authorize]
        public async Task<MarkConversationReadPayload> MarkConversationRead(
            Guid otherUserId,
            [Service] IMessagingService messagingService,
            [Service] IHttpContextAccessor httpContextAccessor,
            CancellationToken cancellationToken)
        {
            try
            {
                return await messagingService.MarkConversationReadAsync(
                    GetAuthenticatedUserId(httpContextAccessor),
                    otherUserId,
                    cancellationToken);
            }
            catch (ArgumentException ex)
            {
                throw new GraphQLException(ex.Message);
            }
        }

        // ClaimTypes.NameIdentifier -> exige un GUID válido o lanza un error -> GraphQL
        private static Guid GetAuthenticatedUserId(IHttpContextAccessor httpContextAccessor)
        {
            string? value = httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(value, out Guid userId))
                throw new GraphQLException("No se pudo identificar al usuario autenticado.");
            return userId;
        }

        // Conexión HTTP -> toma la IP remota o usa unknown si falta -> limitador o autenticación Entra
        private static string GetClientSource(IHttpContextAccessor httpContextAccessor)
        {
            return httpContextAccessor.HttpContext?.Connection.RemoteIpAddress?.ToString()
                ?? "unknown";
        }

        // HTTP -> usa la cabecera o TraceIdentifier si está vacía -> correlación o null sin contexto
        private static string? GetCorrelationId(
            IHttpContextAccessor httpContextAccessor)
        {
            HttpContext? context = httpContextAccessor.HttpContext;
            if (context is null)
                return null;

            string? responseValue = context.Response
                .Headers[CorrelationIdMiddleware.HeaderName]
                .FirstOrDefault();
            return string.IsNullOrWhiteSpace(responseValue)
                ? context.TraceIdentifier
                : responseValue;
        }

        // Decisión de límite -> registra el rechazo y distingue indisponibilidad de cuota -> GraphQL
        private static void EnsureEmployerRequestAllowed(
            MagicLinkRateLimitDecision decision,
            ILogger<Mutation> logger)
        {
            if (decision.IsAllowed)
                return;

            logger.LogWarning(
                "Employer request rejected by the operation-specific limiter. Reason: {ReasonCode}.",
                decision.ReasonCode);
            IErrorBuilder builder = ErrorBuilder.New()
                .SetMessage(
                    decision.ReasonCode == "provider-unavailable"
                        ? "El formulario no está disponible temporalmente. Intenta nuevamente más tarde."
                        : "Se alcanzó el límite temporal de solicitudes. Intenta nuevamente más tarde.")
                .SetCode(
                    decision.ReasonCode == "provider-unavailable"
                        ? "EMPLOYER_REQUEST_TEMPORARILY_UNAVAILABLE"
                        : "EMPLOYER_REQUEST_RATE_LIMITED");
            if (decision.RetryAfter.HasValue)
            {
                builder.SetExtension(
                    "retryAfterSeconds",
                    Math.Max(
                        1,
                        (int)Math.Ceiling(
                            decision.RetryAfter.Value.TotalSeconds)));
            }

            throw new GraphQLException(builder.Build());
        }

        // Límite de registro -> registra el rechazo y distingue indisponibilidad de cuota -> GraphQL
        private static void EnsurePublicRegistrationAllowed(
            MagicLinkRateLimitDecision decision,
            ILogger<Mutation> logger)
        {
            if (decision.IsAllowed)
                return;

            logger.LogWarning(
                "Public registration rejected by the operation-specific limiter. Reason: {ReasonCode}.",
                decision.ReasonCode);
            IErrorBuilder builder = ErrorBuilder.New()
                .SetMessage(
                    decision.ReasonCode == "provider-unavailable"
                        ? "El registro no está disponible temporalmente. Intenta nuevamente más tarde."
                        : "Se alcanzó el límite temporal de registros. Intenta nuevamente más tarde.")
                .SetCode(
                    decision.ReasonCode == "provider-unavailable"
                        ? "REGISTRATION_TEMPORARILY_UNAVAILABLE"
                        : "REGISTRATION_RATE_LIMITED");
            if (decision.RetryAfter.HasValue)
            {
                builder.SetExtension(
                    "retryAfterSeconds",
                    Math.Max(
                        1,
                        (int)Math.Ceiling(decision.RetryAfter.Value.TotalSeconds)));
            }

            throw new GraphQLException(builder.Build());
        }

        // EmployerRequestException -> conserva mensaje y código al mapear -> GraphQLException
        private static GraphQLException CreateEmployerRequestError(
            EmployerRequestException exception)
        {
            return new GraphQLException(
                ErrorBuilder.New()
                    .SetMessage(exception.Message)
                    .SetCode(exception.Code)
                    .Build());
        }

        // Límite de Magic Link -> registra el rechazo y distingue indisponibilidad de cuota -> GraphQL
        private static void EnsureMagicLinkRequestAllowed(
            MagicLinkRateLimitDecision decision,
            string operation,
            ILogger<Mutation> logger)
        {
            if (decision.IsAllowed)
                return;

            logger.LogWarning(
                "Magic Link {Operation} rejected by the operation-specific limiter. Reason: {ReasonCode}.",
                operation,
                decision.ReasonCode);
            string code = decision.ReasonCode == "provider-unavailable"
                ? "AUTH_TEMPORARILY_UNAVAILABLE"
                : "AUTH_RATE_LIMITED";
            string message = decision.ReasonCode == "provider-unavailable"
                ? "El acceso temporal no esta disponible en este momento. Intenta nuevamente mas tarde."
                : "Se alcanzo el limite temporal de intentos. Intenta nuevamente mas tarde.";

            IErrorBuilder builder = ErrorBuilder.New()
                .SetMessage(message)
                .SetCode(code);
            if (decision.RetryAfter.HasValue)
            {
                builder.SetExtension(
                    "retryAfterSeconds",
                    Math.Max(1, (int)Math.Ceiling(decision.RetryAfter.Value.TotalSeconds)));
            }

            throw new GraphQLException(builder.Build());
        }

        // ClaimTypes.Role -> comprueba si el rol es Administrador o Moderador -> bool
        private static bool CanModerate(IHttpContextAccessor httpContextAccessor)
        {
            string? role = httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);
            return role is "Administrador" or "Moderador";
        }

        private static string? GetAuthenticatedRole(IHttpContextAccessor httpContextAccessor)
        {
            return httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.Role);
        }

        // Operación de escritura -> traduce validación y conflicto de edición -> error de usuario
        private static async Task<T> RunWorkflowAsync<T>(Func<Task<T>> operation)
        {
            try
            {
                return await operation();
            }
            catch (DbUpdateConcurrencyException)
            {
                throw CreateUserError("El registro cambió. Volvé a cargarlo antes de intentar de nuevo.");
            }
            catch (Exception ex) when (ex is InvalidOperationException or ArgumentException)
            {
                throw CreateUserError(ex.Message);
            }
        }

        // Mensaje de error -> lo mapea con el código USER_ERROR -> GraphQLException
        private static GraphQLException CreateUserError(string message)
        {
            return new GraphQLException(
                ErrorBuilder.New()
                    .SetMessage(message)
                    .SetCode("USER_ERROR")
                    .Build());
        }

        // StudentEnrollmentException -> conserva mensaje y código al mapear -> GraphQLException
        private static GraphQLException CreateStudentEnrollmentError(
            StudentEnrollmentException exception)
        {
            return new GraphQLException(
                ErrorBuilder.New()
                    .SetMessage(exception.Message)
                    .SetCode(exception.Code)
                    .Build());
        }

        // Correo -> intenta enviar, propaga cancelación solicitada y registra otros fallos -> fin
        private static async Task TrySendApplicationStatusEmailAsync(
            JobApplication application,
            string statusLabel,
            IEmailSender emailSender,
            ILogger<Mutation> logger,
            CancellationToken cancellationToken)
        {
            string? recipient = application.Applicant.Account?.Email;
            if (string.IsNullOrWhiteSpace(recipient))
            {
                logger.LogWarning(
                    "Application {ApplicationId} changed status but applicant email is missing.",
                    application.Id);
                return;
            }

            string applicantName = $"{application.Applicant.FirstName} {application.Applicant.LastName}".Trim();
            if (string.IsNullOrWhiteSpace(applicantName))
                applicantName = "postulante";

            string subject = "Actualizacion de tu postulacion en OneITB";
            string body = BuildApplicationStatusEmailBody(application, applicantName, statusLabel);

            try
            {
                await emailSender.SendAsync(recipient, subject, body, cancellationToken);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception ex)
            {
                logger.LogWarning(
                    ex,
                    "Application {ApplicationId} status changed but email delivery failed.",
                    application.Id);
            }
        }

        // Postulación -> compone el aviso con oferta, empresa y estado -> cuerpo del correo
        private static string BuildApplicationStatusEmailBody(
            JobApplication application,
            string applicantName,
            string statusLabel)
        {
            return
                $"Hola {applicantName},\n\n" +
                "Tu postulacion en OneITB cambio de estado.\n\n" +
                $"Oferta: {application.JobOffer.Title}\n" +
                $"Empresa: {application.JobOffer.Company}\n" +
                $"Estado actual: {statusLabel}\n\n" +
                "Podes revisar el detalle desde la seccion Empleos de la plataforma.\n\n" +
                "Equipo OneITB";
        }

        // Año de cursada -> rechaza valores presentes fuera de 1 a 6 -> GraphQLException
        private static void ValidateSubjectYear(int? year)
        {
            if (year.HasValue && (year.Value < 1 || year.Value > 6))
                throw new GraphQLException("El año de cursada debe estar entre 1 y 6.");
        }

        // Materia -> valida año, carrera activa y correlativas válidas sin autorreferencia -> tupla
        private static async Task<(Career Career, List<Subject> Prerequisites)> LoadSubjectAcademicDataAsync(
            OneItbContext context,
            int careerId,
            int? year,
            IReadOnlyList<int>? prerequisiteIds,
            int? subjectId,
            CancellationToken cancellationToken)
        {
            ValidateSubjectYear(year);

            Career career = await context.Careers
                .SingleOrDefaultAsync(
                    item => item.Id == careerId && item.IsActive,
                    cancellationToken)
                ?? throw new GraphQLException("La carrera seleccionada no existe o esta inactiva.");

            int[] normalizedIds = prerequisiteIds?
                .Distinct()
                .ToArray() ?? Array.Empty<int>();

            if (subjectId.HasValue && normalizedIds.Contains(subjectId.Value))
                throw new GraphQLException("Una materia no puede ser correlativa de si misma.");

            List<Subject> prerequisites = await context.Subjects
                .Where(item => normalizedIds.Contains(item.Id) && item.IsActive && item.CareerId == careerId)
                .OrderBy(item => item.Name)
                .ToListAsync(cancellationToken);

            if (prerequisites.Count != normalizedIds.Length)
                throw new GraphQLException("Todas las correlativas deben existir, estar activas y pertenecer a la carrera seleccionada.");

            return (career, prerequisites);
        }
    }
}
