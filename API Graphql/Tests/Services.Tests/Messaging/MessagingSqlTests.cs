using System.Data;
using System.Data.Common;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Logging.Abstractions;
using OneItb.Data;
using OneItb.Entities.Models;
using Services.Messaging;
using Services.Repositories;
using Services.Tests.Hardening.Gob12;
using Xunit;

namespace Services.Tests.Messaging;

[Trait("Category", "GOB12SqlConcurrency")]
public sealed class MessagingSqlTests(Gob12SqlFixture fixture) : IClassFixture<Gob12SqlFixture>
{
    [Fact]
    public async Task MarkConversationRead_LeavesAnotherSenderAndOutgoingMessagesUnread()
    {
        await using var db = fixture.Open();
        var service = new MessagingService(db, new UnitOfWork(db), NullLogger<MessagingService>.Instance);
        Message selected = await service.SendMessageAsync(fixture.Sender, fixture.Receiver, "Primary thread");
        Message other = await service.SendMessageAsync(fixture.OtherReceiver, fixture.Receiver, "Other thread");
        Message outgoing = await service.SendMessageAsync(fixture.Receiver, fixture.Sender, "Outgoing");

        Assert.Empty(await db.Notifications.ToListAsync());
        Assert.Equal(2, await service.GetUnreadMessagesCountAsync(fixture.Receiver));
        var marked = await service.MarkConversationReadAsync(fixture.Receiver, fixture.Sender);
        Assert.Equal(1, marked.MarkedCount);
        Assert.Equal(0, (await service.MarkConversationReadAsync(fixture.Receiver, fixture.Sender)).MarkedCount);
        Assert.Equal(1, await service.GetUnreadMessagesCountAsync(fixture.Receiver));

        var states = await db.Messages.AsNoTracking().ToDictionaryAsync(message => message.Id, message => message.IsRead);
        Assert.True(states[selected.Id]);
        Assert.False(states[other.Id]);
        Assert.False(states[outgoing.Id]);
    }

    [Fact]
    public async Task SearchChatContacts_MatchesAccentsOnSqlServer()
    {
        await using var db = fixture.Open();
        var user = await db.Users.SingleAsync(item => item.Id == fixture.OtherReceiver);
        user.FirstName = "Juan";
        user.LastName = "Pérez";
        await db.SaveChangesAsync();
        var service = new MessagingService(db, new UnitOfWork(db), NullLogger<MessagingService>.Instance);

        var contacts = await service.SearchChatContactsAsync(fixture.Sender, "JUAN PEREZ", 1);
        Assert.Equal(user.Id, Assert.Single(contacts).UserId);
    }
}

public sealed class MessagingSqlCommandTests
{
    [Fact]
    public async Task SearchChatContacts_TranslatesDirectoryRankingAndConversationProjection()
    {
        var command = new CaptureDirectoryQuery();
        var options = new DbContextOptionsBuilder<OneItbContext>()
            .UseSqlServer("Server=localhost;Database=Unused;Integrated Security=True")
            .AddInterceptors(new SuppressConnection(), command)
            .Options;
        await using var db = new OneItbContext(options);
        var service = new MessagingService(db, new UnitOfWork(db), NullLogger<MessagingService>.Instance);

        Assert.Empty(await service.SearchChatContactsAsync(Guid.NewGuid(), "juan perez", 5));
        string sql = Assert.IsType<string>(command.Sql);
        Assert.Contains("COLLATE Latin1_General_100_CI_AI", sql);
        Assert.Contains("[UserCareers]", sql);
        Assert.Contains("[IsPublicProfile]", sql);
        Assert.Contains("[Messages]", sql);
        Assert.Contains("ORDER BY", sql);
    }

    [Fact]
    public async Task MarkConversationRead_RestrictsSqlUpdateToUnreadMessagesBetweenTheTwoParticipants()
    {
        var command = new CaptureReadUpdate();
        var options = new DbContextOptionsBuilder<OneItbContext>()
            .UseSqlServer("Server=localhost;Database=Unused;Integrated Security=True")
            .AddInterceptors(new SuppressConnection(), command)
            .Options;
        await using var db = new OneItbContext(options);
        var service = new MessagingService(db, new UnitOfWork(db), NullLogger<MessagingService>.Instance);
        Guid viewer = Guid.NewGuid();
        Guid peer = Guid.NewGuid();

        Assert.Equal(1, (await service.MarkConversationReadAsync(viewer, peer)).MarkedCount);
        string where = Assert.IsType<string>(command.Sql).Split("WHERE", StringSplitOptions.None)[1];
        Assert.Contains($"[ReceiverId] = {command.ParameterFor(viewer)}", where);
        Assert.Contains($"[SenderId] = {command.ParameterFor(peer)}", where);
        Assert.Contains("[IsRead] = CAST(0 AS bit)", where);
    }

    private sealed class SuppressConnection : DbConnectionInterceptor
    {
        public override ValueTask<InterceptionResult> ConnectionOpeningAsync(
            DbConnection connection, ConnectionEventData eventData, InterceptionResult result,
            CancellationToken cancellationToken = default) =>
            ValueTask.FromResult(InterceptionResult.Suppress());
    }

    private sealed class CaptureDirectoryQuery : DbCommandInterceptor
    {
        public string? Sql { get; private set; }

        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result,
            CancellationToken cancellationToken = default)
        {
            var rows = new DataTable();
            if (command.CommandText.Contains("[Messages]", StringComparison.Ordinal))
            {
                Sql = command.CommandText;
            }
            else
            {
                rows.Columns.Add("IsActive", typeof(bool));
                rows.Rows.Add(true);
            }
            return ValueTask.FromResult(InterceptionResult<DbDataReader>.SuppressWithResult(rows.CreateDataReader()));
        }
    }

    private sealed class CaptureReadUpdate : DbCommandInterceptor
    {
        private Dictionary<Guid, string> parameters = new();
        public string? Sql { get; private set; }
        public string ParameterFor(Guid value) => parameters[value];

        public override ValueTask<InterceptionResult<DbDataReader>> ReaderExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<DbDataReader> result,
            CancellationToken cancellationToken = default)
        {
            // Supply the two active participant rows without opening a SQL Server connection.
            var participants = new DataTable();
            participants.Columns.Add("IsCurrentUser", typeof(bool));
            participants.Rows.Add(true);
            participants.Rows.Add(false);
            return ValueTask.FromResult(InterceptionResult<DbDataReader>.SuppressWithResult(participants.CreateDataReader()));
        }

        public override ValueTask<InterceptionResult<int>> NonQueryExecutingAsync(
            DbCommand command, CommandEventData eventData, InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            Sql = command.CommandText;
            parameters = command.Parameters.Cast<DbParameter>()
                .Where(parameter => parameter.Value is Guid)
                .ToDictionary(parameter => (Guid)parameter.Value!, parameter => parameter.ParameterName);
            return ValueTask.FromResult(InterceptionResult<int>.SuppressWithResult(1));
        }
    }
}
