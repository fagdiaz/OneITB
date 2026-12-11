using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using Services.Notifications;

namespace Services.Jobs
{
    public sealed partial class JobService : IJobService
    {
        private const int MaxTitleLength = 180;
        private const int MaxCompanyLength = 160;
        private const int MaxDescriptionLength = 2000;
        private const int MaxLocationLength = 160;

        private readonly OneItbContext _context;

        private readonly IDbContextFactory<OneItbContext>? _contextFactory;
        private readonly INotificationService? _notifications;

        public JobService(OneItbContext context, IDbContextFactory<OneItbContext>? contextFactory = null,
            INotificationService? notifications = null)
        {
            _context = context;
            _contextFactory = contextFactory;
            _notifications = notifications;
        }

        // Usuario y estado -> filtra titularidad y carreras activas -> ofertas ordenadas por prioridad
        public IQueryable<JobOffer> GetJobOffers(bool onlyActive, Guid? currentUserId, IReadOnlyList<int>? careerIds = null)
        {
            IQueryable<JobOffer> query = JobOfferGraph(currentUserId);

            if (currentUserId is Guid userId)
            {
                var actor = _context.Users.AsNoTracking().Where(user => user.Id == userId);
                query = query.Where(offer =>
                    (offer.EmployerId == userId || !actor.Any(user => user.Role == "Empleador")) &&
                    (!actor.Any(user => user.Role == "Profesor") ||
                     offer.TargetCareers.Any(target => target.Career.IsActive &&
                         actor.Any(user => user.IsActive && user.UserCareers.Any(link => link.CareerId == target.CareerId)))));
            }

            if (onlyActive)
                query = query.Where(offer => offer.IsActive);
            else if (currentUserId is Guid viewerId)
            {
                var viewer = _context.Users.AsNoTracking().Where(user => user.Id == viewerId && user.IsActive);
                query = query.Where(offer =>
                    offer.IsActive ||
                    offer.EmployerId == viewerId ||
                    viewer.Any(user => user.Role == "Administrador" || user.Role == "Moderador"));
            }
            else
                query = query.Where(offer => offer.IsActive);

            if (careerIds is not null)
            {
                if (careerIds.Count > 100)
                    return query.Where(offer => false);

                int[] targetIds = careerIds.Where(id => id > 0).Distinct().ToArray();
                query = query.Where(offer => offer.TargetCareers.Any(target =>
                    target.Career.IsActive && targetIds.Contains(target.CareerId)));
            }

            return query
                .OrderByDescending(offer => offer.IsHighPriority)
                .ThenByDescending(offer => offer.CreatedAt)
                .ThenByDescending(offer => offer.Id);
        }

        // Titular -> valida rol y filtra por EmployerId -> ofertas propias con todas las postulaciones
        public IQueryable<JobOffer> GetMyJobOffers(Guid employerId, string? employerRole)
        {
            EnsureCanCreateJobOffer(employerRole);

            return JobOfferGraph(includeAllApplications: true)
                .Where(offer => offer.EmployerId == employerId)
                .OrderByDescending(offer => offer.CreatedAt)
                .ThenByDescending(offer => offer.Id);
        }

