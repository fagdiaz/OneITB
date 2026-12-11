using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;
using Services.Academic;
using Services.Auth;

namespace Services.Users
{
    public class UsersService : IUsersService
    {
        private const int MaxLongTextLength = 2000;
        private const int MaxExperienceRows = 50;
        private const int MaxEducationRows = 50;
        private const int MaxProjectRows = 50;
        private const int MaxSkillRows = 100;
        private const int MaxLanguageRows = 50;

        private static readonly string[] AllowedRoles =
        {
            "Estudiante",
            "Profesor",
            "Moderador",
            "Administrador",
            "Empleador",
            "Egresado",
            "User"
        };

        private const string PublicRegistrationRole = "Estudiante";
        private const string RegistrationNotAvailableMessage =
            "No se pudo completar el registro con los datos proporcionados.";

        private readonly IUnitOfWork _uow;
        private readonly OneItbContext _context;
        private readonly IPasswordHasher _passwordHasher;
        private readonly PublicRegistrationPolicy _registrationPolicy;
        private readonly IUserCareerAssignmentService _careerAssignments;

        public UsersService(
            IUnitOfWork uow,
            OneItbContext context,
            IPasswordHasher passwordHasher,
            PublicRegistrationPolicy registrationPolicy,
            IUserCareerAssignmentService careerAssignments)
        {
            _uow = uow;
            _context = context;
            _passwordHasher = passwordHasher;
            _registrationPolicy = registrationPolicy;
            _careerAssignments = careerAssignments;
        }

        // Registro -> exige Estudiante y email institucional, aplica Hash -> alta o error genérico de cuenta
        public async Task<UserPayload> RegisterAsync(
            RegisterInput input,
            CancellationToken cancellationToken = default)
        {
            string normalizedEmail = NormalizeEmail(input.Email);
            string normalizedRole = NormalizePublicRegistrationRole(input.Role);
            if (!_registrationPolicy.IsInstitutionalEmail(normalizedEmail))
            {
                throw new PublicRegistrationException(
                    "REGISTRATION_POLICY_REJECTED",
                    $"Se requiere un correo institucional @{_registrationPolicy.InstitutionalDomain}.");
            }

            bool accountExists = await _context.Accounts
                .AsNoTracking()
                .AnyAsync(account => account.Email == normalizedEmail, cancellationToken);
            if (accountExists)
            {
                throw new PublicRegistrationException(
                    "REGISTRATION_NOT_AVAILABLE",
                    RegistrationNotAvailableMessage);
            }

            var userId = Guid.NewGuid();
            int[] activeCareerIds = await GetActiveRegistrationCareerIdsAsync(
                input.CareerIds,
                cancellationToken);
            string passwordHash = _passwordHasher.Hash(input.Password);
            
            var account = new Account
            {
                 Id = userId,
                 Email = normalizedEmail,
                 PasswordHash = passwordHash,
                 CreatedAt = DateTime.UtcNow
            };

            var user = new User 
            { 
                 Id = userId,
                 FirstName = NormalizeToTitleCase(input.FirstName), 
                 LastName = NormalizeToTitleCase(input.LastName), 
                 Role = normalizedRole,
                 Account = account
            };

            foreach (int careerId in activeCareerIds)
            {
                user.UserCareers.Add(new UserCareer
                {
                    UserId = userId,
                    CareerId = careerId
                });
            }

            try
            {
                await _uow.Users.AddAsync(user, cancellationToken);
                await _uow.CompleteAsync(cancellationToken);
            }
            catch (DbUpdateException exception)
            {
                throw new PublicRegistrationException(
                    "REGISTRATION_NOT_AVAILABLE",
                    RegistrationNotAvailableMessage,
                    exception);
            }
            return new UserPayload(user.Id, true, "Usuario registrado exitosamente en el sistema académico.");
        }

