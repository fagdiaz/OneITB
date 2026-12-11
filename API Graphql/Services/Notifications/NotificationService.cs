using HotChocolate.Subscriptions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using OneItb.Data;
using OneItb.Entities.Models;

namespace Services.Notifications
{
    public sealed class NotificationService : INotificationService
    {
        private const int MaxNotificationPageSize = 50;
        private readonly OneItbContext _context;
        private readonly ITopicEventSender _eventSender;
        private readonly ILogger<NotificationService> _logger;

        public NotificationService(
            OneItbContext context,
            ITopicEventSender eventSender,
            ILogger<NotificationService> logger)
        {
            _context = context;
            _eventSender = eventSender;
            _logger = logger;
        }

        // Usuario activo -> excluye avisos de chat y ordena por fecha -> página de notificaciones
        public async Task<IReadOnlyList<Notification>> GetNotificationsAsync(
            Guid userId,
            int first,
            CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(userId, cancellationToken);
            int take = Math.Clamp(first, 1, MaxNotificationPageSize);

            return await NotificationGraph()
                .Where(notification => notification.UserId == userId)
                .OrderByDescending(notification => notification.UpdatedAt ?? notification.CreatedAt)
                .ThenByDescending(notification => notification.Id)
                .Take(take)
                .ToListAsync(cancellationToken);
        }

        // Usuario activo -> cuenta avisos de campanita sin leer -> total de no leídas
        public async Task<int> GetUnreadCountAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(userId, cancellationToken);
            return await BellNotifications()
                .AsNoTracking()
                .CountAsync(
                    notification => notification.UserId == userId && !notification.IsRead,
                    cancellationToken);
        }

        // Usuario activo -> crea y habilita los tipos faltantes -> preferencias ordenadas por tipo
        public async Task<IReadOnlyList<NotificationPreference>> GetPreferencesAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(userId, cancellationToken);
            var types = Enum.GetValues<NotificationType>().Where(type => type != NotificationType.PrivateMessage);
            List<NotificationPreference> existing = await _context.NotificationPreferences
                .Where(preference => preference.UserId == userId && preference.Type != NotificationType.PrivateMessage)
                .OrderBy(preference => preference.Type)
                .ToListAsync(cancellationToken);