        // Datos de oferta -> valida rol, titular activo y campos requeridos -> JobOffer activa guardada
        public async Task<JobOffer> CreateJobOfferAsync(
            Guid employerId,
            string? employerRole,
            string title,
            string company,
            string description,
            string location,
            IReadOnlyList<int>? careerIds = null,
            CancellationToken cancellationToken = default)
        {
            EnsureCanCreateJobOffer(employerRole);

            int[] targetIds = await ValidateCareerIdsAsync(careerIds, cancellationToken);
            if (!await _context.Users.AsNoTracking().AnyAsync(
                user => user.Id == employerId && user.IsActive && user.Role == employerRole, cancellationToken))
                throw new InvalidOperationException("Usuario empleador no encontrado o inactivo.");

            var jobOffer = new JobOffer
            {
                Id = Guid.NewGuid(),
                EmployerId = employerId,
                Title = NormalizeRequired(title, MaxTitleLength, "titulo"),
                Company = NormalizeRequired(company, MaxCompanyLength, "empresa"),
                Description = NormalizeRequired(description, MaxDescriptionLength, "descripcion"),
                Location = NormalizeRequired(location, MaxLocationLength, "ubicacion"),
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            foreach (int careerId in targetIds)
                jobOffer.TargetCareers.Add(new JobOfferCareer { JobOfferId = jobOffer.Id, CareerId = careerId });

            _context.JobOffers.Add(jobOffer);
            await _context.SaveChangesAsync(cancellationToken);

            return await JobOfferGraph()
                .SingleAsync(offer => offer.Id == jobOffer.Id, cancellationToken);
        }

        // Titular activo -> valida campos y actualiza su oferta abierta -> oferta guardada
        public async Task<JobOffer> UpdateJobOfferAsync(
            Guid actorId,
            string? actorRole,
            Guid jobOfferId,
            string title,
            string company,
            string description,
            string location,
            IReadOnlyList<int>? careerIds = null,
            CancellationToken cancellationToken = default)
        {
            JobOffer offer = await LoadOwnedOfferAsync(actorId, actorRole, jobOfferId, cancellationToken);
            if (!offer.IsActive)
                throw new InvalidOperationException("La oferta está cerrada.");

            int[] targetIds = await ValidateCareerIdsAsync(careerIds, cancellationToken);
            var currentCareers = await _context.JobOfferCareers
                .Where(target => target.JobOfferId == offer.Id)
                .ToListAsync(cancellationToken);
            string normalizedTitle = NormalizeRequired(title, MaxTitleLength, "título");
            string normalizedCompany = NormalizeRequired(company, MaxCompanyLength, "empresa");
            string normalizedDescription = NormalizeRequired(description, MaxDescriptionLength, "descripción");
            string normalizedLocation = NormalizeRequired(location, MaxLocationLength, "ubicación");
            offer.Title = normalizedTitle;
            offer.Company = normalizedCompany;
            offer.Description = normalizedDescription;
            offer.Location = normalizedLocation;
            _context.JobOfferCareers.RemoveRange(currentCareers.Where(target => !targetIds.Contains(target.CareerId)));
            foreach (int careerId in targetIds.Except(currentCareers.Select(target => target.CareerId)))
                _context.JobOfferCareers.Add(new JobOfferCareer { JobOfferId = offer.Id, CareerId = careerId });

            await _context.SaveChangesAsync(cancellationToken);
            return await JobOfferGraph(includeAllApplications: true)
                .SingleAsync(item => item.Id == offer.Id, cancellationToken);
        }

        // Personal activo -> valida alcance de la acción y vigencia del titular -> oferta gestionada
        public async Task<JobOffer> SetJobOfferAdminStatusAsync(
            Guid actorId, Guid offerId, bool? isActive, bool? isHighPriority, string? reviewNote,
            CancellationToken cancellationToken = default)
        {
            string? role = await _context.Users.AsNoTracking()
                .Where(user => user.Id == actorId && user.IsActive)
                .Select(user => user.Role)
                .SingleOrDefaultAsync(cancellationToken);
            if (role is not ("Administrador" or "Moderador"))
                throw new InvalidOperationException("Solo el personal de moderación puede gestionar ofertas laborales.");
            if (role == "Moderador" && (isActive is null || isHighPriority.HasValue || reviewNote is not null))
                throw new InvalidOperationException("Moderación solo puede cambiar la vigencia de una oferta laboral.");

            bool onlyDeactivate = isActive == false && isHighPriority is null && reviewNote is null;
            JobOffer offer = await _context.JobOffers.SingleOrDefaultAsync(
                item => item.Id == offerId && (onlyDeactivate ||
                    (item.Employer.IsActive && (
                        (item.Employer.Role == "Administrador" && reviewNote == null) ||
                        (item.Employer.Role == "Empleador" && _context.EmployerRequests.Any(request =>
                            request.ProvisionedUserId == item.EmployerId && request.Status == EmployerRequestStatus.Approved))))),
                cancellationToken)
                ?? throw new InvalidOperationException("La oferta no existe o su titular no está habilitado.");

            string? note = reviewNote is null ? null : NormalizeRequired(reviewNote, 450, "nota de revisión");
            offer.IsActive = isActive ?? offer.IsActive;
            offer.IsHighPriority = isHighPriority ?? offer.IsHighPriority;

            if (note is null)
                await _context.SaveChangesAsync(cancellationToken);
            else
                await NotificationService.SaveWithNotificationsAsync(
                    _context, _notifications, new[] { offer.EmployerId }, NotificationType.JobOffer,
                    $"Se solicitó revisar tu oferta laboral: {note}",
                    $"/empleos/mis-ofertas?offerId={offer.Id:D}", cancellationToken);

            return await JobOfferGraph()
                .SingleAsync(item => item.Id == offer.Id, cancellationToken);
        }

        // Titular activo -> desactiva su oferta y conserva las postulaciones -> oferta cerrada
        public async Task<JobOffer> CloseJobOfferAsync(
            Guid actorId,
            string? actorRole,
            Guid jobOfferId,
            CancellationToken cancellationToken = default)
        {
            JobOffer offer = await LoadOwnedOfferAsync(actorId, actorRole, jobOfferId, cancellationToken);
            offer.IsActive = false;
            await _context.SaveChangesAsync(cancellationToken);
            return await JobOfferGraph(includeAllApplications: true)
                .SingleAsync(item => item.Id == offer.Id, cancellationToken);
        }

        // Solicitud -> valida rol, usuario y oferta activos y rechaza duplicados -> postulación Pending
        public async Task<JobApplication> ApplyToJobAsync(
            Guid applicantId,
            string? applicantRole,
            Guid jobOfferId,
            CancellationToken cancellationToken = default)
        {
            EnsureCanApplyToJob(applicantRole);

            bool applicantExists = await _context.Users
                .AsNoTracking()
                .AnyAsync(user => user.Id == applicantId && user.IsActive, cancellationToken);
            if (!applicantExists)
                throw new InvalidOperationException("Usuario postulante no encontrado o inactivo.");

            JobOffer offer = await _context.JobOffers
                .AsNoTracking()
                .SingleOrDefaultAsync(item => item.Id == jobOfferId && item.IsActive, cancellationToken)
                ?? throw new InvalidOperationException("La oferta laboral no existe o no esta activa.");

            JobApplication? existing = await JobApplicationGraph()
                .SingleOrDefaultAsync(item => item.JobOfferId == jobOfferId && item.ApplicantId == applicantId, cancellationToken);
            if (existing is not null)
                throw new InvalidOperationException("Ya estas postulado a esta oferta laboral.");

            var application = new JobApplication
            {
                Id = Guid.NewGuid(),
                JobOfferId = offer.Id,
                ApplicantId = applicantId,
                AppliedAt = DateTime.UtcNow,
                Status = JobApplicationStatus.Pending
            };

            _context.JobApplications.Add(application);
            await _context.SaveChangesAsync(cancellationToken);

            return await JobApplicationGraph()
                .SingleAsync(item => item.Id == application.Id, cancellationToken);
        }

        // Cambio de estado -> valida rol y titularidad de la oferta -> postulación actualizada
        public async Task<JobApplication> UpdateApplicationStatusAsync(
            Guid actorId,
            string? actorRole,
            Guid applicationId,
            JobApplicationStatus status,
            CancellationToken cancellationToken = default)
        {
            EnsureCanCreateJobOffer(actorRole);

            JobApplication application = await _context.JobApplications
                .Include(item => item.JobOffer)
                .SingleOrDefaultAsync(item => item.Id == applicationId, cancellationToken)
                ?? throw new InvalidOperationException("Postulacion no encontrada.");

            if (application.JobOffer.EmployerId != actorId)
                throw new InvalidOperationException("Solo el creador de la oferta puede modificar el estado de esta postulacion.");

            application.Status = status;
            await _context.SaveChangesAsync(cancellationToken);

            return await JobApplicationGraph()
                .SingleAsync(item => item.Id == application.Id, cancellationToken);
        }

        // Oferta y usuarios activos -> restringe avisos de profesores a carreras coincidentes -> destinatarios
        public async Task<Guid[]> GetJobNotificationRecipientIdsAsync(
            Guid excludedUserId, Guid offerId,
            CancellationToken cancellationToken = default)
        {
            return await _context.Users
                .AsNoTracking()
                .Where(user => user.IsActive && user.Id != excludedUserId && user.Role != "Empleador" &&
                    (user.Role != "Profesor" || user.UserCareers.Any(link =>
                        _context.JobOfferCareers.Any(target => target.JobOfferId == offerId &&
                            target.CareerId == link.CareerId && target.Career.IsActive))))
                .Select(user => user.Id)
                .ToArrayAsync(cancellationToken);
        }

        // IDs recibidos -> exige selección y valida carreras activas sin duplicados -> IDs de destino
        private async Task<int[]> ValidateCareerIdsAsync(
            IReadOnlyList<int>? careerIds, CancellationToken cancellationToken)
        {
            if (careerIds is null || careerIds.Count == 0)
                throw new ArgumentException("Debés seleccionar al menos una carrera.");

            int[] distinctIds = careerIds.Distinct().ToArray();
            int activeCount = await _context.Careers.AsNoTracking()
                .CountAsync(career => distinctIds.Contains(career.Id) && career.IsActive, cancellationToken);
            if (activeCount != distinctIds.Length)
                throw new ArgumentException("Seleccioná solo carreras activas y válidas.");

            return distinctIds;
        }

        // Actor y oferta -> exige rol y titular activo en base de datos -> oferta rastreada
        private async Task<JobOffer> LoadOwnedOfferAsync(
            Guid actorId,
            string? actorRole,
            Guid jobOfferId,
            CancellationToken cancellationToken)
        {
            EnsureCanCreateJobOffer(actorRole);
            return await _context.JobOffers.SingleOrDefaultAsync(
                offer => offer.Id == jobOfferId && offer.EmployerId == actorId &&
                    offer.Employer.IsActive &&
                    (offer.Employer.Role == "Empleador" || offer.Employer.Role == "Administrador"),
                cancellationToken)
                ?? throw new InvalidOperationException("La oferta no está disponible para esta cuenta.");
        }

        // JobOffers -> incluye empleador y postulaciones según opciones -> consulta AsNoTracking
        private IQueryable<JobOffer> JobOfferGraph(
            Guid? currentUserId = null,
            bool includeAllApplications = false)
        {
            IQueryable<JobOffer> query = _context.JobOffers
                .AsNoTracking()
                .Include(offer => offer.TargetCareers)
                .ThenInclude(target => target.Career)
                .Include(offer => offer.Employer)
                .ThenInclude(employer => employer.Account)
                .AsSplitQuery();

            if (includeAllApplications)
            {
                query = query
                    .Include(offer => offer.Applications)
                    .ThenInclude(application => application.Applicant)
                    .ThenInclude(applicant => applicant.Account)
                    .AsSplitQuery();
            }
            else if (currentUserId.HasValue)
            {
                Guid userId = currentUserId.Value;
                query = query
                    .Include(offer => offer.Applications.Where(application => application.ApplicantId == userId))
                    .ThenInclude(application => application.Applicant)
                    .ThenInclude(applicant => applicant.Account)
                    .AsSplitQuery();
            }

            return query;
        }

        // JobApplications -> incluye oferta, empleador, postulante y cuentas -> consulta AsNoTracking
        private IQueryable<JobApplication> JobApplicationGraph()
        {
            return _context.JobApplications
                .AsNoTracking()
                .Include(application => application.JobOffer)
                .ThenInclude(offer => offer.Employer)
                .ThenInclude(employer => employer.Account)
                .Include(application => application.Applicant)
                .ThenInclude(applicant => applicant.Account)
                .AsSplitQuery();
        }

        // Rol recibido -> admite solo Empleador o Administrador (ordinal) -> gestión de ofertas
        private static void EnsureCanCreateJobOffer(string? role)
        {
            if (string.Equals(role, "Administrador", StringComparison.Ordinal) ||
                string.Equals(role, "Empleador", StringComparison.Ordinal))
            {
                return;
            }

            throw new InvalidOperationException("Solo empleadores o administradores pueden publicar ofertas laborales.");
        }

        // Rol recibido -> admite perfiles académicos y Moderador -> postulación
        private static void EnsureCanApplyToJob(string? role)
        {
            if (role is "Estudiante" or "Egresado" or "Moderador")
            {
                return;
            }

            throw new InvalidOperationException("Tu rol no permite postularte a ofertas laborales.");
        }

        // Valor de campo -> recorta espacios y exige longitud entre 1 y el máximo -> texto normalizado
        private static string NormalizeRequired(string? value, int maxLength, string fieldName)
        {
            string normalized = value?.Trim() ?? string.Empty;

            if (normalized.Length == 0)
                throw new ArgumentException($"El campo {fieldName} es obligatorio.");

            if (normalized.Length > maxLength)
                throw new ArgumentException($"El campo {fieldName} no puede superar {maxLength} caracteres.");

            return normalized;
        }
    }
}