        // Administrador activo y datos de alta -> valida rol, cuenta y carreras -> personal activo
        public async Task<UserPayload> CreateStaffUserAsync(
            Guid actorUserId,
            CreateStaffUserInput input,
            CancellationToken cancellationToken = default)
        {
            if (!await _context.Users.AsNoTracking().AnyAsync(
                user => user.Id == actorUserId && user.IsActive && user.Role == "Administrador",
                cancellationToken))
                throw new UnauthorizedAccessException("Solo un Administrador activo puede dar de alta personal.");

            if (input.RoleName is not ("Profesor" or "Moderador"))
                throw new ArgumentException("Seleccioná Profesor o Moderador.");

            int[] careerIds = input.CareerIds ?? Array.Empty<int>();
            if (careerIds.Length > 0 && (input.RoleName != "Profesor" || careerIds.Any(id => id <= 0)))
                throw new ArgumentException("Solo un Profesor puede vincular carreras válidas.");

            if (string.IsNullOrWhiteSpace(input.Password) || input.Password.Length is < 8 or > 64)
                throw new ArgumentException("La contraseña debe tener entre 8 y 64 caracteres.");
            if (Encoding.UTF8.GetByteCount(input.Password) > 72)
                throw new ArgumentException("La contraseña supera los 72 bytes permitidos.");

            var userId = Guid.NewGuid();
            var account = new Account
            {
                Id = userId,
                Email = NormalizeEmail(input.Email),
                CreatedAt = DateTime.UtcNow
            };
            var user = new User
            {
                Id = userId,
                FirstName = NormalizeNameRequired(input.Name, 100, "nombre"),
                LastName = NormalizeNameRequired(input.LastName, 100, "apellido"),
                Role = input.RoleName,
                Account = account,
                IsActive = true
            };

            if (await _context.Accounts.AsNoTracking().AnyAsync(
                existing => existing.Email == account.Email, cancellationToken))
                return new UserPayload(Guid.Empty, false, "Ya existe una cuenta con ese correo.");

            account.PasswordHash = BCrypt.Net.BCrypt.HashPassword(
                input.Password, PasswordHashingOptions.DefaultWorkFactor);

            await using var transaction = careerIds.Length > 0 && _context.Database.IsRelational()
                ? await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                : null;
            if (careerIds.Length > 0)
                await _careerAssignments.ReplaceAsync(user, careerIds, cancellationToken);

            try
            {
                await CreateAsync(user, cancellationToken);
                if (transaction is not null)
                    await transaction.CommitAsync(cancellationToken);
            }
            catch (DbUpdateException exception) when (exception.InnerException is SqlException { Number: 2601 or 2627 })
            {
                foreach (UserCareer link in user.UserCareers.ToArray())
                    _context.Entry(link).State = EntityState.Detached;
                _context.Entry(account).State = EntityState.Detached;
                _context.Entry(user).State = EntityState.Detached;
                return new UserPayload(Guid.Empty, false, "Ya existe una cuenta con ese correo.");
            }

            return new UserPayload(user.Id, true, "Cuenta creada exitosamente.");
        }

        // UpdateProfileInput -> valida Biography (500), Phone (50) y LinkedIn (200) -> perfil y CV guardados
        public async Task<UpdateProfilePayload> UpdateProfileAsync(
            UpdateProfileInput input,
            CancellationToken cancellationToken = default)
        {
            var user = await _context.Users
                .Include(item => item.CvExperiences)
                .Include(item => item.CvEducations)
                .Include(item => item.CvProjects)
                .Include(item => item.CvSkills)
                .Include(item => item.CvLanguages)
                .Include(item => item.UserCareers)
                .SingleOrDefaultAsync(item => item.Id == input.Id, cancellationToken);

            if (user == null)
            {
                return new UpdateProfilePayload(input.Id, false, "Usuario no encontrado.");
            }

            user.Biography = NormalizeOptional(input.Biography, 500, "biografia");
            user.LinkedIn = NormalizeOptional(input.LinkedIn, 200, "LinkedIn");
            user.Facebook = NormalizeOptional(input.Facebook, 200, "Facebook");
            user.Instagram = NormalizeOptional(input.Instagram, 200, "Instagram");
            user.Phone = NormalizeOptional(input.Phone, 50, "telefono");
            user.AvatarUrl = NormalizeAvatarUrl(input.AvatarUrl);

            if (input.CareerIds is not null)
            {
                await _careerAssignments.ReplaceAsync(
                    user,
                    input.CareerIds,
                    cancellationToken);
            }
            ReplaceExperiences(user, input.CvExperiences);
            ReplaceEducations(user, input.CvEducations);
            ReplaceProjects(user, input.CvProjects);
            ReplaceSkills(user, input.CvSkills);
            ReplaceLanguages(user, input.CvLanguages);

            await _uow.CompleteAsync(cancellationToken);

            return new UpdateProfilePayload(user.Id, true, "Perfil actualizado exitosamente.");
        }

