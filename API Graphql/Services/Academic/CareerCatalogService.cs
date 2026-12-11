using System.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using OneItb.Data;
using OneItb.Entities.Models;

namespace Services.Academic;

public sealed class CareerCatalogService
{
    private const int MaxNameLength = 150;
    private const int MaxCodeLength = 20;
    private readonly OneItbContext _context;

    public CareerCatalogService(OneItbContext context)
    {
        _context = context;
    }

    // Catálogo administrativo -> normaliza y valida código y nombre -> carrera creada o actualizada
    public async Task<Career> SaveAsync(int? id, string name, string code, CancellationToken cancellationToken)
    {
        string normalizedName = name.Trim();
        string normalizedCode = code.Trim().ToUpperInvariant();
        if (normalizedName.Length is 0 or > MaxNameLength || normalizedCode.Length is 0 or > MaxCodeLength)
            throw new InvalidOperationException("Ingresá un nombre de hasta 150 caracteres y un código de hasta 20.");

        await using IDbContextTransaction? transaction = await BeginCatalogWriteAsync(cancellationToken);
        string comparableName = normalizedName.ToUpperInvariant();
        if (await _context.Careers.AnyAsync(item => item.Id != id &&
            (item.Name.ToUpper() == comparableName || item.Code.ToUpper() == normalizedCode), cancellationToken))
            throw new InvalidOperationException("Ya existe una carrera con el mismo nombre o código.");

        Career career = id.HasValue ? await GetCareerAsync(id.Value, cancellationToken) : new Career();
        career.Name = normalizedName;
        career.Code = normalizedCode;
        if (!id.HasValue)
            _context.Careers.Add(career);

        await SaveCatalogAsync(transaction, cancellationToken);
        return career;
    }

    // Estado solicitado -> protege asignaciones y materias activas -> carrera activada o desactivada
    public async Task<Career> SetStatusAsync(int id, bool isActive, CancellationToken cancellationToken)
    {
        await using IDbContextTransaction? transaction = await BeginCatalogWriteAsync(cancellationToken);
        Career career = await GetCareerAsync(id, cancellationToken);
        if (career.IsActive == isActive)
            return career;

        if (!isActive &&
            (await _context.Subjects.AnyAsync(item => item.CareerId == id && item.IsActive, cancellationToken) ||
             await _context.UserCareers.AnyAsync(item => item.CareerId == id && item.User.IsActive, cancellationToken)))
            throw new InvalidOperationException("La carrera tiene materias activas o usuarios activos vinculados.");

        career.IsActive = isActive;
        await SaveCatalogAsync(transaction, cancellationToken);
        return career;
    }

    // ID solicitado -> busca la carrera en seguimiento -> entidad existente
    private async Task<Career> GetCareerAsync(int id, CancellationToken cancellationToken) =>
        await _context.Careers.SingleOrDefaultAsync(item => item.Id == id, cancellationToken)
            ?? throw new InvalidOperationException("Carrera no encontrada.");

    // Cambio de catálogo -> abre una transacción serializable cuando aplica -> escritura protegida
    private async Task<IDbContextTransaction?> BeginCatalogWriteAsync(CancellationToken cancellationToken) =>
        _context.Database.IsRelational()
            ? await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
            : null;

    // Cambios preparados -> guarda y confirma, o informa el conflicto -> catálogo consistente
    private async Task SaveCatalogAsync(IDbContextTransaction? transaction, CancellationToken cancellationToken)
    {
        try
        {
            await _context.SaveChangesAsync(cancellationToken);
            if (transaction is not null)
                await transaction.CommitAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            throw new InvalidOperationException("No se pudo guardar la carrera. Actualizá el catálogo y reintentá.");
        }
    }
}
