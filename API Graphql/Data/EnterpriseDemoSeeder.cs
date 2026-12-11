using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using OneItb.Entities.Models;

namespace OneItb.Data
{
    internal static class EnterpriseDemoSeeder
    {
        private static readonly DateTime SeedStart =
            DateTime.SpecifyKind(new DateTime(2026, 7, 1, 9, 0, 0), DateTimeKind.Utc);

        public static readonly Guid Admin1Id = StableGuid("enterprise-user:admin1@itbeltran.com.ar");
        public static readonly Guid Admin2Id = StableGuid("enterprise-user:admin2@itbeltran.com.ar");
        public static readonly Guid Moderator1Id = StableGuid("enterprise-user:moderador1@itbeltran.com.ar");
        public static readonly Guid ProfessorAds1Id = StableGuid("enterprise-user:profesor1.ads@itbeltran.com.ar");
        public static readonly Guid StudentAds1Id = StableGuid("enterprise-user:estudiante1.ads@itbeltran.com.ar");
        public static readonly Guid Employer1Id = StableGuid("enterprise-user:empleador1@itbeltran.com.ar");
        public static readonly Guid Employer2Id = StableGuid("enterprise-user:empleador2@itbeltran.com.ar");
        private const string Employer1Avatar = "/demo-uom-logo.svg";
        private static readonly Guid Graduate1Id = StableGuid("enterprise-user:egresado1@itbeltran.com.ar");

        private static readonly EnterpriseCareer[] Careers =
        {
            new("ADS", "Analisis de Sistemas"),
            new("DI", "Diseno Industrial"),
            new("ENF", "Enfermeria"),
            new("RAD", "Radiologia"),
            new("HSAL", "Higiene Seguridad y Ambiente Laboral"),
            new("CM", "Comunicacion Multimedial"),
            new("AC", "Administracion Contable"),
            new("APYME", "Administracion de PyMES"),
            new("CDIA", "Ciencia de Datos e Inteligencia Artificial")
        };

        private static readonly EnterpriseSubject[] Subjects =
        {
            new("PROG1", "Programacion I", "ADS", 1),
            new("BDD", "Base de Datos", "ADS", 2),
            new("ISOFT", "Ingenieria de Software", "ADS", 3),
            new("ESTAP", "Estadistica Aplicada", "CDIA", 1),
            new("ML", "Machine Learning", "CDIA", 2),
            new("NOSQL", "Bases de Datos NoSQL", "CDIA", 3)
        };

        private static readonly EnterpriseUser[] Users =
        {
            new("admin1@itbeltran.com.ar", "Admin", "Uno", "Administrador", "Administrador principal de la plataforma academica.", Array.Empty<string>()),
            new("admin2@itbeltran.com.ar", "Admin", "Dos", "Administrador", "Administrador de soporte institucional y auditoria.", Array.Empty<string>()),
            new("moderador1@itbeltran.com.ar", "Moderador", "Institucional", "Moderador", "Responsable de convivencia, reportes y trazabilidad de moderacion.", Array.Empty<string>()),
            new("profesor1.ads@itbeltran.com.ar", "Profesor", "Sistemas Uno", "Profesor", "Docente de programacion, bases de datos y arquitectura.", new[] { "ADS" }),
            new("profesor2.ads@itbeltran.com.ar", "Profesor", "Sistemas Dos", "Profesor", "Docente de ingenieria de software y gestion de proyectos.", new[] { "ADS" }),
            new("profesor1.cdia@itbeltran.com.ar", "Profesor", "Datos Uno", "Profesor", "Docente de estadistica aplicada y ciencia de datos.", new[] { "CDIA" }),
            new("profesor2.cdia@itbeltran.com.ar", "Profesor", "Datos Dos", "Profesor", "Docente de machine learning y bases no relacionales.", new[] { "CDIA" }),
            new("estudiante1.ads@itbeltran.com.ar", "Estudiante", "Sistemas Uno", "Estudiante", "Estudiante avanzado con interes en desarrollo web full-stack.", new[] { "ADS" }),
            new("estudiante2.ads@itbeltran.com.ar", "Estudiante", "Sistemas Dos", "Estudiante", "Estudiante de sistemas orientado a calidad y DevOps.", new[] { "ADS" }),
            new("estudiante1.cdia@itbeltran.com.ar", "Estudiante", "Datos Uno", "Estudiante", "Estudiante de ciencia de datos interesado en analitica aplicada.", new[] { "CDIA" }),
            new("estudiante2.cdia@itbeltran.com.ar", "Estudiante", "Datos Dos", "Estudiante", "Estudiante de inteligencia artificial orientado a producto.", new[] { "CDIA" }),
            new("egresado1@itbeltran.com.ar", "Egresado", "Sistemas", "Egresado", "Egresado que acompana a estudiantes con experiencia profesional.", new[] { "ADS" }),
            new("egresado2@itbeltran.com.ar", "Egresado", "Datos", "Egresado", "Egresado especializado en datos y automatizacion.", new[] { "CDIA" }),
            new("empleador1@itbeltran.com.ar", "Empleador", "Tecnologia", "Empleador", "Empresa de software interesada en perfiles junior del instituto.", Array.Empty<string>()),
            new("empleador2@itbeltran.com.ar", "Empleador", "Innovacion", "Empleador", "Consultora que publica oportunidades para estudiantes y egresados.", Array.Empty<string>())
        };