        // userId e isPublic -> actualiza IsPublicProfile si la cuenta está activa -> visibilidad guardada
        public async Task<UserPayload> ToggleProfilePrivacyAsync(
            Guid userId,
            bool isPublic,
            CancellationToken cancellationToken = default)
        {
            User? user = await _context.Users.SingleOrDefaultAsync(
                item => item.Id == userId && item.IsActive,
                cancellationToken);
            if (user is null)
                return new UserPayload(userId, false, "Usuario no encontrado.");

            user.IsPublicProfile = isPublic;
            await _uow.CompleteAsync(cancellationToken);

            string visibility = isPublic ? "publico" : "privado";
            return new UserPayload(user.Id, true, $"Perfil configurado como {visibility}.");
        }

        // Usuario activo e isPhonePublic -> guarda la visibilidad del teléfono -> User actualizado
        public async Task<User> TogglePhonePrivacyAsync(
            Guid userId,
            bool isPhonePublic,
            CancellationToken cancellationToken = default)
        {
            User user = await _context.Users.SingleOrDefaultAsync(
                item => item.Id == userId && item.IsActive,
                cancellationToken)
                ?? throw new InvalidOperationException("Usuario no encontrado.");

            user.IsPhonePublic = isPhonePublic;
            await _uow.CompleteAsync(cancellationToken);
            return user;
        }

        // Destino no administrador -> exige rol válido y clave del admin activo para promover -> rol guardado
        public async Task<UserPayload> UpdateUserRoleAsync(
            Guid operatorUserId,
            Guid userId,
            string newRole,
            string? adminPassword,
            CancellationToken cancellationToken = default)
        {
            var user = await _uow.Users.GetByIdAsync(userId, cancellationToken);
            if (user == null)
                throw new InvalidOperationException("Usuario no encontrado.");
            if (IsAdministrator(user))
                throw new InvalidOperationException("No se puede modificar el rol de un Administrador desde el sistema.");
            if (!AllowedRoles.Contains(newRole))
                throw new InvalidOperationException("Rol no permitido.");

            if (string.Equals(newRole, "Administrador", StringComparison.OrdinalIgnoreCase))
            {
                if (string.IsNullOrWhiteSpace(adminPassword))
                    throw new InvalidOperationException("La contraseña del administrador es obligatoria.");

                var operatorUser = await _uow.Users.GetByIdAsync(
                    operatorUserId,
                    cancellationToken);
                if (operatorUser == null ||
                    !operatorUser.IsActive ||
                    !IsAdministrator(operatorUser) ||
                    operatorUser.Account == null)
                    throw new InvalidOperationException("No se pudo validar al administrador autenticado.");

                if (string.IsNullOrWhiteSpace(operatorUser.Account.PasswordHash) ||
                    !_passwordHasher.Verify(adminPassword, operatorUser.Account.PasswordHash))
                    throw new InvalidOperationException("Contraseña de administrador incorrecta.");
            }

            user.Role = newRole;
            await _uow.CompleteAsync(cancellationToken);
            return new UserPayload(user.Id, true, "Rol actualizado exitosamente.");
        }

        // Cuenta y carreras vinculadas -> valida la reactivación -> estado guardado de forma atómica
        public async Task<UserPayload> UpdateUserStatusAsync(
            Guid userId,
            bool isActive,
            CancellationToken cancellationToken = default)
        {
            await using var transaction = _context.Database.IsRelational()
                ? await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                : null;
            var user = await _uow.Users.GetByIdAsync(userId, cancellationToken);
            if (user == null)
                throw new InvalidOperationException("Usuario no encontrado.");
            if (IsAdministrator(user))
                throw new InvalidOperationException("No se puede desactivar la cuenta de un Administrador.");

            if (isActive && !user.IsActive && await _context.UserCareers.AsNoTracking().AnyAsync(
                link => link.UserId == userId && !link.Career.IsActive, cancellationToken))
                throw new InvalidOperationException("Activá las carreras vinculadas antes de reactivar la cuenta.");

            user.IsActive = isActive;
            await _uow.CompleteAsync(cancellationToken);
            if (transaction is not null)
                await transaction.CommitAsync(cancellationToken);
            return new UserPayload(user.Id, true, "Estado actualizado exitosamente.");
        }

