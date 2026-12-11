using GreenDonut;
using Microsoft.EntityFrameworkCore;
using OneItb.Data;
using OneITB.Core.Services.Interfaces;

namespace OneItb.GraphQL.Infrastructure
{
    public sealed class UserEmailByIdDataLoader : BatchDataLoader<Guid, string?>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public UserEmailByIdDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // keys -> consulta Accounts sin seguimiento -> diccionario de Email o null por Id
        protected override async Task<IReadOnlyDictionary<Guid, string?>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            await using OneItbContext context = await _dbContextFactory.CreateDbContextAsync(cancellationToken);
            Dictionary<Guid, string> emails = await context.Accounts
                .AsNoTracking()
                .Where(account => keys.Contains(account.Id))
                .Select(account => new { account.Id, account.Email })
                .ToDictionaryAsync(item => item.Id, item => item.Email, cancellationToken);

            return keys.ToDictionary(
                key => key,
                key => emails.TryGetValue(key, out string? email) ? email : null);
        }
    }

    public sealed class ActiveUserRoleDataLoader : BatchDataLoader<Guid, string?>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public ActiveUserRoleDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // IDs autenticados -> consulta los roles vigentes de cuentas activas -> rol por usuario
        protected override async Task<IReadOnlyDictionary<Guid, string?>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            await using OneItbContext context = await _dbContextFactory.CreateDbContextAsync(cancellationToken);
            Dictionary<Guid, string> roles = await context.Users.AsNoTracking()
                .Where(user => user.IsActive && keys.Contains(user.Id))
                .ToDictionaryAsync(user => user.Id, user => user.Role, cancellationToken);
            return keys.ToDictionary(key => key, key => roles.GetValueOrDefault(key));
        }
    }

    public sealed class UserPostCountDataLoader : BatchDataLoader<Guid, int>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public UserPostCountDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // keys -> cuenta Inquiries por UserId sin filtros globales -> conteo por usuario
        protected override Task<IReadOnlyDictionary<Guid, int>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            return MetricBatchLoader.LoadByUserAsync(
                _dbContextFactory,
                keys,
                context => context.Inquiries
                    .IgnoreQueryFilters()
                    .Select(inquiry => inquiry.UserId),
                cancellationToken);
        }
    }

    public sealed class UserCommentCountDataLoader : BatchDataLoader<Guid, int>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public UserCommentCountDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // keys -> cuenta Comments por UserId sin filtros globales -> conteo por usuario
        protected override Task<IReadOnlyDictionary<Guid, int>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            return MetricBatchLoader.LoadByUserAsync(
                _dbContextFactory,
                keys,
                context => context.Comments
                    .IgnoreQueryFilters()
                    .Select(comment => comment.UserId),
                cancellationToken);
        }
    }

    public sealed class UserLikesReceivedCountDataLoader : BatchDataLoader<Guid, int>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public UserLikesReceivedCountDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // keys -> cuenta Reactions por Inquiry.UserId sin filtros globales -> conteo por usuario
        protected override Task<IReadOnlyDictionary<Guid, int>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            return MetricBatchLoader.LoadByUserAsync(
                _dbContextFactory,
                keys,
                context => context.Reactions
                    .IgnoreQueryFilters()
                    .Select(reaction => reaction.Inquiry.UserId),
                cancellationToken);
        }
    }

    public sealed class UserReportsReceivedCountDataLoader : BatchDataLoader<Guid, int>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public UserReportsReceivedCountDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // Usuarios -> cuenta reportes por autor del objetivo, incluidos inactivos -> total por usuario
        protected override Task<IReadOnlyDictionary<Guid, int>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            return MetricBatchLoader.LoadByUserAsync(
                _dbContextFactory,
                keys,
                context => ReceivedReportsQuery.ForTargetAuthors(context).Select(report => report.UserId),
                cancellationToken);
        }
    }

    public sealed class UserReceivedReportIdsDataLoader : BatchDataLoader<Guid, IReadOnlyList<ReceivedReportSummary>>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public UserReceivedReportIdsDataLoader(
            IBatchScheduler batchScheduler, IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // Usuarios -> recupera IDs y estados en lote -> reportes recibidos por autor
        protected override async Task<IReadOnlyDictionary<Guid, IReadOnlyList<ReceivedReportSummary>>> LoadBatchAsync(
            IReadOnlyList<Guid> keys, CancellationToken cancellationToken)
        {
            await using OneItbContext context = await _dbContextFactory.CreateDbContextAsync(cancellationToken);
            var reports = await ReceivedReportsQuery.ForTargetAuthors(context)
                .Where(report => keys.Contains(report.UserId))
                .OrderByDescending(report => report.CreatedAt)
                .ThenByDescending(report => report.Id)
                .ToListAsync(cancellationToken);
            var byUser = reports.ToLookup(report => report.UserId);
            return keys.ToDictionary<Guid, Guid, IReadOnlyList<ReceivedReportSummary>>(
                userId => userId,
                userId => byUser[userId]
                    .Select(report => new ReceivedReportSummary(
                        report.Id, report.CommentId.HasValue ? "Comment" : "Publication", report.Status, report.CreatedAt))
                    .ToArray());
        }
    }

    internal static class ReceivedReportsQuery
    {
        internal sealed class TargetAuthorReport
        {
            public Guid UserId { get; init; }
            public Guid Id { get; init; }
            public Guid? CommentId { get; init; }
            public required string Status { get; init; }
            public DateTime CreatedAt { get; init; }
        }

        // Reporte -> asigna el autor del comentario o de la publicación directa -> fila por objetivo
        internal static IQueryable<TargetAuthorReport> ForTargetAuthors(OneItbContext context)
        {
            return context.CommunityReports.IgnoreQueryFilters().AsNoTracking()
                .Select(report => new TargetAuthorReport
                {
                    UserId = report.CommentId.HasValue ? report.Comment!.UserId : report.Inquiry.UserId,
                    Id = report.Id,
                    CommentId = report.CommentId,
                    Status = report.Status,
                    CreatedAt = report.CreatedAt
                });
        }
    }

    public sealed class InquiryReportCountDataLoader : BatchDataLoader<Guid, int>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public InquiryReportCountDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // keys -> agrupa CommunityReports con CommentId nulo -> conteo por InquiryId o cero
        protected override async Task<IReadOnlyDictionary<Guid, int>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            await using OneItbContext context = await _dbContextFactory.CreateDbContextAsync(cancellationToken);
            Dictionary<Guid, int> counts = await context.CommunityReports
                .IgnoreQueryFilters()
                .Where(report => report.CommentId == null && keys.Contains(report.InquiryId))
                .GroupBy(report => report.InquiryId)
                .Select(group => new { Id = group.Key, Count = group.Count() })
                .ToDictionaryAsync(item => item.Id, item => item.Count, cancellationToken);

            return keys.ToDictionary(key => key, key => counts.TryGetValue(key, out int count) ? count : 0);
        }
    }

    public sealed class CommentReportCountDataLoader : BatchDataLoader<Guid, int>
    {
        private readonly IDbContextFactory<OneItbContext> _dbContextFactory;

        public CommentReportCountDataLoader(
            IBatchScheduler batchScheduler,
            IDbContextFactory<OneItbContext> dbContextFactory,
            DataLoaderOptions? options = null)
            : base(batchScheduler, options ?? new DataLoaderOptions())
        {
            _dbContextFactory = dbContextFactory;
        }

        // keys -> agrupa CommunityReports con CommentId presente -> conteo por CommentId o cero
        protected override async Task<IReadOnlyDictionary<Guid, int>> LoadBatchAsync(
            IReadOnlyList<Guid> keys,
            CancellationToken cancellationToken)
        {
            await using OneItbContext context = await _dbContextFactory.CreateDbContextAsync(cancellationToken);
            Dictionary<Guid, int> counts = await context.CommunityReports
                .IgnoreQueryFilters()
                .Where(report => report.CommentId != null && keys.Contains(report.CommentId.Value))
                .GroupBy(report => report.CommentId!.Value)
                .Select(group => new { Id = group.Key, Count = group.Count() })
                .ToDictionaryAsync(item => item.Id, item => item.Count, cancellationToken);

            return keys.ToDictionary(key => key, key => counts.TryGetValue(key, out int count) ? count : 0);
        }
    }

    internal static class MetricBatchLoader
    {
        // keys y keySelector -> agrupa y cuenta los userId solicitados -> conteo por usuario o cero
        public static async Task<IReadOnlyDictionary<Guid, int>> LoadByUserAsync(
            IDbContextFactory<OneItbContext> dbContextFactory,
            IReadOnlyList<Guid> keys,
            Func<OneItbContext, IQueryable<Guid>> keySelector,
            CancellationToken cancellationToken)
        {
            await using OneItbContext context = await dbContextFactory.CreateDbContextAsync(cancellationToken);
            Dictionary<Guid, int> counts = await keySelector(context)
                .Where(userId => keys.Contains(userId))
                .GroupBy(userId => userId)
                .Select(group => new { UserId = group.Key, Count = group.Count() })
                .ToDictionaryAsync(item => item.UserId, item => item.Count, cancellationToken);

            return keys.ToDictionary(key => key, key => counts.TryGetValue(key, out int count) ? count : 0);
        }
    }
}