        // Contexto y hash -> fija participación del moderador en chat y siembra por etapas -> datos demo
        public static async Task SeedAsync(
            OneItbContext context,
            string demoPassword,
            Func<string, string> hashPassword,
            CancellationToken cancellationToken = default,
            bool? includeModeratorMessages = null)
        {
            ArgumentNullException.ThrowIfNull(hashPassword);
            string passwordHash = hashPassword(demoPassword);

            bool includeModerator = includeModeratorMessages ??
                (!string.Equals(context.Database.ProviderName, "Microsoft.EntityFrameworkCore.InMemory", StringComparison.Ordinal) ||
                 string.Equals(Environment.GetEnvironmentVariable("ONEITB_INCLUDE_MODERATOR_MESSAGES"), "true", StringComparison.OrdinalIgnoreCase) ||
                 string.Equals(Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"), "Development", StringComparison.OrdinalIgnoreCase));

            await SeedCareersAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedSubjectsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedAccountsAsync(context, passwordHash, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedUsersAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedEmployerRequestsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedUserCareersAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedCourseSectionsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedSubjectPrerequisitesAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedAcademicResourcesAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedAcademicProgressAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedCvDataAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedNotificationPreferencesAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedUserInteractionsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedInquiriesAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedJobOffersAsync(context, cancellationToken);
            await SeedSupportTicketsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedJobApplicationsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedCommentsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedCommunityReportsAsync(context, cancellationToken);
            await SeedPendingAppealsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedRepliesAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedReactionsAsync(context, cancellationToken);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedMessagesAsync(context, cancellationToken, includeModerator);
            await SaveAndClearAsync(context, cancellationToken);

            await SeedNotificationsAsync(context, cancellationToken, includeModerator);
            await SaveAndClearAsync(context, cancellationToken);
        }

        // Careers -> coteja por código o nombre y crea o actualiza -> carreras demo activas
        private static async Task SeedCareersAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            string[] codes = Careers.Select(career => career.Code).ToArray();
            string[] names = Careers.Select(career => career.Name).ToArray();
            List<Career> existing = await context.Careers
                .Where(career => codes.Contains(career.Code) || names.Contains(career.Name))
                .ToListAsync(cancellationToken);

            foreach (EnterpriseCareer seed in Careers)
            {
                Career? career = existing.FirstOrDefault(item => item.Code == seed.Code || item.Name == seed.Name);
                if (career is null)
                {
                    context.Careers.Add(new Career
                    {
                        Code = seed.Code,
                        Name = seed.Name,
                        IsActive = true
                    });
                    continue;
                }

                career.Code = seed.Code;
                career.Name = seed.Name;
                career.IsActive = true;
            }
        }

        // Subjects -> exige la carrera y crea o actualiza por código -> materias demo activas
        private static async Task SeedSubjectsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            string[] careerCodes = Careers.Select(seed => seed.Code).ToArray();
            Dictionary<string, int> careerIds = await context.Careers
                .Where(career => careerCodes.Contains(career.Code))
                .ToDictionaryAsync(career => career.Code, career => career.Id, cancellationToken);

            string[] subjectCodes = Subjects.Select(subject => subject.Code).ToArray();
            List<Subject> existing = await context.Subjects
                .IgnoreQueryFilters()
                .Where(subject => subjectCodes.Contains(subject.Code))
                .ToListAsync(cancellationToken);

            foreach (EnterpriseSubject seed in Subjects)
            {
                if (!careerIds.TryGetValue(seed.CareerCode, out int careerId))
                    throw new InvalidOperationException($"Career {seed.CareerCode} was not seeded.");

                Subject? subject = existing.FirstOrDefault(item => item.Code == seed.Code);
                if (subject is null)
                {
                    context.Subjects.Add(new Subject
                    {
                        Code = seed.Code,
                        Name = seed.Name,
                        CareerId = careerId,
                        Year = seed.Year,
                        IsActive = true
                    });
                    continue;
                }

                subject.Name = seed.Name;
                subject.CareerId = careerId;
                subject.Year = seed.Year;
                subject.IsActive = true;
            }
        }

        // Users y hash demo -> crea cuentas faltantes y habilita MagicLink para empleadores -> Accounts
        private static async Task SeedAccountsAsync(
            OneItbContext context,
            string passwordHash,
            CancellationToken cancellationToken)
        {
            string[] emails = Users.Select(user => user.Email).ToArray();
            List<Account> existingAccounts = await context.Accounts
                .Where(account => emails.Contains(account.Email.ToLower()))
                .ToListAsync(cancellationToken);
            Dictionary<string, Account> existingByEmail = existingAccounts
                .ToDictionary(account => account.Email.ToLowerInvariant());

            foreach (EnterpriseUser user in Users)
            {
                if (existingByEmail.TryGetValue(user.Email, out Account? existing))
                {
                    if (user.Role == "Empleador")
                        existing.MagicLinkEnabled = true;
                    continue;
                }

                context.Accounts.Add(new Account
                {
                    Id = UserId(user.Email),
                    Email = user.Email,
                    PasswordHash = passwordHash,
                    CreatedAt = SeedStart,
                    FailedLoginAttempts = 0,
                    LockoutEnd = null,
                    MagicLinkEnabled = user.Role == "Empleador"
                });
            }
        }

        // Solicitudes demo -> evita duplicados y agrega outbox si existe approvedId y falta -> onboarding
        private static async Task SeedEmployerRequestsAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            Guid approvedId = StableGuid("enterprise-employer-request:approved");
            Guid approved2Id = StableGuid("enterprise-employer-request:approved-2");
            Guid pendingId = StableGuid("enterprise-employer-request:pending");
            Guid rejectedId = StableGuid("enterprise-employer-request:rejected");
            Guid[] managedIds = { approvedId, approved2Id, pendingId, rejectedId };
            HashSet<Guid> existingIds = (await context.EmployerRequests
                    .Where(request => managedIds.Contains(request.Id))
                    .Select(request => request.Id)
                    .ToListAsync(cancellationToken))
                .ToHashSet();

            var seeds = new[]
            {
                new EmployerRequest
                {
                    Id = approvedId,
                    CompanyName = "Tecnología Beltrán Demo",
                    ContactName = "Empleador Tecnología",
                    Email = "empleador1@itbeltran.com.ar",
                    Phone = "+5491112345678",
                    TaxId = "30712345671",
                    Comments = "Empresa demo aprobada para publicar búsquedas laborales.",
                    Status = EmployerRequestStatus.Approved,
                    CreatedAt = SeedStart.AddDays(-4),
                    ProcessedAt = SeedStart.AddDays(-3),
                    ProcessedByAdminId = Admin1Id,
                    ProvisionedUserId = Employer1Id,
                    PrivacyConsentAt = SeedStart.AddDays(-4),
                    EmailDeliveryStatus = EmployerEmailDeliveryStatus.Delivered,
                    LastEmailAttemptAt = SeedStart.AddDays(-3),
                    EmailDeliveryAttempts = 1
                },
                new EmployerRequest
                {
                    Id = approved2Id,
                    CompanyName = "Data Campus Consulting",
                    ContactName = "Empleador Innovación",
                    Email = "empleador2@itbeltran.com.ar",
                    Phone = "+5491112345679",
                    TaxId = "30712345672",
                    Comments = "Consultora demo aprobada para publicar búsquedas laborales.",
                    Status = EmployerRequestStatus.Approved,
                    CreatedAt = SeedStart.AddDays(-4),
                    ProcessedAt = SeedStart.AddDays(-3),
                    ProcessedByAdminId = Admin1Id,
                    ProvisionedUserId = Employer2Id,
                    PrivacyConsentAt = SeedStart.AddDays(-4),
                    EmailDeliveryStatus = EmployerEmailDeliveryStatus.Delivered,
                    LastEmailAttemptAt = SeedStart.AddDays(-3),
                    EmailDeliveryAttempts = 1
                },
                new EmployerRequest
                {
                    Id = pendingId,
                    CompanyName = "Industrias del Sur",
                    ContactName = "Marina López",
                    Email = "contacto@industriasdelsur.com.ar",
                    Phone = "+5491122334455",
                    TaxId = "30123456781",
                    Comments = "Interés en perfiles de sistemas y ciencia de datos.",
                    Status = EmployerRequestStatus.Pending,
                    CreatedAt = SeedStart.AddDays(-2),
                    PrivacyConsentAt = SeedStart.AddDays(-2),
                    EmailDeliveryStatus = EmployerEmailDeliveryStatus.NotRequested
                },
                new EmployerRequest
                {
                    Id = rejectedId,
                    CompanyName = "Servicios Sin Validar",
                    ContactName = "Carlos Revisión",
                    Email = "contacto@servicios-sin-validar.com.ar",
                    Phone = "+5491188776655",
                    TaxId = "30234567892",
                    Comments = "Solicitud conservada como evidencia de moderación administrativa.",
                    Status = EmployerRequestStatus.Rejected,
                    RejectionReason = "No fue posible validar la identidad fiscal declarada.",
                    CreatedAt = SeedStart.AddDays(-6),
                    ProcessedAt = SeedStart.AddDays(-5),
                    ProcessedByAdminId = Admin1Id,
                    PrivacyConsentAt = SeedStart.AddDays(-6),
                    EmailDeliveryStatus = EmployerEmailDeliveryStatus.NotRequested
                }
            };

            string[] activeEmails = await context.EmployerRequests
                .AsNoTracking()
                .Where(request =>
                    request.Status == EmployerRequestStatus.Pending ||
                    request.Status == EmployerRequestStatus.Approved)
                .Select(request => request.Email)
                .ToArrayAsync(cancellationToken);
            string[] activeTaxIds = await context.EmployerRequests
                .AsNoTracking()
                .Where(request =>
                    request.Status == EmployerRequestStatus.Pending ||
                    request.Status == EmployerRequestStatus.Approved)
                .Select(request => request.TaxId)
                .ToArrayAsync(cancellationToken);

            foreach (EmployerRequest seed in seeds)
            {
                if (existingIds.Contains(seed.Id))
                    continue;
                if (seed.Status is EmployerRequestStatus.Pending or EmployerRequestStatus.Approved &&
                    (activeEmails.Contains(seed.Email) || activeTaxIds.Contains(seed.TaxId)))
                {
                    continue;
                }

                context.EmployerRequests.Add(seed);
            }

            Guid outboxId = StableGuid("enterprise-employer-request:approved:outbox");
            bool outboxExists = await context.EmployerOnboardingOutboxMessages
                .AnyAsync(message => message.Id == outboxId, cancellationToken);
            bool approvedRequestExists = existingIds.Contains(approvedId) ||
                context.EmployerRequests.Local.Any(request => request.Id == approvedId);
            if (!outboxExists && approvedRequestExists)
            {
                context.EmployerOnboardingOutboxMessages.Add(
                    new EmployerOnboardingOutboxMessage
                    {
                        Id = outboxId,
                        EmployerRequestId = approvedId,
                        Status = EmployerOutboxStatus.Delivered,
                        CreatedAt = SeedStart.AddDays(-3),
                        NextAttemptAt = SeedStart.AddDays(-3),
                        ProcessedAt = SeedStart.AddDays(-3),
                        Attempts = 1
                    });
            }
        }

        // Usuarios demo -> crea perfiles con teléfono privado o completa datos faltantes -> Users
        private static async Task SeedUsersAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid[] userIds = Users.Select(user => UserId(user.Email)).ToArray();
            Dictionary<Guid, User> existing = await context.Users
                .Where(user => userIds.Contains(user.Id))
                .ToDictionaryAsync(user => user.Id, cancellationToken);

            foreach (EnterpriseUser seed in Users)
            {
                Guid userId = UserId(seed.Email);
                if (!existing.TryGetValue(userId, out User? user))
                {
                    context.Users.Add(new User
                    {
                        Id = userId,
                        FirstName = seed.FirstName,
                        LastName = seed.LastName,
                        Role = seed.Role,
                        Biography = seed.Biography,
                        LinkedIn = $"https://www.linkedin.com/in/{seed.Email.Split('@')[0].Replace('.', '-')}",
                        Facebook = string.Empty,
                        Instagram = string.Empty,
                        Phone = BuildPhone(seed.Email),
                        IsPhonePublic = false,
                        AvatarUrl = userId == Employer1Id ? Employer1Avatar : null,
                        IsActive = true
                    });
                    continue;
                }

                user.FirstName = seed.FirstName;
                user.LastName = seed.LastName;
                user.Role = seed.Role;
                user.Biography ??= seed.Biography;
                user.LinkedIn ??= $"https://www.linkedin.com/in/{seed.Email.Split('@')[0].Replace('.', '-')}";
                user.Phone ??= BuildPhone(seed.Email);
                if (userId == Employer1Id && string.IsNullOrWhiteSpace(user.AvatarUrl))
                    user.AvatarUrl = Employer1Avatar;
                user.IsActive = true;
            }
        }

        // Usuarios y códigos de carrera -> resuelve carreras y agrega vínculos faltantes -> UserCareers
        private static async Task SeedUserCareersAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            string[] careerCodes = Careers.Select(seed => seed.Code).ToArray();
            Dictionary<string, int> careerIds = await context.Careers
                .Where(career => careerCodes.Contains(career.Code))
                .ToDictionaryAsync(career => career.Code, career => career.Id, cancellationToken);

            var desiredLinks = Users
                .SelectMany(user => user.CareerCodes.Select(careerCode => new
                {
                    UserId = UserId(user.Email),
                    CareerCode = careerCode
                }))
                .ToArray();

            Guid[] userIds = desiredLinks.Select(link => link.UserId).Distinct().ToArray();
            int[] careerIdValues = careerIds.Values.ToArray();
            var existingLinks = await context.UserCareers
                .Where(link => userIds.Contains(link.UserId) && careerIdValues.Contains(link.CareerId))
                .Select(link => new { link.UserId, link.CareerId })
                .ToListAsync(cancellationToken);
            HashSet<string> existing = existingLinks
                .Select(link => link.UserId.ToString() + ":" + link.CareerId.ToString())
                .ToHashSet();