        // userId y hours -> aplica o prorroga de 1 a 168 horas salvo a Administrador -> MutedUntil guardado
        public async Task<UserPayload> SilenceUserAsync(
            Guid userId,
            int hours,
            CancellationToken cancellationToken = default)
        {
            var user = await _uow.Users.GetByIdAsync(userId, cancellationToken);
            if (user == null) return new UserPayload(userId, false, "Usuario no encontrado.");
            if (IsAdministrator(user)) return new UserPayload(user.Id, false, "Las cuentas administradoras no pueden silenciarse.");
            if (hours <= 0 || hours > 168) return new UserPayload(user.Id, false, "La duracion del silencio debe estar entre 1 y 168 horas.");

            DateTime now = DateTime.UtcNow;
            DateTime baseTime = user.MutedUntil.HasValue && user.MutedUntil.Value > now
                ? user.MutedUntil.Value
                : now;

            user.MutedUntil = baseTime.AddHours(hours);
            await _uow.CompleteAsync(cancellationToken);

            return new UserPayload(user.Id, true, $"Usuario silenciado hasta {user.MutedUntil:yyyy-MM-dd HH:mm} UTC.");
        }

        // userId -> elimina el silencio de una cuenta no administradora -> MutedUntil guardado
        public async Task<UserPayload> UnsilenceUserAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            var user = await _uow.Users.GetByIdAsync(userId, cancellationToken);
            if (user is null) return new UserPayload(userId, false, "Usuario no encontrado.");
            if (IsAdministrator(user)) return new UserPayload(userId, false, "Las cuentas administradoras están protegidas.");
            if (user.MutedUntil is not null)
            {
                user.MutedUntil = null;
                await _uow.CompleteAsync(cancellationToken);
            }

            return new UserPayload(user.Id, true, "Silencio quitado.");
        }

        // User -> agrega el usuario y confirma la unidad de trabajo -> usuario persistido
        public async Task<User> CreateAsync(
            User user,
            CancellationToken cancellationToken = default)
        {
            await _uow.Users.AddAsync(user, cancellationToken);
            await _uow.CompleteAsync(cancellationToken);
            return user;
        }


        public IQueryable<User> GetAllAsync()
        {
            return _uow.Users.GetAll();
        }

        public User? GetByEmail(string email)
        {
            return _uow.Users.GetByEmail(email);
        }

        public User? GetById(Guid id)
        {
            return _uow.Users.GetById(id);
        }

        public User? GetById(int id)
        {
            return null;
        }

        private static bool IsAdministrator(User user)
        {
            return string.Equals(user.Role, "Administrador", StringComparison.OrdinalIgnoreCase);
        }

        // Rol solicitado -> recorta y coteja Estudiante sin distinguir mayúsculas -> Estudiante o rechazo
        private static string NormalizePublicRegistrationRole(string? role)
        {
            if (!string.Equals(
                    role?.Trim(),
                    PublicRegistrationRole,
                    StringComparison.OrdinalIgnoreCase))
            {
                throw new PublicRegistrationException(
                    "REGISTRATION_POLICY_REJECTED",
                    "El registro público está disponible únicamente para estudiantes.");
            }

            return PublicRegistrationRole;
        }

        // CareerIds -> filtra IDs positivos distintos y exige una carrera activa -> ID único
        private async Task<int[]> GetActiveRegistrationCareerIdsAsync(
            IReadOnlyList<int>? careerIds,
            CancellationToken cancellationToken)
        {
            int[] normalizedIds = careerIds?
                .Where(id => id > 0)
                .Distinct()
                .ToArray() ?? Array.Empty<int>();

            if (normalizedIds.Length != 1)
            {
                throw new ArgumentException("Los estudiantes deben seleccionar exactamente una carrera.");
            }

            int[] activeCareerIds = await _context.Careers
                .AsNoTracking()
                .Where(career => normalizedIds.Contains(career.Id) && career.IsActive)
                .Select(career => career.Id)
                .ToArrayAsync(cancellationToken);

            if (activeCareerIds.Length != normalizedIds.Length)
            {
                throw new ArgumentException("Una o mas carreras seleccionadas no existen.");
            }

            return activeCareerIds;
        }

