using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;

namespace Services.Users;

public static class UserDirectorySearch
{
    // Término y actor -> filtra nombres o correos públicos y prioriza coincidencias y carreras -> usuarios
    public static IQueryable<User> Search(OneItbContext context, string? searchTerm, Guid? viewerId)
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
        var candidates = context.Users
            .AsNoTracking()
            .Where(user => user.IsActive)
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

        var viewerCareerIds = context.UserCareers.AsNoTracking()
            .Where(link => link.UserId == viewerId && link.User.IsActive && link.Career.IsActive)
            .Select(link => link.CareerId);

        return candidates
            .OrderBy(candidate => candidate.Name == term ? 0 : candidate.Name.StartsWith(term) ? 1 : 2)
            .ThenByDescending(candidate => (candidate.User.IsPublicProfile || candidate.User.Id == viewerId) &&
                candidate.User.UserCareers.Any(link => viewerCareerIds.Contains(link.CareerId)))
            .ThenBy(candidate => candidate.User.FirstName)
            .ThenBy(candidate => candidate.User.LastName)
            .ThenBy(candidate => candidate.User.Id)
            .Select(candidate => candidate.User);
    }
}