            foreach (var link in desiredLinks)
            {
                if (!careerIds.TryGetValue(link.CareerCode, out int careerId))
                    continue;

                string key = link.UserId.ToString() + ":" + careerId.ToString();
                if (existing.Contains(key))
                    continue;

                context.UserCareers.Add(new UserCareer
                {
                    UserId = link.UserId,
                    CareerId = careerId
                });
            }
        }

        // Códigos de materia -> resuelve ambos Id y agrega los vínculos faltantes -> correlatividades
        private static async Task SeedSubjectPrerequisitesAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            string[] codes = Subjects.Select(subject => subject.Code).ToArray();
            Dictionary<string, int> subjectIds = await context.Subjects
                .IgnoreQueryFilters()
                .Where(subject => codes.Contains(subject.Code))
                .ToDictionaryAsync(subject => subject.Code, subject => subject.Id, cancellationToken);

            (string Subject, string Prerequisite)[] desired =
            {
                ("BDD", "PROG1"),
                ("ISOFT", "BDD"),
                ("ML", "ESTAP"),
                ("NOSQL", "ML")
            };

            int[] ids = subjectIds.Values.ToArray();
            var existingLinks = await context.SubjectPrerequisites
                .Where(link => ids.Contains(link.SubjectId) && ids.Contains(link.PrerequisiteId))
                .Select(link => new { link.SubjectId, link.PrerequisiteId })
                .ToListAsync(cancellationToken);
            HashSet<string> existing = existingLinks
                .Select(link => $"{link.SubjectId}:{link.PrerequisiteId}")
                .ToHashSet(StringComparer.Ordinal);

            foreach ((string subjectCode, string prerequisiteCode) in desired)
            {
                if (!subjectIds.TryGetValue(subjectCode, out int subjectId) ||
                    !subjectIds.TryGetValue(prerequisiteCode, out int prerequisiteId))
                {
                    throw new InvalidOperationException(
                        $"Subject prerequisite {subjectCode}/{prerequisiteCode} cannot be seeded.");
                }

                if (existing.Contains($"{subjectId}:{prerequisiteId}"))
                    continue;

                context.SubjectPrerequisites.Add(new SubjectPrerequisite
                {
                    SubjectId = subjectId,
                    PrerequisiteId = prerequisiteId
                });
            }
        }

        // Materias demo -> asigna recursos faltantes al primer docente de la carrera -> AcademicResources
        private static async Task SeedAcademicResourcesAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            string[] subjectCodes = Subjects.Select(subject => subject.Code).ToArray();
            Dictionary<string, Subject> subjectsByCode = await context.Subjects
                .IgnoreQueryFilters()
                .Where(subject => subjectCodes.Contains(subject.Code))
                .ToDictionaryAsync(subject => subject.Code, cancellationToken);

            Guid[] desiredIds = Subjects
                .SelectMany(subject => Enumerable.Range(1, 2)
                    .Select(index => StableGuid($"enterprise-academic-resource:{subject.Code}:{index}")))
                .ToArray();
            HashSet<Guid> existingIds = (await context.AcademicResources
                    .IgnoreQueryFilters()
                    .Where(resource => desiredIds.Contains(resource.Id))
                    .Select(resource => resource.Id)
                    .ToListAsync(cancellationToken))
                .ToHashSet();

            foreach (EnterpriseSubject seed in Subjects)
            {
                if (!subjectsByCode.TryGetValue(seed.Code, out Subject? subject))
                    throw new InvalidOperationException($"Subject {seed.Code} was not seeded.");

                EnterpriseUser uploader = Users.First(user =>
                    user.Role == "Profesor" && user.CareerCodes.Contains(seed.CareerCode));

                for (int index = 1; index <= 2; index++)
                {
                    Guid resourceId = StableGuid($"enterprise-academic-resource:{seed.Code}:{index}");
                    if (existingIds.Contains(resourceId))
                        continue;

                    context.AcademicResources.Add(new AcademicResource
                    {
                        Id = resourceId,
                        SubjectId = subject.Id,
                        UploaderId = UserId(uploader.Email),
                        Title = index == 1
                            ? $"Guia de estudio - {subject.Name}"
                            : $"Material de practica - {subject.Name}",
                        Description = index == 1
                            ? "Resumen docente con conceptos, objetivos y bibliografia de referencia."
                            : "Ejercicios y criterios de autoevaluacion para preparar trabajos y parciales.",
                        ExternalUrl = AcademicResourceUrl(seed.Code),
                        ResourceType = "Link",
                        Category = index == 1
                            ? AcademicResourceCategory.Apunte
                            : AcademicResourceCategory.Examen,
                        Version = 1,
                        CreatedAt = SeedStart.AddDays(4).AddHours(index),
                        IsActive = true
                    });
                }
            }
        }

        // Materias demo -> crea comisiones con docentes y estudiantes de la carrera -> nóminas navegables
        private static async Task SeedCourseSectionsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            const string term = "2026-2C";
            const string code = "Demo A";
            string[] subjectCodes = Subjects.Select(subject => subject.Code).ToArray();
            var subjects = await context.Subjects.AsNoTracking()
                .Where(subject => subjectCodes.Contains(subject.Code))
                .Select(subject => new { subject.Id, subject.Code, subject.CareerId })
                .ToListAsync(cancellationToken);
            Guid[] demoUserIds = Users.Select(user => UserId(user.Email)).ToArray();
            var membersByCareer = (await context.UserCareers.AsNoTracking()
                .Where(link => demoUserIds.Contains(link.UserId) && link.User.IsActive &&
                    (link.User.Role == "Profesor" || link.User.Role == "Estudiante"))
                .Select(link => new { link.CareerId, link.UserId, link.User.Role })
                .ToListAsync(cancellationToken)).ToLookup(link => link.CareerId);
            int[] subjectIds = subjects.Select(subject => subject.Id).ToArray();
            var sections = await context.CourseSections
                .Where(section => subjectIds.Contains(section.SubjectId) && section.Term == term && section.Code == code)
                .Include(section => section.Instructors)
                .Include(section => section.Enrollments)
                .AsSplitQuery()
                .ToDictionaryAsync(section => section.SubjectId, cancellationToken);

            foreach (var subject in subjects)
            {
                if (!sections.TryGetValue(subject.Id, out CourseSection? section))
                {
                    section = new CourseSection
                    {
                        Id = StableGuid($"enterprise-section:{subject.Code}:{term}:{code}"),
                        SubjectId = subject.Id,
                        Term = term,
                        Code = code,
                        CreatedAtUtc = SeedStart
                    };
                    context.CourseSections.Add(section);
                }

                foreach (var member in membersByCareer[subject.CareerId])
                {
                    if (member.Role == "Profesor" && !section.Instructors.Any(link => link.ProfessorId == member.UserId))
                        section.Instructors.Add(new SectionInstructor
                        {
                            SectionId = section.Id, ProfessorId = member.UserId, AssignedAtUtc = SeedStart
                        });
                    if (member.Role == "Estudiante" && !section.Enrollments.Any(link => link.StudentId == member.UserId))
                        section.Enrollments.Add(new SectionEnrollment
                        {
                            SectionId = section.Id, StudentId = member.UserId, EnrolledAtUtc = SeedStart
                        });
                }
            }
        }

        // Alumnos y materias -> asigna estado y docente de la carrera -> progreso académico faltante
        private static async Task SeedAcademicProgressAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            string[] subjectCodes = Subjects.Select(subject => subject.Code).ToArray();
            Dictionary<string, Subject> subjectsByCode = await context.Subjects
                .IgnoreQueryFilters()
                .Where(subject => subjectCodes.Contains(subject.Code))
                .ToDictionaryAsync(subject => subject.Code, cancellationToken);

            EnterpriseUser[] learners = Users
                .Where(user => user.Role is "Estudiante" or "Egresado")
                .ToArray();
            Guid[] learnerIds = learners.Select(learner => UserId(learner.Email)).ToArray();
            int[] subjectIds = subjectsByCode.Values.Select(subject => subject.Id).ToArray();
            var existingProgress = await context.AcademicProgressRecords
                .AsNoTracking()
                .Where(progress => learnerIds.Contains(progress.UserId) && subjectIds.Contains(progress.SubjectId))
                .Select(progress => new { progress.UserId, progress.SubjectId })
                .ToListAsync(cancellationToken);
            var existing = existingProgress.Select(progress => (progress.UserId, progress.SubjectId)).ToHashSet();

            foreach (EnterpriseUser learner in learners)
            {
                Guid learnerId = UserId(learner.Email);
                foreach (string careerCode in learner.CareerCodes)
                {
                    EnterpriseUser assigner = Users.First(user =>
                        user.Role == "Profesor" && user.CareerCodes.Contains(careerCode));
                    EnterpriseSubject[] careerSubjects = Subjects
                        .Where(subject => subject.CareerCode == careerCode)
                        .OrderBy(subject => subject.Year)
                        .ToArray();

                    for (int index = 0; index < careerSubjects.Length; index++)
                    {
                        EnterpriseSubject subjectSeed = careerSubjects[index];
                        if (!subjectsByCode.TryGetValue(subjectSeed.Code, out Subject? subject) ||
                            !existing.Add((learnerId, subject.Id)))
                        {
                            continue;
                        }

                        bool graduate = learner.Role == "Egresado";
                        AcademicProgressStatus status = graduate || index == 0
                            ? AcademicProgressStatus.Approved
                            : index == 1
                                ? AcademicProgressStatus.Regular
                                : AcademicProgressStatus.InProgress;

                        context.AcademicProgressRecords.Add(new AcademicProgress
                        {
                            Id = StableGuid($"enterprise-academic-progress:{learner.Email}:{subjectSeed.Code}"),
                            UserId = learnerId,
                            SubjectId = subject.Id,
                            AssignedById = UserId(assigner.Email),
                            Score = status == AcademicProgressStatus.InProgress
                                ? null
                                : 7.5m + (index * 0.5m),
                            Status = status,
                            Notes = status == AcademicProgressStatus.InProgress
                                ? "Cursada activa con seguimiento docente."
                                : "Registro academico de demostracion validado por el docente.",
                            UpdatedAt = SeedStart.AddDays(6).AddHours(index)
                        });
                    }
                }
            }
        }

        // Perfiles demo elegibles -> completa solo las secciones vacías por usuario -> datos de CV
        private static async Task SeedCvDataAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            EnterpriseUser[] profileUsers = Users
                .Where(user => user.Role is "Profesor" or "Estudiante" or "Egresado" or "Empleador")
                .ToArray();
            Guid[] userIds = profileUsers.Select(user => UserId(user.Email)).ToArray();

            HashSet<Guid> experienceUsers = (await context.UserCvExperiences
                    .Where(item => userIds.Contains(item.UserId))
                    .Select(item => item.UserId)
                    .ToListAsync(cancellationToken))
                .ToHashSet();
            HashSet<Guid> educationUsers = (await context.UserCvEducations
                    .Where(item => userIds.Contains(item.UserId))
                    .Select(item => item.UserId)
                    .ToListAsync(cancellationToken))
                .ToHashSet();
            HashSet<Guid> projectUsers = (await context.UserCvProjects
                    .Where(item => userIds.Contains(item.UserId))
                    .Select(item => item.UserId)
                    .ToListAsync(cancellationToken))
                .ToHashSet();
            HashSet<Guid> skillUsers = (await context.UserCvSkills
                    .Where(item => userIds.Contains(item.UserId))
                    .Select(item => item.UserId)
                    .ToListAsync(cancellationToken))
                .ToHashSet();
            HashSet<Guid> languageUsers = (await context.UserCvLanguages
                    .Where(item => userIds.Contains(item.UserId))
                    .Select(item => item.UserId)
                    .ToListAsync(cancellationToken))
                .ToHashSet();

            foreach (EnterpriseUser user in profileUsers)
            {
                Guid userId = UserId(user.Email);
                string career = user.CareerCodes.FirstOrDefault() switch
                {
                    "ADS" => "Analisis de Sistemas",
                    "CDIA" => "Ciencia de Datos e Inteligencia Artificial",
                    _ => "Vinculacion Institucional"
                };

                if (!experienceUsers.Contains(userId))
                {
                    context.UserCvExperiences.Add(new UserCvExperience
                    {
                        Id = StableGuid($"enterprise-cv-experience:{user.Email}"),
                        UserId = userId,
                        Company = user.Role == "Empleador" ? "Organizacion empleadora" : "Proyecto academico OneITB",
                        Role = user.Role == "Estudiante" ? "Colaborador academico" : user.Role,
                        StartDate = "2025",
                        EndDate = "Actualidad",
                        Location = "Buenos Aires",
                        Description = "Experiencia de demostracion vinculada a tecnologia, colaboracion y mejora continua.",
                        SortOrder = 0
                    });
                }

                if (!educationUsers.Contains(userId))
                {
                    context.UserCvEducations.Add(new UserCvEducation
                    {
                        Id = StableGuid($"enterprise-cv-education:{user.Email}"),
                        UserId = userId,
                        Institution = "Instituto Tecnologico Beltran",
                        Degree = career,
                        StartDate = "2024",
                        EndDate = user.Role == "Egresado" ? "2026" : "En curso",
                        Location = "Avellaneda, Buenos Aires",
                        Description = "Trayectoria formativa incluida en el perfil academico institucional.",
                        SortOrder = 0
                    });
                }

                if (!projectUsers.Contains(userId))
                {
                    context.UserCvProjects.Add(new UserCvProject
                    {
                        Id = StableGuid($"enterprise-cv-project:{user.Email}"),
                        UserId = userId,
                        Name = "OneITB - Comunidad academica",
                        Role = "Participante",
                        StartDate = "2026",
                        EndDate = "2026",
                        Description = "Proyecto interdisciplinario de comunicacion, recursos y empleabilidad.",
                        SortOrder = 0
                    });
                }

                if (!skillUsers.Contains(userId))
                {
                    context.UserCvSkills.Add(new UserCvSkill
                    {
                        Id = StableGuid($"enterprise-cv-skill:{user.Email}"),
                        UserId = userId,
                        Name = user.CareerCodes.Contains("CDIA") ? "Analisis de datos" : "Trabajo colaborativo",
                        Level = "Intermedio",
                        SortOrder = 0
                    });
                }

                if (!languageUsers.Contains(userId))
                {
                    context.UserCvLanguages.Add(new UserCvLanguage
                    {
                        Id = StableGuid($"enterprise-cv-language:{user.Email}"),
                        UserId = userId,
                        Name = "Ingles",
                        Level = "Intermedio",
                        SortOrder = 0
                    });
                }
            }
        }

        // Usuarios y tipos de aviso -> agrega combinaciones faltantes -> NotificationPreferences
        private static async Task SeedNotificationPreferencesAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            Guid[] userIds = Users.Select(user => UserId(user.Email)).ToArray();
            NotificationType[] types = Enum.GetValues<NotificationType>();
            var existingRows = await context.NotificationPreferences
                .Where(preference => userIds.Contains(preference.UserId))
                .Select(preference => new { preference.UserId, preference.Type })
                .ToListAsync(cancellationToken);
            HashSet<string> existing = existingRows
                .Select(preference => $"{preference.UserId:N}:{(int)preference.Type}")
                .ToHashSet(StringComparer.Ordinal);

            foreach (EnterpriseUser user in Users)
            {
                Guid userId = UserId(user.Email);
                foreach (NotificationType type in types)
                {
                    string key = $"{userId:N}:{(int)type}";
                    if (existing.Contains(key))
                        continue;

                    context.NotificationPreferences.Add(new NotificationPreference
                    {
                        Id = StableGuid($"enterprise-notification-preference:{user.Email}:{type}"),
                        UserId = userId,
                        Type = type,
                        IsEnabled = true,
                        UpdatedAt = SeedStart
                    });
                }
            }
        }

        // Usuarios con carrera -> elige otro docente de su carrera -> seguimientos faltantes
        private static async Task SeedUserInteractionsAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            var desired = new List<(Guid Id, Guid ObserverId, Guid TargetId)>();
            foreach (EnterpriseUser observer in Users.Where(user => user.CareerCodes.Length > 0))
            {
                foreach (string careerCode in observer.CareerCodes)
                {
                    EnterpriseUser[] professors = Users
                        .Where(user => user.Role == "Profesor" && user.CareerCodes.Contains(careerCode))
                        .ToArray();
                    EnterpriseUser? target = professors.FirstOrDefault(user => user.Email != observer.Email);
                    if (target is null)
                        continue;

                    desired.Add((
                        StableGuid($"enterprise-follow:{observer.Email}:{target.Email}"),
                        UserId(observer.Email),
                        UserId(target.Email)));
                }
            }

            Guid[] desiredIds = desired.Select(item => item.Id).ToArray();
            HashSet<Guid> existingIds = (await context.UserInteractions
                    .Where(interaction => desiredIds.Contains(interaction.Id))
                    .Select(interaction => interaction.Id)
                    .ToListAsync(cancellationToken))
                .ToHashSet();

            foreach ((Guid id, Guid observerId, Guid targetId) in desired)
            {
                if (existingIds.Contains(id))
                    continue;

                context.UserInteractions.Add(new UserInteraction
                {
                    Id = id,
                    ObserverId = observerId,
                    TargetId = targetId,
                    Type = InteractionType.Follow,
                    CreatedAt = SeedStart.AddDays(2)
                });
            }
        }

        // Usuarios y materias -> agrega publicaciones faltantes con una muestra breve para ADS 1 -> muro
        private static async Task SeedInquiriesAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            string[] subjectCodes = Subjects.Select(seed => seed.Code).ToArray();
            Dictionary<string, Subject> subjectsByCode = await context.Subjects
                .IgnoreQueryFilters()
                .Where(subject => subjectCodes.Contains(subject.Code))
                .ToDictionaryAsync(subject => subject.Code, cancellationToken);

            Guid[] managedInquiryIds = ManagedInquiryIds().ToArray();
            List<Guid> existingIdList = await context.Inquiries
                .IgnoreQueryFilters()
                .Where(inquiry => managedInquiryIds.Contains(inquiry.Id))
                .Select(inquiry => inquiry.Id)
                .ToListAsync(cancellationToken);
            HashSet<Guid> existingIds = existingIdList.ToHashSet();

            int sequence = 0;
            foreach (EnterpriseUser user in Users.Where(user => user.Role is not ("Administrador" or "Empleador")))
            {
                Guid userId = UserId(user.Email);
                int postIndex = 0;
                foreach (string careerCode in user.CareerCodes)
                {
                    foreach (EnterpriseSubject subjectSeed in Subjects.Where(subject => subject.CareerCode == careerCode))
                    {
                        for (int index = 1; index <= 2; index++)
                        {
                            Guid inquiryId = StableGuid($"enterprise-inquiry:{user.Email}:{subjectSeed.Code}:{index}");
                            DateTime publishDate = SeedStart.AddMinutes(sequence++ * 17);
                            postIndex++;
                            if ((userId == StudentAds1Id && postIndex > 3) ||
                                existingIds.Contains(inquiryId) ||
                                !subjectsByCode.TryGetValue(subjectSeed.Code, out Subject? subject))
                            {
                                continue;
                            }

                            var (title, content) = BuildInquiryCopy(user.Role, subjectSeed.Code, index);
                            context.Inquiries.Add(new Inquiry
                            {
                                Id = inquiryId,
                                UserId = userId,
                                SubjectId = subject.Id,
                                Title = title,
                                Content = content,
                                PublishDate = publishDate,
                                IsActive = true
                            });
                        }
                    }
                }
            }
        }

        // Publicaciones y comentarios demo -> conserva reportes existentes y agrega los faltantes -> cola
        private static async Task SeedCommunityReportsAsync(
            OneItbContext context,
            CancellationToken cancellationToken)
        {
            const string professorEmail = "profesor1.ads@itbeltran.com.ar";
            Guid firstInquiryId = StableGuid($"enterprise-inquiry:{professorEmail}:PROG1:1");
            Guid secondInquiryId = StableGuid($"enterprise-inquiry:{professorEmail}:PROG1:2");
            Guid firstCommentId = StableGuid($"enterprise-comment:own:{professorEmail}:{firstInquiryId:N}");
            Guid secondCommentId = StableGuid($"enterprise-comment:own:{professorEmail}:{secondInquiryId:N}");
            Guid studentId = UserId("estudiante2.ads@itbeltran.com.ar");
            (Guid Id, Guid InquiryId, Guid? CommentId, Guid ReporterId, string Reason)[] desired =
            {
                (
                    StableGuid($"enterprise-report:{firstInquiryId:N}:quality"),
                    firstInquiryId, null, studentId,
                    "Contenido duplicado o fuera del alcance de la materia."),
                (
                    StableGuid($"enterprise-report:{secondInquiryId:N}:review"),
                    secondInquiryId, null, Graduate1Id,
                    "Solicito revisión institucional del material compartido."),
                (
                    StableGuid($"enterprise-report:{firstInquiryId:N}:review"),
                    firstInquiryId, null, Graduate1Id,
                    "Revisar si el material corresponde al curso."),
                (
                    StableGuid($"enterprise-report:{firstCommentId:N}:comment"),
                    firstInquiryId, firstCommentId, studentId,
                    "Revisar la pertinencia del comentario."),
                (
                    StableGuid($"enterprise-report:{secondCommentId:N}:comment"),
                    secondInquiryId, secondCommentId, Graduate1Id,
                    "Solicito revisión del comentario en el hilo.")
            };

            var existing = await context.CommunityReports
                .IgnoreQueryFilters()
                .AsNoTracking()
                .Where(report => report.InquiryId == firstInquiryId || report.InquiryId == secondInquiryId)
                .Select(report => new { report.Id, report.InquiryId, report.CommentId, report.ReporterId, report.Status })
                .ToListAsync(cancellationToken);

            foreach ((Guid id, Guid inquiryId, Guid? commentId, Guid reporterId, string reason) in desired)
            {
                if (existing.Any(report => report.Id == id ||
                    (report.Status == "Pending" && report.InquiryId == inquiryId &&
                     report.CommentId == commentId && report.ReporterId == reporterId)))
                    continue;

                context.CommunityReports.Add(new CommunityReport
                {
                    Id = id,
                    InquiryId = inquiryId,
                    CommentId = commentId,
                    ReporterId = reporterId,
                    Reason = reason,
                    Status = "Pending",
                    CreatedAt = SeedStart.AddDays(3)
                });
            }
        }

        // Empleadores demo -> completa ofertas y vínculos faltantes a ADS y CDIA -> JobOffers
        private static async Task SeedJobOffersAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid[] offerIds = ManagedJobOfferIds().ToArray();
            List<Guid> existingIdList = await context.JobOffers.AsNoTracking()
                .Where(offer => offerIds.Contains(offer.Id))
                .Select(offer => offer.Id)
                .ToListAsync(cancellationToken);
            HashSet<Guid> existingIds = existingIdList.ToHashSet();
            var linkedOfferIds = await context.JobOfferCareers.AsNoTracking()
                .Where(target => offerIds.Contains(target.JobOfferId))
                .Select(target => target.JobOfferId)
                .Distinct()
                .ToListAsync(cancellationToken);
            var targetCareerIds = await context.Careers.AsNoTracking()
                .Where(career => career.Code == "ADS" || career.Code == "CDIA")
                .ToDictionaryAsync(career => career.Code, career => career.Id, cancellationToken);

            foreach (EnterpriseUser employer in Users.Where(user => user.Role == "Empleador"))
            {
                for (int index = 1; index <= 2; index++)
                {
                    Guid offerId = StableGuid($"enterprise-job:{employer.Email}:{index}");
                    if (!linkedOfferIds.Contains(offerId))
                    {
                        context.JobOfferCareers.Add(new JobOfferCareer
                        {
                            JobOfferId = offerId,
                            CareerId = targetCareerIds[index == 1 ? "ADS" : "CDIA"]
                        });
                    }
                    if (existingIds.Contains(offerId))
                        continue;

                    context.JobOffers.Add(new JobOffer
                    {
                        Id = offerId,
                        EmployerId = UserId(employer.Email),
                        Title = index == 1 ? "Desarrollador Full-Stack Junior" : "Analista de Datos Junior",
                        Company = employer.Email.StartsWith("empleador1", StringComparison.Ordinal)
                            ? "Beltran Tech Lab"
                            : "Data Campus Consulting",
                        Description = index == 1
                            ? "Participacion en producto academico con React, .NET 8, GraphQL y SQL Server. Se valora portfolio y compromiso con buenas practicas."
                            : "Rol inicial para construir tableros, limpiar datasets y automatizar reportes institucionales con SQL y Python.",
                        Location = index == 1 ? "CABA / Hibrido" : "Remoto con encuentros mensuales",
                        IsActive = true,
                        CreatedAt = SeedStart.AddDays(8).AddHours(index)
                    });
                }
            }
        }

        // IDs estables -> agrega dos apelaciones sin reiniciar sus decisiones -> bandeja demo
        private static async Task SeedPendingAppealsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid appealedInquiryId = StableGuid("enterprise-appeal:inquiry");
            Guid appealedCommentId = StableGuid("enterprise-appeal:comment");
            Guid professorInquiryId = StableGuid("enterprise-inquiry:profesor1.ads@itbeltran.com.ar:PROG1:1");
            Guid authorId = UserId("estudiante2.ads@itbeltran.com.ar");
            DateTime createdAt = SeedStart.AddDays(11);

            if (!await context.Inquiries.IgnoreQueryFilters().AsNoTracking()
                .AnyAsync(inquiry => inquiry.Id == appealedInquiryId, cancellationToken))
            {
                int subjectId = await context.Subjects.IgnoreQueryFilters().AsNoTracking()
                    .Where(subject => subject.Code == "PROG1")
                    .Select(subject => subject.Id)
                    .SingleAsync(cancellationToken);
                context.Inquiries.Add(new Inquiry
                {
                    Id = appealedInquiryId,
                    SubjectId = subjectId,
                    UserId = authorId,
                    Title = "Material complementario de Programación I",
                    Content = "Comparto un resumen de los ejercicios de la última clase.",
                    PublishDate = createdAt,
                    IsActive = false,
                    IsHiddenByModerator = true,
                    AppealCount = 1,
                    AppealStatus = "Pending",
                    AppealReason = "Solicito revisar la desactivación. Puedo aclarar el origen del material compartido."
                });
            }

            if (!await context.Comments.IgnoreQueryFilters().AsNoTracking()
                .AnyAsync(comment => comment.Id == appealedCommentId, cancellationToken))
            {
                context.Comments.Add(new Comment
                {
                    Id = appealedCommentId,
                    InquiryId = professorInquiryId,
                    UserId = authorId,
                    Content = "La consigna del ejercicio sobre ciclos podría aclarar el caso inicial.",
                    CreatedAt = createdAt.AddMinutes(5),
                    IsActive = false,
                    IsHiddenByModerator = true,
                    AppealCount = 1,
                    AppealStatus = "Pending",
                    AppealReason = "Mi comentario se refería a la consigna. Quisiera reformularlo para que quede claro."
                });
            }
        }

        // IDs estables -> agrega tickets y comentarios que falten -> ejemplos de soporte
        private static async Task SeedSupportTicketsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid pendingId = StableGuid("enterprise-support-ticket:student-pending");
            Guid approvedId = StableGuid("enterprise-support-ticket:graduate-approved");
            Guid derivedId = StableGuid("enterprise-support-ticket:prog1-derived");
            var existing = await context.SupportTickets
                .Where(ticket => ticket.Id == pendingId || ticket.Id == approvedId || ticket.Id == derivedId)
                .ToDictionaryAsync(ticket => ticket.Id, cancellationToken);

            if (!existing.ContainsKey(pendingId))
            {
                DateTime createdAt = SeedStart.AddDays(9);
                DateTime latestFollowUpExample = DateTime.UtcNow.AddDays(-10);
                if (createdAt > latestFollowUpExample)
                    createdAt = latestFollowUpExample;

                context.SupportTickets.Add(new SupportTicket
                {
                    Id = pendingId,
                    UserId = StudentAds1Id,
                    Subject = "Consulta sobre inscripción a materias",
                    Description = "Necesito ayuda para revisar las materias disponibles en mi carrera.",
                    CreatedAt = createdAt
                });
            }

            if (!existing.ContainsKey(approvedId))
            {
                context.SupportTickets.Add(new SupportTicket
                {
                    Id = approvedId,
                    UserId = Graduate1Id,
                    Subject = "Confirmación del perfil de egresado",
                    Description = "Solicité ayuda para confirmar la actualización de mi perfil.",
                    Status = "Approved",
                    ResolutionNote = "Verificamos la actualización del perfil y cerramos la solicitud.",
                    ResolvedByUserId = Admin2Id,
                    CreatedAt = SeedStart.AddDays(8),
                    UpdatedAt = SeedStart.AddDays(10),
                    ResolvedAt = SeedStart.AddDays(10)
                });
            }

            if (!existing.TryGetValue(derivedId, out SupportTicket? derived))
            {
                derived = new SupportTicket
                {
                    Id = derivedId,
                    UserId = StudentAds1Id,
                    Subject = "Solicitud de revisión de nota en Programación I",
                    Description = "Solicito revisar la nota del primer parcial. La devolución y la nota publicada difieren.",
                    Status = "InProgress",
                    AssignedProfessorId = ProfessorAds1Id,
                    DerivationNote = "Revisar el primer parcial y confirmar la calificación registrada con la devolución.",
                    CreatedAt = SeedStart.AddDays(10),
                    UpdatedAt = SeedStart.AddDays(11).AddMinutes(30)
                };
                context.SupportTickets.Add(derived);
            }
            else if (derived.Status == "DerivedToProfessor")
            {
                derived.Status = "InProgress";
            }

            if (derived.Status != "InProgress" || derived.AssignedProfessorId != ProfessorAds1Id ||
                derived.UserId != StudentAds1Id)
                return;

            var demoComments = new[]
            {
                new SupportTicketComment
                {
                    Id = StableGuid("enterprise-support-ticket-comment:prog1-professor"),
                    TicketId = derivedId, AuthorId = ProfessorAds1Id, CreatedAt = SeedStart.AddDays(11),
                    Message = "Voy a comparar la calificación publicada con la planilla del primer parcial."
                },
                new SupportTicketComment
                {
                    Id = StableGuid("enterprise-support-ticket-comment:prog1-student"),
                    TicketId = derivedId, AuthorId = StudentAds1Id, CreatedAt = SeedStart.AddDays(11).AddMinutes(30),
                    Message = "Gracias. En la devolución del parcial figura un 8."
                }
            };
            Guid[] demoCommentIds = demoComments.Select(comment => comment.Id).ToArray();
            var existingCommentIds = await context.SupportTicketComments.AsNoTracking()
                .Where(comment => demoCommentIds.Contains(comment.Id))
                .Select(comment => comment.Id).ToListAsync(cancellationToken);
            context.SupportTicketComments.AddRange(demoComments.Where(comment => !existingCommentIds.Contains(comment.Id)));
        }

        // Ofertas activas y postulantes demo -> distribuye por turno y omite duplicados -> JobApplications
        private static async Task SeedJobApplicationsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid[] applicationIds = ManagedJobApplicationIds().ToArray();
            var desiredPairs = BuildManagedJobApplicationPairs();

            List<JobApplication> existingApplications = await context.JobApplications
                .Where(application => applicationIds.Contains(application.Id))
                .ToListAsync(cancellationToken);
            List<JobApplication> existingPairApplications = await context.JobApplications
                .Where(application => desiredPairs.OfferIds.Contains(application.JobOfferId)
                    && desiredPairs.ApplicantIds.Contains(application.ApplicantId))
                .ToListAsync(cancellationToken);

            HashSet<Guid> existingIds = existingApplications
                .Concat(existingPairApplications)
                .Select(application => application.Id)
                .ToHashSet();
            HashSet<string> existingPairs = existingApplications
                .Concat(existingPairApplications)
                .Select(application => JobApplicationPairKey(application.JobOfferId, application.ApplicantId))
                .ToHashSet(StringComparer.Ordinal);

            Guid[] offerIds = ManagedJobOfferIds().ToArray();
            List<JobOffer> offers = await context.JobOffers
                .Where(offer => offerIds.Contains(offer.Id) && offer.IsActive)
                .OrderBy(offer => offer.CreatedAt)
                .ToListAsync(cancellationToken);

            if (offers.Count == 0)
                return;

            EnterpriseUser[] applicants = Users
                .Where(user => user.Role is "Estudiante" or "Egresado")
                .ToArray();

            for (int index = 0; index < applicants.Length; index++)
            {
                EnterpriseUser applicant = applicants[index];
                JobOffer offer = offers[index % offers.Count];
                Guid applicationId = StableGuid($"enterprise-job-application:{applicant.Email}:{offer.Id:N}");
                Guid applicantId = UserId(applicant.Email);
                string pairKey = JobApplicationPairKey(offer.Id, applicantId);
                if (existingIds.Contains(applicationId) || existingPairs.Contains(pairKey))
                    continue;

                context.JobApplications.Add(new JobApplication
                {
                    Id = applicationId,
                    JobOfferId = offer.Id,
                    ApplicantId = applicantId,
                    AppliedAt = offer.CreatedAt.AddHours(2 + index),
                    Status = index % 4 == 0
                        ? JobApplicationStatus.Reviewed
                        : JobApplicationStatus.Pending
                });
                existingIds.Add(applicationId);
                existingPairs.Add(pairKey);
            }
        }

        // Usuarios y publicaciones demo -> asigna más hilos al docente ADS -> comentarios raíz faltantes
        private static async Task SeedCommentsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid[] managedInquiryIds = ManagedInquiryIds().ToArray();
            List<Inquiry> inquiries = await context.Inquiries
                .IgnoreQueryFilters()
                .Where(inquiry => managedInquiryIds.Contains(inquiry.Id))
                .OrderBy(inquiry => inquiry.PublishDate)
                .ThenBy(inquiry => inquiry.Id)
                .ToListAsync(cancellationToken);

            Guid[] desiredCommentIds = Users
                .SelectMany(user => RootCommentTargets(UserId(user.Email), inquiries)
                    .Select(target => StableGuid($"enterprise-comment:{target.Scope}:{user.Email}:{target.Inquiry.Id:N}")))
                .ToArray();
            List<Guid> existingIdList = await context.Comments
                .IgnoreQueryFilters()
                .Where(comment => desiredCommentIds.Contains(comment.Id))
                .Select(comment => comment.Id)
                .ToListAsync(cancellationToken);
            HashSet<Guid> existingIds = existingIdList.ToHashSet();

            foreach (EnterpriseUser user in Users)
            {
                foreach (var (inquiry, scope) in RootCommentTargets(UserId(user.Email), inquiries))
                {
                    AddRootCommentIfMissing(context, existingIds, user, inquiry, scope);
                }
            }
        }

        // Usuarios y comentarios raíz -> limita las respuestas ajenas por cuenta demo -> respuestas nuevas
        private static async Task SeedRepliesAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid[] managedInquiryIds = ManagedInquiryIds().ToArray();
            List<Comment> rootComments = await context.Comments
                .IgnoreQueryFilters()
                .Where(comment => comment.ParentCommentId == null && managedInquiryIds.Contains(comment.InquiryId))
                .OrderBy(comment => comment.CreatedAt)
                .ThenBy(comment => comment.Id)
                .ToListAsync(cancellationToken);

            Guid[] desiredReplyIds = Users
                .SelectMany(user => rootComments
                    .Where(comment => comment.UserId != UserId(user.Email))
                    .Take(UserId(user.Email) == StudentAds1Id ? 1 : 2)
                    .Select(comment => StableGuid($"enterprise-reply:{user.Email}:{comment.Id:N}")))
                .ToArray();

            List<Guid> existingIdList = await context.Comments
                .IgnoreQueryFilters()
                .Where(comment => desiredReplyIds.Contains(comment.Id))
                .Select(comment => comment.Id)
                .ToListAsync(cancellationToken);
            HashSet<Guid> existingIds = existingIdList.ToHashSet();

            foreach (EnterpriseUser user in Users)
            {
                Guid userId = UserId(user.Email);
                int replyLimit = userId == StudentAds1Id ? 1 : 2;
                foreach (Comment parent in rootComments.Where(comment => comment.UserId != userId).Take(replyLimit))
                {
                    Guid replyId = StableGuid($"enterprise-reply:{user.Email}:{parent.Id:N}");
                    if (existingIds.Contains(replyId))
                        continue;

                    context.Comments.Add(new Comment
                    {
                        Id = replyId,
                        InquiryId = parent.InquiryId,
                        UserId = userId,
                        ParentCommentId = parent.Id,
                        Content = "Gracias por la aclaración. La voy a incorporar al apunte compartido antes de la próxima clase.",
                        CreatedAt = parent.CreatedAt.AddMinutes(12),
                        IsActive = true
                    });
                }
            }
        }

        // Publicaciones demo -> distribuye Me gusta de otros usuarios según el autor -> reacciones faltantes
        private static async Task SeedReactionsAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            Guid[] managedInquiryIds = ManagedInquiryIds().ToArray();
            var inquiryPositions = managedInquiryIds.Select((id, index) => (id, index))
                .ToDictionary(entry => entry.id, entry => entry.index);
            List<Inquiry> inquiries = await context.Inquiries
                .IgnoreQueryFilters()
                .Where(inquiry => managedInquiryIds.Contains(inquiry.Id))
                .ToListAsync(cancellationToken);
            Guid[] userIds = Users.Select(user => UserId(user.Email)).ToArray();

            var existingReactions = await context.Reactions
                .IgnoreQueryFilters()
                .Where(reaction => managedInquiryIds.Contains(reaction.InquiryId))
                .Select(reaction => new { reaction.InquiryId, reaction.UserId })
                .ToListAsync(cancellationToken);
            var existing = existingReactions.Select(reaction => (reaction.InquiryId, reaction.UserId)).ToHashSet();

            foreach (Inquiry inquiry in inquiries)
            {
                int inquiryIndex = inquiryPositions[inquiry.Id];
                int reactionLimit = inquiry.UserId == StudentAds1Id || inquiry.UserId == Graduate1Id ? 1 : 4;
                IEnumerable<Guid> reactors = userIds.Where(id => id != inquiry.UserId)
                    .Skip(inquiryIndex % 3)
                    .Take(reactionLimit);
                if (inquiry.UserId == ProfessorAds1Id)
                {
                    reactors = reactors.Append(StudentAds1Id);
                }

                foreach (Guid userId in reactors)
                {
                    if (!existing.Add((inquiry.Id, userId)))
                        continue;

                    context.Reactions.Add(new Reaction
                    {
                        Id = StableGuid($"enterprise-reaction:{inquiry.Id:N}:{userId:N}"),
                        InquiryId = inquiry.Id,
                        UserId = userId,
                        CreatedAt = inquiry.PublishDate.AddMinutes(30 + inquiryIndex)
                    });
                }
            }
        }

        // Usuarios del chat -> elige dos pares por usuario y alterna el remitente -> mensajes faltantes
        private static async Task SeedMessagesAsync(OneItbContext context, CancellationToken cancellationToken, bool includeModerator = false)
        {
            Guid[] messageIds = ManagedMessageIds(includeModerator).ToArray();
            List<Guid> existingIdList = await context.Messages
                .Where(message => messageIds.Contains(message.Id))
                .Select(message => message.Id)
                .ToListAsync(cancellationToken);
            HashSet<Guid> existingIds = existingIdList.ToHashSet();

            EnterpriseUser[] messagingUsers = MessagingUsers(includeModerator);
            for (int userIndex = 0; userIndex < messagingUsers.Length; userIndex++)
            {
                EnterpriseUser owner = messagingUsers[userIndex];
                for (int partnerOffset = 1; partnerOffset <= 2; partnerOffset++)
                {
                    EnterpriseUser partner =
                        messagingUsers[(userIndex + partnerOffset) % messagingUsers.Length];
                    for (int messageIndex = 0; messageIndex < 10; messageIndex++)
                    {
                        Guid messageId = StableGuid($"enterprise-message:{owner.Email}:{partner.Email}:{messageIndex}");
                        if (existingIds.Contains(messageId))
                            continue;

                        bool ownerSends = messageIndex % 2 == 0;
                        context.Messages.Add(new Message
                        {
                            Id = messageId,
                            SenderId = ownerSends ? UserId(owner.Email) : UserId(partner.Email),
                            ReceiverId = ownerSends ? UserId(partner.Email) : UserId(owner.Email),
                            Content = BuildMessageContent(owner, partner, messageIndex),
                            SentAt = SeedStart.AddDays(12).AddMinutes(userIndex * 150 + partnerOffset * 60 + messageIndex * 5),
                            IsRead = messageIndex < 8
                        });
                    }
                }
            }
        }

        // Actividad demo -> elige destinatarios por evento y agrega avisos faltantes -> Notifications
        private static async Task SeedNotificationsAsync(OneItbContext context, CancellationToken cancellationToken, bool includeModerator = false)
        {
            var notifications = new List<Notification>();
            Guid[] managedInquiryIds = ManagedInquiryIds().ToArray();
            Guid[] managedJobOfferIds = ManagedJobOfferIds().ToArray();
            Guid[] managedJobApplicationIds = ManagedJobApplicationIds().ToArray();

            List<Comment> rootComments = await context.Comments
                .IgnoreQueryFilters()
                .Include(comment => comment.Inquiry)
                .Where(comment => comment.ParentCommentId == null && managedInquiryIds.Contains(comment.InquiryId))
                .OrderBy(comment => comment.CreatedAt)
                .Take(24)
                .ToListAsync(cancellationToken);

            foreach (Comment comment in rootComments.Where(comment => comment.UserId != comment.Inquiry.UserId))
            {
                notifications.Add(new Notification
                {
                    Id = StableGuid($"enterprise-notification:comment:{comment.Id:N}"),
                    UserId = comment.Inquiry.UserId,
                    Type = NotificationType.SocialComment,
                    Message = "Nuevo comentario en una publicacion del muro academico.",
                    ActionUrl = "/feed",
                    IsRead = false,
                    CreatedAt = comment.CreatedAt.AddMinutes(2)
                });
            }

            List<Comment> replies = await context.Comments
                .IgnoreQueryFilters()
                .Include(comment => comment.ParentComment)
                .Where(comment => comment.ParentCommentId != null && managedInquiryIds.Contains(comment.InquiryId))
                .OrderBy(comment => comment.CreatedAt)
                .Take(24)
                .ToListAsync(cancellationToken);

            foreach (Comment reply in replies.Where(reply => reply.ParentComment != null && reply.UserId != reply.ParentComment.UserId))
            {
                notifications.Add(new Notification
                {
                    Id = StableGuid($"enterprise-notification:reply:{reply.Id:N}"),
                    UserId = reply.ParentComment!.UserId,
                    Type = NotificationType.SocialComment,
                    Message = "Nueva respuesta a uno de tus comentarios.",
                    ActionUrl = "/feed",
                    IsRead = false,
                    CreatedAt = reply.CreatedAt.AddMinutes(2)
                });
            }

            List<JobOffer> offers = await context.JobOffers
                .Where(offer => managedJobOfferIds.Contains(offer.Id))
                .OrderBy(offer => offer.CreatedAt)
                .ToListAsync(cancellationToken);
            Guid[] recipientIds = Users
                .Where(user => user.Role is "Profesor" or "Estudiante" or "Egresado")
                .Select(user => UserId(user.Email))
                .ToArray();

            foreach (JobOffer offer in offers)
            {
                foreach (Guid recipientId in recipientIds)
                {
                    notifications.Add(new Notification
                    {
                        Id = StableGuid($"enterprise-notification:job:{offer.Id:N}:{recipientId:N}"),
                        UserId = recipientId,
                        Type = NotificationType.JobOffer,
                        Message = $"Nueva oferta laboral: {offer.Title} en {offer.Company}.",
                        ActionUrl = "/empleos",
                        IsRead = false,
                        CreatedAt = offer.CreatedAt.AddMinutes(3)
                    });
                }
            }

            List<JobApplication> applications = await context.JobApplications
                .Include(application => application.JobOffer)
                .Include(application => application.Applicant)
                .Where(application => managedJobApplicationIds.Contains(application.Id))
                .OrderBy(application => application.AppliedAt)
                .ToListAsync(cancellationToken);

            foreach (JobApplication application in applications)
            {
                notifications.Add(new Notification
                {
                    Id = StableGuid($"enterprise-notification:job-application:employer:{application.Id:N}"),
                    UserId = application.JobOffer.EmployerId,
                    Type = NotificationType.JobApplication,
                    Message = $"{application.Applicant.FirstName} {application.Applicant.LastName} se postulo a {application.JobOffer.Title}.",
                    ActionUrl = "/empleos/mis-ofertas",
                    IsRead = false,
                    CreatedAt = application.AppliedAt.AddMinutes(2)
                });

                if (application.Status != JobApplicationStatus.Pending)
                {
                    notifications.Add(new Notification
                    {
                        Id = StableGuid($"enterprise-notification:job-application:applicant:{application.Id:N}"),
                        UserId = application.ApplicantId,
                        Type = NotificationType.JobApplication,
                        Message = $"Tu postulacion a {application.JobOffer.Title} fue revisada.",
                        ActionUrl = "/empleos",
                        IsRead = false,
                        CreatedAt = application.AppliedAt.AddMinutes(30)
                    });
                }
            }

            Guid[] desiredIds = notifications.Select(notification => notification.Id).ToArray();
            List<Guid> existingIdList = await context.Notifications
                .Where(notification => desiredIds.Contains(notification.Id))
                .Select(notification => notification.Id)
                .ToListAsync(cancellationToken);
            HashSet<Guid> existingIds = existingIdList.ToHashSet();

            context.Notifications.AddRange(notifications.Where(notification => !existingIds.Contains(notification.Id)));
        }

        // Usuario, publicación y scope -> agrega el comentario raíz si falta su Id -> Comments
        private static void AddRootCommentIfMissing(
            OneItbContext context,
            HashSet<Guid> existingIds,
            EnterpriseUser user,
            Inquiry inquiry,
            string scope)
        {
            Guid commentId = StableGuid($"enterprise-comment:{scope}:{user.Email}:{inquiry.Id:N}");
            if (existingIds.Contains(commentId))
                return;

            context.Comments.Add(new Comment
            {
                Id = commentId,
                InquiryId = inquiry.Id,
                UserId = UserId(user.Email),
                Content = scope == "own"
                    ? "Si prueban el ejercicio antes de la próxima clase, dejen acá los pasos que les generen dudas."
                    : $"Para «{inquiry.Title}», propongo llevar dos ejemplos resueltos a la próxima clase y comparar los resultados.",
                CreatedAt = inquiry.PublishDate.AddMinutes(scope == "own" ? 9 : 18),
                IsActive = true
            });
        }

        // Usuario y publicaciones -> selecciona los hilos propios y ajenos -> destinos de comentarios raíz
        private static IEnumerable<(Inquiry Inquiry, string Scope)> RootCommentTargets(
            Guid userId, IReadOnlyList<Inquiry> inquiries)
        {
            int foreignLimit = userId == ProfessorAds1Id ? 6 : 2;
            return inquiries.Where(inquiry => inquiry.UserId == userId).Take(2)
                .Select(inquiry => (inquiry, "own"))
                .Concat(inquiries.Where(inquiry => inquiry.UserId != userId).Take(foreignLimit)
                    .Select(inquiry => (inquiry, "foreign")));
        }

        // Usuarios y materias -> excluye administradores y empleadores -> Id de publicaciones por materia
        private static IEnumerable<Guid> ManagedInquiryIds()
        {
            return Users
                .Where(user => user.Role is not ("Administrador" or "Empleador"))
                .SelectMany(user => user.CareerCodes.SelectMany(careerCode =>
                    Subjects
                        .Where(subject => subject.CareerCode == careerCode)
                        .SelectMany(subject => Enumerable.Range(1, 2)
                            .Select(index => StableGuid($"enterprise-inquiry:{user.Email}:{subject.Code}:{index}")))));
        }

        // Users -> genera dos Id de oferta por cada empleador demo -> ofertas gestionadas
        private static IEnumerable<Guid> ManagedJobOfferIds()
        {
            return Users
                .Where(user => user.Role == "Empleador")
                .SelectMany(user => Enumerable.Range(1, 2)
                    .Select(index => StableGuid($"enterprise-job:{user.Email}:{index}")));
        }

        // Postulantes y ofertas demo -> asigna una oferta por turno a cada postulante -> Id de postulaciones
        private static IEnumerable<Guid> ManagedJobApplicationIds()
        {
            Guid[] offerIds = ManagedJobOfferIds().ToArray();
            EnterpriseUser[] applicants = Users
                .Where(user => user.Role is "Estudiante" or "Egresado")
                .ToArray();

            for (int index = 0; index < applicants.Length; index++)
            {
                yield return StableGuid($"enterprise-job-application:{applicants[index].Email}:{offerIds[index % offerIds.Length]:N}");
            }
        }

        // Ofertas y usuarios demo -> selecciona estudiantes y egresados -> Id para consultar pares existentes
        private static (Guid[] OfferIds, Guid[] ApplicantIds) BuildManagedJobApplicationPairs()
        {
            Guid[] offerIds = ManagedJobOfferIds().ToArray();
            Guid[] applicantIds = Users
                .Where(user => user.Role is "Estudiante" or "Egresado")
                .Select(user => UserId(user.Email))
                .ToArray();

            return (offerIds, applicantIds);
        }

        private static string JobApplicationPairKey(Guid offerId, Guid applicantId)
        {
            return $"{offerId:N}:{applicantId:N}";
        }

        // Usuarios del chat -> toma los dos siguientes y genera diez Id por par -> mensajes gestionados
        private static IEnumerable<Guid> ManagedMessageIds(bool includeModerator = false)
        {
            EnterpriseUser[] messagingUsers = MessagingUsers(includeModerator);
            for (int userIndex = 0; userIndex < messagingUsers.Length; userIndex++)
            {
                EnterpriseUser owner = messagingUsers[userIndex];
                for (int partnerOffset = 1; partnerOffset <= 2; partnerOffset++)
                {
                    EnterpriseUser partner =
                        messagingUsers[(userIndex + partnerOffset) % messagingUsers.Length];
                    for (int messageIndex = 0; messageIndex < 10; messageIndex++)
                    {
                        yield return StableGuid($"enterprise-message:{owner.Email}:{partner.Email}:{messageIndex}");
                    }
                }
            }
        }

        // Users e includeModerator -> filtra al moderador si la opción está desactivada -> usuarios del chat
        private static EnterpriseUser[] MessagingUsers(bool includeModerator = false)
        {
            if (includeModerator)
            {
                return Users;
            }

            // Keep the established demo conversation graph stable when operational
            // identities such as Moderator are added to the canonical seed during in-memory verification.
            return Users
                .Where(user => user.Role != "Moderador")
                .ToArray();
        }

        // Código de materia -> elige su enlace o aplica el institucional por defecto -> URL del recurso
        private static string AcademicResourceUrl(string subjectCode)
        {
            return subjectCode switch
            {
                "PROG1" => "https://learn.microsoft.com/dotnet/csharp/",
                "BDD" => "https://learn.microsoft.com/sql/",
                "ISOFT" => "https://learn.microsoft.com/azure/architecture/",
                "ESTAP" => "https://www.r-project.org/",
                "ML" => "https://scikit-learn.org/stable/",
                "NOSQL" => "https://www.mongodb.com/docs/",
                _ => "https://www.itbeltran.com.ar/"
            };
        }

        // Rol y materia -> elige una práctica o consulta de cursada -> título y texto para el muro
        private static (string Title, string Content) BuildInquiryCopy(string role, string subjectCode, int index)
        {
            return (role, subjectCode, index) switch
            {
                ("Profesor", "PROG1", 1) => ("Revisión de listas antes del parcial",
                    "En el laboratorio vamos a revisar el ejercicio de turnos. Traigan una prueba que cubra una lista vacía."),
                ("Profesor", "PROG1", _) => ("Devolución del práctico de C#",
                    "El problema más común fue validar la entrada después de modificar la lista. En clase veremos cómo separar las dos tareas."),
                ("Profesor", "BDD", 1) => ("Correcciones al DER de la biblioteca",
                    "Ya revisé los primeros modelos. Antes de entregar, comprueben si cada ejemplar conserva su historial de préstamos."),
                ("Egresado", "PROG1", 1) => ("Cómo preparo ejemplos de código para una entrevista",
                    "En mi primera entrevista llevé un ejercicio del Beltrán con una prueba que mostraba cómo resolví un caso límite."),
                ("Egresado", "PROG1", _) => ("Revisión de repositorios de estudiantes",
                    "El jueves puedo revisar el README de dos proyectos. Compartan el enlace y expliquen qué parte quieren mejorar."),
                ("Egresado", "BDD", 1) => ("Lo que aprendí al mantener un catálogo en producción",
                    "Separar el libro del ejemplar físico nos permitió conservar los préstamos aunque hubiera que reemplazar una copia."),
                ("Egresado", "BDD", _) => ("Cómo explicar un JOIN en una entrevista",
                    "Me sirvió armar dos tablas de tres filas y dibujar el resultado antes de escribir la consulta."),
                ("Egresado", "ISOFT", 1) => ("Del proyecto integrador al portafolio",
                    "Para mi portafolio elegí una historia del proyecto del Beltrán y documenté el problema, la decisión y cómo la verifiqué."),
                ("Egresado", "ISOFT", _) => ("Qué incluyo en una revisión de código",
                    "Antes de pedir una revisión, dejo en la descripción cómo reproducir el caso y qué salió al correr las pruebas."),
                _ => BuildSubjectInquiryCopy(subjectCode, index)
            };
        }

        // Materia e índice -> selecciona el ejemplo académico de base -> título y texto de cursada
        private static (string Title, string Content) BuildSubjectInquiryCopy(string subjectCode, int index)
        {
            return (subjectCode, index) switch
            {
                ("PROG1", 1) => ("Práctica de C# para el laboratorio",
                    "Armé un ejercicio de turnos para practicar listas en C#. Probemos qué pasa cuando se cancela el último turno."),
                ("PROG1", _) => ("Dudas sobre entradas vacías en C#",
                    "En el práctico del Beltrán, ¿conviene validar la entrada antes de llamar al método o dentro del método?"),
                ("BDD", 1) => ("Modelo de datos para la biblioteca",
                    "En el DER de la biblioteca separé ejemplares y préstamos. ¿Revisamos cómo registrar una devolución parcial?"),
                ("BDD", _) => ("Consultas SQL para el recuperatorio",
                    "Propongo resolver una consulta con LEFT JOIN para listar libros sin préstamos y comparar el resultado con NOT EXISTS."),
                ("ISOFT", 1) => ("Criterios de aceptación para la entrega",
                    "Llevemos a la próxima clase dos criterios verificables por historia del proyecto integrador para revisarlos en grupo."),
                ("ISOFT", _) => ("Revisión de historias del proyecto integrador",
                    "La historia de recuperación de cuenta quedó demasiado amplia. ¿Les parece separar el envío del correo y el cambio de contraseña?"),
                ("ESTAP", 1) => ("Distribución de tiempos de viaje al instituto",
                    "Con datos anónimos de la comisión, comparemos media y mediana y justifiquemos cuál describe mejor el viaje habitual."),
                ("ESTAP", _) => ("Interpretación del intervalo de confianza",
                    "Me cuesta explicar el intervalo del trabajo práctico. ¿Podemos discutir en clase qué cambiaría si duplicamos la muestra?"),
                ("ML", 1) => ("Separación de datos para validar el modelo",
                    "Antes de entrenar el clasificador, reservemos un conjunto de evaluación y revisemos si mantiene la proporción de clases."),
                ("ML", _) => ("Lectura de la matriz de confusión",
                    "El modelo acierta casi todo, pero pierde la mayoría de los casos minoritarios. ¿Comparamos sensibilidad y precisión en el laboratorio?"),
                ("NOSQL", 1) => ("Catálogo de equipos con documentos",
                    "Para el catálogo del laboratorio probemos guardar las características variables de cada equipo como campos del documento."),
                _ => ("Índices para las consultas del catálogo",
                    "La búsqueda por tipo y disponibilidad recorre todo el catálogo. Llevemos dos propuestas de índice para comparar sus planes.")
            };
        }

        // Participantes e índice -> selecciona una frase y adjunta los nombres -> texto del mensaje
        private static string BuildMessageContent(EnterpriseUser owner, EnterpriseUser partner, int messageIndex)
        {
            string[] messages =
            {
                "Hola, queria coordinar una consulta breve sobre la cursada.",
                "Perfecto, tengo disponibilidad hoy despues de las 18.",
                "Te comparto el resumen y vemos si lo podemos mejorar.",
                "Me sirve. Tambien puedo sumar un ejemplo practico.",
                "Gracias, lo reviso y te confirmo los puntos pendientes.",
                "Dale, dejemos registro en el muro para que le sirva al resto.",
                "Buena idea. Lo ordeno por materia y tema.",
                "Si queres tambien podemos abrir un hilo de comentarios.",
                "Listo, avanzo con eso y lo comparto.",
                "Gracias. Quedo atento a cualquier ajuste."
            };

            return $"{messages[messageIndex]} ({owner.FirstName} / {partner.FirstName})";
        }

        // Correo -> reduce su hash a un sufijo de cuatro cifras -> teléfono demo
        private static string BuildPhone(string email)
        {
            int suffix = Math.Abs(email.GetHashCode()) % 9000 + 1000;
            return $"+5491100{suffix}";
        }

        // Cambios de la etapa -> guarda y luego limpia el ChangeTracker -> contexto para la siguiente etapa
        private static async Task SaveAndClearAsync(OneItbContext context, CancellationToken cancellationToken)
        {
            await context.SaveChangesAsync(cancellationToken);
            context.ChangeTracker.Clear();
        }

        private static Guid UserId(string email) => StableGuid($"enterprise-user:{email}");

        // Clave de datos demo -> aplica SHA256 con prefijo y toma 16 bytes -> Guid estable
        private static Guid StableGuid(string value)
        {
            byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes($"oneitb23:{value}"));
            return new Guid(hash.AsSpan(0, 16));
        }

        private sealed record EnterpriseCareer(string Code, string Name);

        private sealed record EnterpriseSubject(string Code, string Name, string CareerCode, int Year);

        private sealed record EnterpriseUser(
            string Email,
            string FirstName,
            string LastName,
            string Role,
            string Biography,
            string[] CareerCodes);
    }
}
