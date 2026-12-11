using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;

namespace Services.Users;

public static class UserDirectorySearch
{
    // Término y actor -> filtra contactos permitidos y ordena coincidencias -> usuarios
    public static IQueryable<User> Search(OneItbContext context, string? searchTerm, Guid viewerId)
    {
        const int maxTermLength = 254;
        if (string.IsNullOrWhiteSpace(searchTerm) || searchTerm.Length > maxTermLength)
            return context.Users.AsNoTracking().Where(user => false);

        string[] tokens = searchTerm.ToUpperInvariant().Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        string term = string.Join(" ", tokens);
        if (term.Length < 2 || tokens.Length > 12)
            return context.Users.AsNoTracking().Where(user => false);

        const string nameCollation = "Latin1_General_100_CI_AI";
        bool useSqlServerCollation = context.Database.IsSqlServer();
        var candidates = ContactableUsers(context, viewerId)
            .Select(user => new
            {
                User = user,
                Name = useSqlServerCollation
                    ? EF.Functions.Collate(user.FirstName + " " + user.LastName, nameCollation)
                    : (user.FirstName + " " + user.LastName).ToUpper(),
                EmailMatches = user.IsPublicProfile && user.Account.Email.ToUpper().StartsWith(term)
            });

        foreach (string token in tokens)
            candidates = candidates.Where(candidate => candidate.EmailMatches || candidate.Name.Contains(token));

        var viewerCareerIds = ActiveCareerIds(context, viewerId);

        return candidates
            .OrderBy(candidate => candidate.Name == term ? 0 : candidate.Name.StartsWith(term) ? 1 : 2)
            .ThenByDescending(candidate => (candidate.User.IsPublicProfile || candidate.User.Id == viewerId) &&
                candidate.User.UserCareers.Any(link => viewerCareerIds.Contains(link.CareerId)))
            .ThenBy(candidate => candidate.User.FirstName)
            .ThenBy(candidate => candidate.User.LastName)
            .ThenBy(candidate => candidate.User.Id)
            .Select(candidate => candidate.User);
    }

    // Actor activo -> aplica permisos por rol, carrera, postulación o hilo previo -> usuarios activos
    public static IQueryable<User> ContactableUsers(OneItbContext context, Guid viewerId)
    {
        var activeUsers = context.Users.AsNoTracking().Where(user => user.IsActive);
        var viewers = activeUsers.Where(user => user.Id == viewerId);
        var viewerCareerIds = ActiveCareerIds(context, viewerId);
        var applications = context.JobApplications.AsNoTracking();
        string[] academicRoles = { "Estudiante", "Egresado", "Profesor" };
        string[] staffRoles = { "Administrador", "Moderador" };

        return activeUsers.Where(candidate => viewers.Any(viewer =>
            staffRoles.Contains(viewer.Role)
            || (academicRoles.Contains(viewer.Role) && academicRoles.Contains(candidate.Role)
                && candidate.UserCareers.Any(link => viewerCareerIds.Contains(link.CareerId)))
            || (viewer.Role == "Empleador" && applications.Any(application =>
                application.ApplicantId == candidate.Id && application.JobOffer.EmployerId == viewerId))
            || ((viewer.Role == "Empleador" || (academicRoles.Contains(viewer.Role) && staffRoles.Contains(candidate.Role)))
                && (candidate.SentMessages.Any(message => message.ReceiverId == viewerId)
                    || candidate.ReceivedMessages.Any(message => message.SenderId == viewerId)))));
    }

    // Actor -> conserva vínculos con carreras activas -> CareerId
    private static IQueryable<int> ActiveCareerIds(OneItbContext context, Guid viewerId) =>
        context.UserCareers.AsNoTracking()
            .Where(link => link.UserId == viewerId && link.Career.IsActive)
            .Select(link => link.CareerId);
}