        // Lista de experiencias no nula -> valida hasta 50 y reemplaza en orden -> CvExperiences actualizadas
        private void ReplaceExperiences(User user, IReadOnlyList<CvExperienceInput>? inputs)
        {
            if (inputs == null) return;
            EnsureCount(inputs, MaxExperienceRows, "experiencias");

            _context.UserCvExperiences.RemoveRange(user.CvExperiences);
            foreach ((CvExperienceInput input, int index) in inputs.Select((input, index) => (input, index)))
            {
                _context.UserCvExperiences.Add(new UserCvExperience
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    Company = NormalizeNameRequired(input.Company, 200, "empresa"),
                    Role = NormalizeNameRequired(input.Role, 200, "rol"),
                    StartDate = NormalizeOptional(input.StartDate, 50, "fecha de inicio"),
                    EndDate = NormalizeOptional(input.EndDate, 50, "fecha de fin"),
                    Location = NormalizeOptional(input.Location, 150, "ubicacion"),
                    Description = NormalizeOptional(input.Description, MaxLongTextLength, "descripcion"),
                    IsHidden = input.Hidden ?? false,
                    SortOrder = index
                });
            }
        }

        // Lista de estudios no nula -> valida hasta 50 y reemplaza en orden -> CvEducations actualizadas
        private void ReplaceEducations(User user, IReadOnlyList<CvEducationInput>? inputs)
        {
            if (inputs == null) return;
            EnsureCount(inputs, MaxEducationRows, "educacion");

            _context.UserCvEducations.RemoveRange(user.CvEducations);
            foreach ((CvEducationInput input, int index) in inputs.Select((input, index) => (input, index)))
            {
                _context.UserCvEducations.Add(new UserCvEducation
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    Institution = NormalizeNameRequired(input.Institution, 200, "institucion"),
                    Degree = NormalizeNameRequired(input.Degree, 200, "titulo"),
                    StartDate = NormalizeOptional(input.StartDate, 50, "fecha de inicio"),
                    EndDate = NormalizeOptional(input.EndDate, 50, "fecha de fin"),
                    Location = NormalizeOptional(input.Location, 150, "ubicacion"),
                    Description = NormalizeOptional(input.Description, MaxLongTextLength, "descripcion"),
                    IsHidden = input.Hidden ?? false,
                    SortOrder = index
                });
            }
        }

        // Lista de proyectos no nula -> valida hasta 50 y reemplaza en orden -> CvProjects actualizados
        private void ReplaceProjects(User user, IReadOnlyList<CvProjectInput>? inputs)
        {
            if (inputs == null) return;
            EnsureCount(inputs, MaxProjectRows, "proyectos");

            _context.UserCvProjects.RemoveRange(user.CvProjects);
            foreach ((CvProjectInput input, int index) in inputs.Select((input, index) => (input, index)))
            {
                _context.UserCvProjects.Add(new UserCvProject
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    Name = NormalizeNameRequired(input.Name, 200, "proyecto"),
                    Role = NormalizeNameOptional(input.Role, 200, "rol") ?? string.Empty,
                    StartDate = NormalizeOptional(input.StartDate, 50, "fecha de inicio"),
                    EndDate = NormalizeOptional(input.EndDate, 50, "fecha de fin"),
                    Url = NormalizeOptional(input.Url, 300, "URL"),
                    Description = NormalizeOptional(input.Description, MaxLongTextLength, "descripcion"),
                    IsHidden = input.Hidden ?? false,
                    SortOrder = index
                });
            }
        }

        // Lista de habilidades no nula -> valida hasta 100 y reemplaza en orden -> CvSkills actualizadas
        private void ReplaceSkills(User user, IReadOnlyList<CvSkillInput>? inputs)
        {
            if (inputs == null) return;
            EnsureCount(inputs, MaxSkillRows, "habilidades");

            _context.UserCvSkills.RemoveRange(user.CvSkills);
            foreach ((CvSkillInput input, int index) in inputs.Select((input, index) => (input, index)))
            {
                _context.UserCvSkills.Add(new UserCvSkill
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    Name = NormalizeNameRequired(input.Name, 120, "habilidad"),
                    Level = NormalizeNameOptional(input.Level, 80, "nivel"),
                    IsHidden = input.Hidden ?? false,
                    SortOrder = index
                });
            }
        }

        // Lista de idiomas no nula -> valida hasta 50 y reemplaza en orden -> CvLanguages actualizados
        private void ReplaceLanguages(User user, IReadOnlyList<CvLanguageInput>? inputs)
        {
            if (inputs == null) return;
            EnsureCount(inputs, MaxLanguageRows, "idiomas");

            _context.UserCvLanguages.RemoveRange(user.CvLanguages);
            foreach ((CvLanguageInput input, int index) in inputs.Select((input, index) => (input, index)))
            {
                _context.UserCvLanguages.Add(new UserCvLanguage
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    Name = NormalizeNameRequired(input.Name, 120, "idioma"),
                    Level = NormalizeNameOptional(input.Level, 80, "nivel"),
                    IsHidden = input.Hidden ?? false,
                    SortOrder = index
                });
            }
        }

        // Lista y máximo de la sección -> rechaza el exceso de registros -> límite de filas aplicado
        private static void EnsureCount<T>(IReadOnlyList<T> inputs, int maxCount, string sectionName)
        {
            if (inputs.Count > maxCount)
            {
                throw new InvalidOperationException($"La seccion {sectionName} supera el limite permitido de {maxCount} registros.");
            }
        }

        // Valor obligatorio -> recorta y valida presencia y longitud -> texto normalizado o excepción
        private static string NormalizeRequired(string? value, int maxLength, string fieldName)
        {
            string? normalized = NormalizeOptional(value, maxLength, fieldName);
            if (normalized == null)
            {
                throw new InvalidOperationException($"El campo {fieldName} es obligatorio.");
            }

            return normalized;
        }

        // Valor opcional -> recorta, convierte blancos a null y rechaza excesos -> texto acotado o null
        private static string? NormalizeOptional(string? value, int maxLength, string fieldName)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return null;
            }

            string normalized = value.Trim();
            if (normalized.Length > maxLength)
            {
                throw new InvalidOperationException($"El campo {fieldName} supera el limite de {maxLength} caracteres.");
            }

            return normalized;
        }

        // AvatarUrl -> valida tope de 500 y prefijo /uploads/ o URI absoluta -> URL normalizada o null
        private static string? NormalizeAvatarUrl(string? avatarUrl)
        {
            string? normalized = NormalizeOptional(avatarUrl, 500, "avatar");
            if (normalized == null)
            {
                return null;
            }

            if (normalized != "/demo-uom-logo.svg" &&
                !normalized.StartsWith("/uploads/", StringComparison.OrdinalIgnoreCase) &&
                !Uri.TryCreate(normalized, UriKind.Absolute, out _))
            {
                throw new InvalidOperationException("La URL del avatar no es valida.");
            }

            return normalized;
        }

        // Email obligatorio -> recorta, valida hasta 100 caracteres y pasa a minúsculas -> email normalizado
        private static string NormalizeEmail(string? email)
        {
            return NormalizeRequired(email, 100, "email").ToLowerInvariant();
        }

        // Nombre obligatorio -> valida presencia y longitud y aplica formato es-AR -> nombre normalizado
        private static string NormalizeNameRequired(string? value, int maxLength, string fieldName)
        {
            return NormalizeToTitleCase(NormalizeRequired(value, maxLength, fieldName));
        }

        // Nombre opcional -> valida longitud y aplica formato es-AR si hay texto -> nombre normalizado o null
        private static string? NormalizeNameOptional(string? value, int maxLength, string fieldName)
        {
            string? normalized = NormalizeOptional(value, maxLength, fieldName);
            return normalized != null ? NormalizeToTitleCase(normalized) : null;
        }

        // Texto no blanco -> recorta, pasa a minúsculas y aplica ToTitleCase de es-AR -> texto normalizado
        private static string NormalizeToTitleCase(string value)
        {
            if (string.IsNullOrWhiteSpace(value)) return value;
            var textInfo = new System.Globalization.CultureInfo("es-AR", false).TextInfo;
            return textInfo.ToTitleCase(value.Trim().ToLower());
        }
    }
}