            var missing = types
                .Where(type => existing.All(preference => preference.Type != type))
                .Select(type => new NotificationPreference
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    Type = type,
                    IsEnabled = true,
                    UpdatedAt = DateTime.UtcNow
                })
                .ToList();

            if (missing.Count > 0)
            {
                _context.NotificationPreferences.AddRange(missing);
                await _context.SaveChangesAsync(cancellationToken);
                existing.AddRange(missing);
            }

            return existing.OrderBy(preference => preference.Type).ToList();
        }

        // Usuario activo y tipo -> crea o actualiza según exista -> preferencia persistida
        public async Task<NotificationPreference> UpdatePreferenceAsync(
            Guid userId,
            NotificationType type,
            bool isEnabled,
            CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(userId, cancellationToken);
            if (type == NotificationType.PrivateMessage)
                throw new InvalidOperationException("Los mensajes privados se muestran en el contador del chat.");

            NotificationPreference? preference = await _context.NotificationPreferences
                .SingleOrDefaultAsync(
                    item => item.UserId == userId && item.Type == type,
                    cancellationToken);

            if (preference is null)
            {
                preference = new NotificationPreference
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    Type = type
                };
                _context.NotificationPreferences.Add(preference);
            }

            preference.IsEnabled = isEnabled;
            preference.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);

            return preference;
        }

        // Usuario activo y notificationId -> marca un aviso propio de campanita -> Notification
        public async Task<Notification> MarkReadAsync(
            Guid userId,
            Guid notificationId,
            CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(userId, cancellationToken);

            Notification notification = await BellNotifications()
                .SingleOrDefaultAsync(
                    item => item.Id == notificationId && item.UserId == userId,
                    cancellationToken)
                ?? throw new InvalidOperationException("Notificacion no encontrada.");

            if (!notification.IsRead)
            {
                notification.IsRead = true;
                await _context.SaveChangesAsync(cancellationToken);
            }

            return await NotificationGraph()
                .SingleAsync(
                    item => item.Id == notificationId && item.UserId == userId,
                    cancellationToken);
        }

        // Usuario activo -> marca sus avisos pendientes de campanita -> total actualizado
        public async Task<int> MarkAllReadAsync(
            Guid userId,
            CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(userId, cancellationToken);

            List<Notification> unread = await BellNotifications()
                .Where(notification => notification.UserId == userId && !notification.IsRead)
                .ToListAsync(cancellationToken);

            foreach (Notification notification in unread)
                notification.IsRead = true;

            await _context.SaveChangesAsync(cancellationToken);
            return unread.Count;
        }

        // Destinatarios elegibles -> guarda e intenta publicar cada aviso -> tópico de cada usuario
        public async Task<IReadOnlyList<Notification>> CreateNotificationsAsync(
            IReadOnlyCollection<Guid> userIds,
            NotificationType type,
            string message,
            string? actionUrl,
            CancellationToken cancellationToken = default)
        {
            var notifications = await PrepareNotificationsAsync(_context, userIds, type, message, actionUrl, cancellationToken);
            if (notifications.Count == 0)
                return notifications;

            _context.Notifications.AddRange(notifications);
            await _context.SaveChangesAsync(cancellationToken);

            Guid[] notificationIds = notifications.Select(notification => notification.Id).ToArray();
            List<Notification> persisted = await NotificationGraph()
                .Where(notification => notificationIds.Contains(notification.Id))
                .OrderByDescending(notification => notification.CreatedAt)
                .ToListAsync(cancellationToken);

            foreach (Notification notification in persisted)
            {
                try
                {
                    await _eventSender.SendAsync(
                        NotificationTopics.ForUser(notification.UserId),
                        notification,
                        cancellationToken);
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(
                        ex,
                        "Notification {NotificationId} persisted but real-time publication failed.",
                        notification.Id);
                }
            }

            return persisted;
        }

        // Cambios y destinatarios -> guarda avisos junto al cambio y luego publica -> estado persistido
        internal static async Task SaveWithNotificationsAsync(
            OneItbContext context, INotificationService? publisher, IReadOnlyCollection<Guid> userIds,
            NotificationType type, string message, string? actionUrl, CancellationToken cancellationToken)
        {
            var notifications = await PrepareNotificationsAsync(context, userIds, type, message, actionUrl, cancellationToken);
            context.Notifications.AddRange(notifications);
            await context.SaveChangesAsync(cancellationToken);

            if (publisher is not null)
            {
                foreach (Notification notification in notifications)
                    await publisher.PublishCommittedAsync(notification.Id, cancellationToken);
            }
        }

        // IDs y tipo -> excluye chat y filtra por actividad y preferencias -> avisos nuevos
        internal static async Task<IReadOnlyList<Notification>> PrepareNotificationsAsync(
            OneItbContext context, IReadOnlyCollection<Guid> userIds, NotificationType type,
            string message, string? actionUrl, CancellationToken cancellationToken)
        {
            if (type == NotificationType.PrivateMessage)
                return Array.Empty<Notification>();

            int messageLimit = type == NotificationType.SupportTicket ? 1800 : 500;
            string normalizedMessage = RequireText(message, messageLimit, "El mensaje de notificacion");
            string? normalizedActionUrl = NormalizeActionUrl(actionUrl);

            Guid[] distinctUserIds = userIds
                .Where(id => id != Guid.Empty)
                .Distinct()
                .ToArray();

            if (distinctUserIds.Length == 0)
                return Array.Empty<Notification>();

            Guid[] activeUserIds = await context.Users
                .AsNoTracking()
                .Where(user => distinctUserIds.Contains(user.Id) && user.IsActive)
                .Select(user => user.Id)
                .ToArrayAsync(cancellationToken);

            if (activeUserIds.Length == 0)
                return Array.Empty<Notification>();

            Guid[] disabledUserIds = await context.NotificationPreferences
                .AsNoTracking()
                .Where(preference =>
                    activeUserIds.Contains(preference.UserId) &&
                    preference.Type == type &&
                    !preference.IsEnabled)
                .Select(preference => preference.UserId)
                .ToArrayAsync(cancellationToken);

            var notifications = activeUserIds
                .Where(userId => !disabledUserIds.Contains(userId))
                .Select(userId => new Notification
                {
                    Id = Guid.NewGuid(),
                    UserId = userId,
                    Type = type,
                    Message = normalizedMessage,
                    ActionUrl = normalizedActionUrl,
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                })
                .ToList();

            return notifications;

        }

        // notificationId -> publica si pertenece a la campanita y registra fallos -> tópico del usuario
        public async Task PublishCommittedAsync(Guid notificationId, CancellationToken cancellationToken)
        {
            try
            {
                var notification = await NotificationGraph()
                    .SingleOrDefaultAsync(n => n.Id == notificationId, cancellationToken);
                if (notification is not null)
                    await PublishAsync(notification, cancellationToken);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Could not dispatch committed notification {NotificationId}.", notificationId);
            }
        }

        // Destinatario y GroupKey -> agrupa avisos de campanita de tipos habilitados -> aviso sin leer
        public async Task<Notification?> UpsertGroupedNotificationAsync(
            Guid userId,
            NotificationType type,
            Guid relatedInquiryId,
            string groupKey,
            string singularMessage,
            string pluralMessageTemplate,
            CancellationToken cancellationToken = default,
            string? actionUrl = null)
        {
            if (type == NotificationType.PrivateMessage)
                return null;

            if (userId == Guid.Empty || relatedInquiryId == Guid.Empty)
                throw new ArgumentException("El destinatario y la publicacion son obligatorios.");

            string normalizedGroupKey = RequireText(groupKey, 160, "La clave de agrupacion");
            string normalizedSingular = RequireText(singularMessage, 500, "El mensaje singular");
            string normalizedPlural = RequireText(pluralMessageTemplate, 500, "El mensaje plural");
            if (!normalizedPlural.Contains("{count}", StringComparison.Ordinal))
                throw new ArgumentException("El mensaje plural debe incluir el marcador {count}.");

            bool canReceive = await _context.Users
                .AsNoTracking()
                .AnyAsync(user => user.Id == userId && user.IsActive, cancellationToken);
            if (!canReceive)
                return null;

            bool inquiryExists = await _context.Inquiries
                .AsNoTracking()
                .AnyAsync(inquiry => inquiry.Id == relatedInquiryId, cancellationToken);
            if (!inquiryExists)
                throw new InvalidOperationException("La publicacion relacionada no existe.");

            bool disabled = await _context.NotificationPreferences
                .AsNoTracking()
                .AnyAsync(
                    preference =>
                        preference.UserId == userId &&
                        preference.Type == type &&
                        !preference.IsEnabled,
                    cancellationToken);
            if (disabled)
                return null;

            string resolvedActionUrl = NormalizeActionUrl(actionUrl)
                ?? $"/feed?inquiryId={relatedInquiryId:D}";

            for (int attempt = 0; attempt < 3; attempt++)
            {
                Notification? notification = await _context.Notifications
                    .SingleOrDefaultAsync(
                        item => item.UserId == userId && item.GroupKey == normalizedGroupKey,
                        cancellationToken);
                bool isNew = notification is null;

                if (isNew)
                {
                    notification = new Notification
                    {
                        Id = Guid.NewGuid(),
                        UserId = userId,
                        Type = type,
                        Message = normalizedSingular,
                        ActionUrl = resolvedActionUrl,
                        IsRead = false,
                        CreatedAt = DateTime.UtcNow,
                        UpdatedAt = DateTime.UtcNow,
                        GroupKey = normalizedGroupKey,
                        AggregateCount = 1,
                        RelatedInquiryId = relatedInquiryId
                    };
                    _context.Notifications.Add(notification);
                }
                else
                {
                    notification!.AggregateCount = checked(notification.AggregateCount + 1);
                    notification.Message = FormatGroupedMessage(
                        normalizedSingular,
                        normalizedPlural,
                        notification.AggregateCount);
                    notification.ActionUrl = resolvedActionUrl;
                    notification.IsRead = false;
                    notification.UpdatedAt = DateTime.UtcNow;
                    notification.RelatedInquiryId = relatedInquiryId;
                }

                try
                {
                    await _context.SaveChangesAsync(cancellationToken);
                    Notification persisted = await NotificationGraph()
                        .SingleAsync(item => item.Id == notification!.Id, cancellationToken);
                    await PublishAsync(persisted, cancellationToken);
                    return persisted;
                }
                catch (DbUpdateConcurrencyException) when (attempt < 2)
                {
                    _context.Entry(notification!).State = EntityState.Detached;
                }
                catch (DbUpdateException) when (isNew && attempt < 2)
                {
                    _context.Entry(notification!).State = EntityState.Detached;
                }
            }

            throw new InvalidOperationException("No se pudo actualizar la notificacion agrupada por concurrencia.");
        }

        private IQueryable<Notification> BellNotifications() =>
            _context.Notifications.Where(notification => notification.Type != NotificationType.PrivateMessage);

        // Avisos de campanita -> incluye User sin seguimiento -> consulta IQueryable
        private IQueryable<Notification> NotificationGraph()
        {
            return BellNotifications()
                .AsNoTracking()
                .Include(notification => notification.User);
        }

        // Notification -> propaga cancelación del token y registra otros fallos -> tópico del usuario
        private async Task PublishAsync(Notification notification, CancellationToken cancellationToken)
        {
            try
            {
                await _eventSender.SendAsync(
                    NotificationTopics.ForUser(notification.UserId),
                    notification,
                    cancellationToken);
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                throw;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Notification {NotificationId} persisted but real-time publication failed.",
                    notification.Id);
            }
        }

        // count y plantillas -> elige singular o sustituye {count} y valida -> mensaje agrupado
        private static string FormatGroupedMessage(
            string singularMessage,
            string pluralMessageTemplate,
            int count)
        {
            if (count <= 1)
                return singularMessage;

            string message = pluralMessageTemplate.Replace(
                "{count}",
                count.ToString(System.Globalization.CultureInfo.InvariantCulture),
                StringComparison.Ordinal);
            return RequireText(message, 500, "El mensaje agrupado");
        }

        // userId -> exige que el usuario exista y esté activo -> validación del destinatario
        private async Task EnsureActiveUserAsync(
            Guid userId,
            CancellationToken cancellationToken)
        {
            bool exists = await _context.Users.AnyAsync(
                user => user.Id == userId && user.IsActive,
                cancellationToken);
            if (!exists)
                throw new InvalidOperationException("Usuario no encontrado o inactivo.");
        }

        // value -> recorta y rechaza vacíos o excesos de maxLength -> texto normalizado
        private static string RequireText(string value, int maxLength, string fieldName)
        {
            string normalized = value?.Trim() ?? string.Empty;
            if (normalized.Length == 0)
                throw new ArgumentException($"{fieldName} es obligatorio.");
            if (normalized.Length > maxLength)
                throw new ArgumentException($"{fieldName} no puede superar {maxLength} caracteres.");
            return normalized;
        }

        // actionUrl -> exige / inicial o URI absoluta, sin .. y hasta 300 -> URL recortada o null
        private static string? NormalizeActionUrl(string? actionUrl)
        {
            if (string.IsNullOrWhiteSpace(actionUrl))
                return null;

            string normalized = actionUrl.Trim();
            if (normalized.Length > 300 ||
                normalized.Contains("..", StringComparison.Ordinal) ||
                (!normalized.StartsWith("/", StringComparison.Ordinal) &&
                 !Uri.TryCreate(normalized, UriKind.Absolute, out _)))
            {
                throw new InvalidOperationException("La URL de accion de la notificacion no es valida.");
            }

            return normalized;
        }
    }
}
