using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;

namespace Services.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly OneItbContext _context;

        public UserRepository(OneItbContext context)
        {
            _context = context;
        }

        // user -> registra el alta con Users.AddAsync -> User pendiente de guardar
        public async Task AddAsync(User user, CancellationToken cancellationToken = default)
        {
            await _context.Users.AddAsync(user, cancellationToken);
        }

        // Users -> aplica Include(Account) -> consulta de todos los usuarios con su cuenta
        public IQueryable<User> GetAll()
        {
            return _context.Users.Include(u => u.Account).AsQueryable();
        }

        // email -> coteja Trim/ToLowerInvariant con Account.Email.ToLower() -> primer User con Account o null
        public User? GetByEmail(string email)
        {
            string normalizedEmail = email.Trim().ToLowerInvariant();
            return _context.Users
                .Include(u => u.Account)
                .FirstOrDefault(u => u.Account.Email.ToLower() == normalizedEmail);
        }

        // email -> coteja Trim/ToLowerInvariant con Account.Email.ToLower() -> primer User con Account o null
        public async Task<User?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
        {
            string normalizedEmail = email.Trim().ToLowerInvariant();
            return await _context.Users
                .Include(u => u.Account)
                .FirstOrDefaultAsync(u => u.Account.Email.ToLower() == normalizedEmail, cancellationToken);
        }

        // id -> filtra Users por Id e incluye Account -> primer User o null
        public User? GetById(Guid id)
        {
            return _context.Users
                .Include(u => u.Account)
                .FirstOrDefault(u => u.Id == id);
        }

        // id -> filtra Users por Id e incluye Account de forma asíncrona -> primer User o null
        public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        {
            return _context.Users
                .Include(u => u.Account)
                .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);
        }
    }

    public class AccountRepository : IAccountRepository
    {
        private readonly OneItbContext _context;

        public AccountRepository(OneItbContext context)
        {
            _context = context;
        }

        // id -> filtra Accounts por Id e incluye User -> primer Account o null
        public Account? GetById(Guid id)
        {
            return _context.Accounts
                .Include(a => a.User)
                .FirstOrDefault(a => a.Id == id);
        }
    }

    public class MessageRepository : IMessageRepository
    {
        private readonly OneItbContext _context;

        public MessageRepository(OneItbContext context)
        {
            _context = context;
        }

        // Messages -> aplica AsNoTracking -> consulta de mensajes sin seguimiento
        public IQueryable<Message> Query()
        {
            return _context.Messages.AsNoTracking();
        }

        // message -> registra el alta con Messages.AddAsync -> Message pendiente de guardar
        public async Task AddAsync(Message message, CancellationToken cancellationToken = default)
        {
            await _context.Messages.AddAsync(message, cancellationToken);
        }
    }

    public class UnitOfWork : IUnitOfWork
    {
        private readonly OneItbContext _context;
        private IUserRepository? _users;
        private IAccountRepository? _accounts;
        private IMessageRepository? _messages;

        public UnitOfWork(OneItbContext context)
        {
            _context = context;
        }

        // _context -> crea y guarda UserRepository al primer acceso -> repositorio reutilizado
        public IUserRepository Users => _users ??= new UserRepository(_context);

        // _context -> crea y guarda AccountRepository al primer acceso -> repositorio reutilizado
        public IAccountRepository Accounts => _accounts ??= new AccountRepository(_context);

        // _context -> crea y guarda MessageRepository al primer acceso -> repositorio reutilizado
        public IMessageRepository Messages => _messages ??= new MessageRepository(_context);

        // _context -> guarda cambios con SaveChangesAsync -> número de entradas escritas
        public async Task<int> CompleteAsync(CancellationToken cancellationToken = default)
        {
            return await _context.SaveChangesAsync(cancellationToken);
        }

        // _context -> invoca Dispose -> contexto EF Core liberado
        public void Dispose()
        {
            _context.Dispose();
        }
    }
}
