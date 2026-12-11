using HotChocolate.Subscriptions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using OneItb.Entities.Models;
using Services.Notifications;
using Services.Tests.TestSupport;
using Xunit;

namespace Services.Tests.Notifications;

public sealed class NotificationServiceTests
{
    [Fact]
    public async Task GetPreferencesAsync_CreatesDefaultsOnlyForTypesShownInTheBell()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        NotificationService service = CreateService(context);
        context.NotificationPreferences.Add(new NotificationPreference
        {
            UserId = ServiceTestData.StudentUserId,
            Type = NotificationType.PrivateMessage,
            IsEnabled = true
        });
        await context.SaveChangesAsync();

        IReadOnlyList<NotificationPreference> preferences = await service.GetPreferencesAsync(ServiceTestData.StudentUserId);

        Assert.Equal(Enum.GetValues<NotificationType>().Length - 1, preferences.Count);
        Assert.DoesNotContain(preferences, item => item.Type == NotificationType.PrivateMessage);
        Assert.All(preferences, preference => Assert.True(preference.IsEnabled));
        Assert.Equal(preferences.Count + 1, await context.NotificationPreferences.CountAsync());
        await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.UpdatePreferenceAsync(ServiceTestData.StudentUserId, NotificationType.PrivateMessage, false));
    }

    [Fact]
    public async Task CreateNotificationsAsync_SuppressesDisabledPreferencesAndInactiveUsers()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        context.NotificationPreferences.Add(new NotificationPreference
        {
            Id = Guid.NewGuid(),
            UserId = ServiceTestData.StudentUserId,
            Type = NotificationType.AcademicResource,
            IsEnabled = false,
            UpdatedAt = DateTime.UtcNow
        });
        await context.SaveChangesAsync();
        Mock<ITopicEventSender> sender = CreateSenderMock();
        NotificationService service = CreateService(context, sender);

        IReadOnlyList<Notification> notifications = await service.CreateNotificationsAsync(
            new[] { ServiceTestData.StudentUserId, ServiceTestData.InactiveUserId },
            NotificationType.AcademicResource,
            "Nuevo apunte disponible",
            "/academic");

        Assert.Empty(notifications);
        Assert.Empty(context.Notifications);
        sender.Verify(
            service => service.SendAsync(
                It.IsAny<string>(),
                It.IsAny<Notification>(),
                It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task CreateNotificationsAsync_PersistsAndPublishesForActiveUsers()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        Mock<ITopicEventSender> sender = CreateSenderMock();
        NotificationService service = CreateService(context, sender);

        IReadOnlyList<Notification> notifications = await service.CreateNotificationsAsync(
            new[] { ServiceTestData.StudentUserId, ServiceTestData.StudentUserId, ServiceTestData.InactiveUserId },
            NotificationType.AcademicProgress,
            "Se actualizo tu nota",
            "/academic");

        Notification notification = Assert.Single(notifications);
        Assert.Equal(ServiceTestData.StudentUserId, notification.UserId);
        Assert.False(notification.IsRead);
        Assert.Single(context.Notifications);
        sender.Verify(
            service => service.SendAsync(
                NotificationTopics.ForUser(ServiceTestData.StudentUserId),
                It.Is<Notification>(item => item.UserId == ServiceTestData.StudentUserId),
                It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task CreateNotificationsAsync_KeepsPersistedNotificationsWhenRealtimePublishFails()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        var sender = new Mock<ITopicEventSender>(MockBehavior.Strict);
        sender
            .Setup(service => service.SendAsync(
                It.IsAny<string>(),
                It.IsAny<Notification>(),
                It.IsAny<CancellationToken>()))
            .Throws(new InvalidOperationException("WebSocket unavailable"));
        NotificationService service = CreateService(context, sender);

        IReadOnlyList<Notification> notifications = await service.CreateNotificationsAsync(
            new[] { ServiceTestData.StudentUserId },
            NotificationType.SiuSync,
            "Sincronizacion SIU finalizada",
            "/academic?subjectId=101");

        Assert.Single(notifications);
        Assert.Single(context.Notifications);
    }

    [Fact]
    public async Task MarkReadAsync_RejectsNotificationOwnedByAnotherUser()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        var notification = new Notification
        {
            Id = Guid.NewGuid(),
            UserId = ServiceTestData.OtherStudentUserId,
            Type = NotificationType.AcademicResource,
            Message = "Privada",
            ActionUrl = "/academic",
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };
        context.Notifications.Add(notification);
        await context.SaveChangesAsync();
        NotificationService service = CreateService(context);

        InvalidOperationException exception = await Assert.ThrowsAsync<InvalidOperationException>(() =>
            service.MarkReadAsync(ServiceTestData.StudentUserId, notification.Id));

        Assert.Contains("no encontrada", exception.Message, StringComparison.OrdinalIgnoreCase);
        Assert.False(context.Notifications.Single().IsRead);
    }

    [Fact]
    public async Task MarkAllReadAsync_OnlyMarksCurrentUserNotifications()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        context.Notifications.AddRange(
            CreateNotification(ServiceTestData.StudentUserId),
            CreateNotification(ServiceTestData.StudentUserId),
            CreateNotification(ServiceTestData.OtherStudentUserId));
        await context.SaveChangesAsync();
        NotificationService service = CreateService(context);

        int changed = await service.MarkAllReadAsync(ServiceTestData.StudentUserId);

        Assert.Equal(2, changed);
        Assert.All(
            context.Notifications.Where(notification => notification.UserId == ServiceTestData.StudentUserId),
            notification => Assert.True(notification.IsRead));
        Assert.False(context.Notifications.Single(notification => notification.UserId == ServiceTestData.OtherStudentUserId).IsRead);
    }

    [Fact]
    public async Task UpsertGroupedNotificationAsync_ReusesGroupIncrementsAndReopensUnread()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedAcademicGraphAsync(context);
        var inquiry = new Inquiry
        {
            Id = Guid.NewGuid(),
            UserId = ServiceTestData.StudentUserId,
            SubjectId = ServiceTestData.SubjectId,
            Title = "Publicacion agrupada",
            Content = "Contenido base",
            PublishDate = DateTime.UtcNow,
            IsActive = true
        };
        context.Inquiries.Add(inquiry);
        await context.SaveChangesAsync();
        NotificationService service = CreateService(context);

        Notification first = Assert.IsType<Notification>(await service.UpsertGroupedNotificationAsync(
            ServiceTestData.StudentUserId,
            NotificationType.SocialReaction,
            inquiry.Id,
            $"social-reaction:inquiry:{inquiry.Id:D}",
            "Tu publicación recibió un Me gusta.",
            "Tu publicación recibió {count} Me gusta."));
        await service.MarkReadAsync(ServiceTestData.StudentUserId, first.Id);
        Notification second = Assert.IsType<Notification>(await service.UpsertGroupedNotificationAsync(
            ServiceTestData.StudentUserId,
            NotificationType.SocialReaction,
            inquiry.Id,
            $"social-reaction:inquiry:{inquiry.Id:D}",
            "Tu publicación recibió un Me gusta.",
            "Tu publicación recibió {count} Me gusta."));

        Assert.Equal(first.Id, second.Id);
        Assert.Equal(2, second.AggregateCount);
        Assert.False(second.IsRead);
        Assert.Contains("2 Me gusta", second.Message, StringComparison.Ordinal);
        Assert.Equal($"/feed?inquiryId={inquiry.Id:D}", second.ActionUrl);
        Assert.Single(context.Notifications);
        Assert.Equal(1, await service.GetUnreadCountAsync(ServiceTestData.StudentUserId));
    }

    [Fact]
    public async Task Bell_ExcludesHistoricalPrivateMessagesAndRejectsNewChatNotifications()
    {
        await using var context = ServiceTestData.CreateContext();
        await ServiceTestData.SeedNotificationUsersAsync(context);
        Guid recipient = ServiceTestData.StudentUserId;
        Notification chatReminder = CreateNotification(recipient);
        chatReminder.Type = NotificationType.PrivateMessage;
        Notification academic = CreateNotification(recipient);
        chatReminder.CreatedAt = academic.CreatedAt.AddMinutes(1);
        context.Notifications.AddRange(chatReminder, academic);
        await context.SaveChangesAsync();
        Mock<ITopicEventSender> sender = CreateSenderMock();
        NotificationService service = CreateService(context, sender);

        // Chat alerts now belong to the Messages badge. Old rows must stay out of the bell too.
        Assert.Equal(academic.Id, Assert.Single(await service.GetNotificationsAsync(recipient, 1)).Id);
        Assert.Equal(1, await service.GetUnreadCountAsync(recipient));
        Assert.Empty(await service.CreateNotificationsAsync(
            new[] { recipient }, NotificationType.PrivateMessage, "Nuevo mensaje.", "/chat"));
        Assert.Null(await service.UpsertGroupedNotificationAsync(
            recipient, NotificationType.PrivateMessage, Guid.NewGuid(), "chat", "Nuevo mensaje.", "{count} mensajes."));
        await service.PublishCommittedAsync(chatReminder.Id, CancellationToken.None);

        Assert.Equal(2, await context.Notifications.CountAsync());
        Assert.Equal(1, await service.MarkAllReadAsync(recipient));
        Assert.False(chatReminder.IsRead);
        Assert.Equal(0, await service.GetUnreadCountAsync(recipient));
        sender.VerifyNoOtherCalls();
    }

    private static NotificationService CreateService(
        OneItb.Data.OneItbContext context,
        Mock<ITopicEventSender>? sender = null)
    {
        return new NotificationService(
            context,
            (sender ?? CreateSenderMock()).Object,
            Mock.Of<ILogger<NotificationService>>());
    }

    private static Mock<ITopicEventSender> CreateSenderMock()
    {
        var sender = new Mock<ITopicEventSender>(MockBehavior.Strict);
        sender
            .Setup(service => service.SendAsync(
                It.IsAny<string>(),
                It.IsAny<Notification>(),
                It.IsAny<CancellationToken>()))
            .Returns(ValueTask.CompletedTask);

        return sender;
    }

    private static Notification CreateNotification(Guid userId)
    {
        return new Notification
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Type = NotificationType.AcademicResource,
            Message = "Mensaje de prueba",
            ActionUrl = "/academic",
            IsRead = false,
            CreatedAt = DateTime.UtcNow
        };
    }
}
