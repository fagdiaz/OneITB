using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.Core.Services.Interfaces;
using Services.Users;

namespace Services.Messaging
{
    public class MessagingService : IMessagingService
    {
        private const int MaxContentLength = 2000;
        private readonly OneItbContext _context;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<MessagingService> _logger;

        public MessagingService(
            OneItbContext context,
            IUnitOfWork unitOfWork,
            ILogger<MessagingService> logger)
        {
            _context = context;
            _unitOfWork = unitOfWork;
            _logger = logger;
        }

        // currentUserId -> lista destinatarios permitidos y cuenta no leídos -> MessagingContact
        public IQueryable<MessagingContact> GetContacts(Guid currentUserId)
        {
            var contacts = UserDirectorySearch.ContactableUsers(_context, currentUserId)
                .Where(user => user.Id != currentUserId)
                .OrderBy(user => user.FirstName)
                .ThenBy(user => user.LastName)
                .ThenBy(user => user.Id);

            return ProjectContacts(contacts, currentUserId);
        }

        // Actor activo y término -> busca otros usuarios antes de aplicar el límite -> contactos de chat
        public async Task<IReadOnlyList<MessagingContact>> SearchChatContactsAsync(
            Guid currentUserId, string? searchTerm, int first, CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(currentUserId, cancellationToken);
            var contacts = UserDirectorySearch.Search(_context, searchTerm, currentUserId)
                .Where(user => user.Id != currentUserId)
                .Take(Math.Clamp(first, 1, 50));

            return await ProjectContacts(contacts, currentUserId).ToListAsync(cancellationToken);
        }

        // Destinatario activo -> cuenta mensajes entrantes de remitentes activos -> total
        public async Task<int> GetUnreadMessagesCountAsync(
            Guid currentUserId, CancellationToken cancellationToken = default)
        {
            await EnsureActiveUserAsync(currentUserId, cancellationToken);
            return await UnreadIncomingMessages(currentUserId)
                .AsNoTracking()
                .CountAsync(message => message.Sender.IsActive, cancellationToken);
        }

        // Usuarios del directorio y actor -> proyecta identidad, último mensaje y no leídos -> contactos
        private static IQueryable<MessagingContact> ProjectContacts(IQueryable<User> users, Guid currentUserId)
        {
            return users.Select(user => new MessagingContact
            {
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Role = user.Role,
                AvatarUrl = user.AvatarUrl,
                LastMessageAt = user.SentMessages
                    .Where(message => message.ReceiverId == currentUserId)
                    .Select(message => (DateTime?)message.SentAt)
                    .Concat(
                        user.ReceivedMessages
                            .Where(message => message.SenderId == currentUserId)
                            .Select(message => (DateTime?)message.SentAt))
                    .Max(),
                LastMessageContent = user.SentMessages
                    .Where(message => message.ReceiverId == currentUserId)
                    .Select(m => new { m.Id, m.SentAt, Content = (m.Content != null && m.Content.Length > 0) ? m.Content : (m.Attachments.Any() ? "Adjunto" : string.Empty) })
                    .Concat(
                        user.ReceivedMessages
                            .Where(message => message.SenderId == currentUserId)
                            .Select(m => new { m.Id, m.SentAt, Content = (m.Content != null && m.Content.Length > 0) ? m.Content : (m.Attachments.Any() ? "Adjunto" : string.Empty) }))
                    .OrderByDescending(m => m.SentAt)
                    .ThenByDescending(m => m.Id)
                    .Select(m => m.Content)
                    .FirstOrDefault() ?? string.Empty,
                UnreadCount = user.SentMessages.Count(message =>
                    message.ReceiverId == currentUserId &&
                    !message.IsRead)
            });
        }

        // Actor activo -> resume y ordena sus conversaciones por actividad reciente -> ActiveConversationDto
        public IQueryable<ActiveConversationDto> GetActiveConversations(Guid currentUserId)
        {
            EnsureActiveUser(currentUserId);

            return _context.Users
                .AsNoTracking()
                .Where(user => user.Id != currentUserId && user.IsActive &&
                    (user.SentMessages.Any(m => m.ReceiverId == currentUserId) ||
                     user.ReceivedMessages.Any(m => m.SenderId == currentUserId)))
                .Select(user => new ActiveConversationDto
                {
                    Contact = user,
                    LastMessageAt = user.SentMessages
                        .Where(message => message.ReceiverId == currentUserId)
                        .Select(message => (DateTime?)message.SentAt)
                        .Concat(user.ReceivedMessages
                            .Where(message => message.SenderId == currentUserId)
                            .Select(message => (DateTime?)message.SentAt))
                        .Max(),
                    UnreadCount = user.SentMessages.Count(message =>
                        message.ReceiverId == currentUserId && !message.IsRead),
                    LastMessage = user.SentMessages
                        .Where(message => message.ReceiverId == currentUserId)
                        .Select(m => new { m.Id, m.SentAt, Content = (m.Content != null && m.Content.Length > 0) ? m.Content : (m.Attachments.Any() ? "Adjunto" : string.Empty) })
                        .Concat(
                            user.ReceivedMessages
                                .Where(message => message.SenderId == currentUserId)
                                .Select(m => new { m.Id, m.SentAt, Content = (m.Content != null && m.Content.Length > 0) ? m.Content : (m.Attachments.Any() ? "Adjunto" : string.Empty) }))
                        .OrderByDescending(m => m.SentAt)
                        .ThenByDescending(m => m.Id)
                        .Select(m => m.Content)
                        .FirstOrDefault() ?? string.Empty
                })
                .OrderByDescending(dto => dto.LastMessageAt)
                .ThenBy(dto => dto.Contact.Id);
        }

        // searchTerm -> busca texto en mensajes enviados o recibidos por currentUserId -> Message
        public IQueryable<Message> SearchMyMessages(Guid currentUserId, string searchTerm)
        {
            EnsureActiveUser(currentUserId);

            if (string.IsNullOrWhiteSpace(searchTerm))
                return Enumerable.Empty<Message>().AsQueryable();

            string term = searchTerm.Trim();
            return _context.Messages
                .Include(message => message.Attachments)
                .AsNoTracking()
                .Where(m => (m.SenderId == currentUserId || m.ReceiverId == currentUserId) &&
                            m.Content != null && m.Content.Contains(term))
                .OrderByDescending(m => m.SentAt)
                .ThenByDescending(m => m.Id);
        }

        // currentUserId y otherUserId -> valida el par activo y filtra sus mensajes -> hilo con adjuntos
        public IQueryable<Message> GetConversation(Guid currentUserId, Guid otherUserId)
        {
            EnsureParticipantPair(currentUserId, otherUserId);

            return _context.Messages
                .Include(message => message.Attachments)
                .AsNoTracking()
                .Where(message =>
                    (message.SenderId == currentUserId && message.ReceiverId == otherUserId) ||
                    (message.SenderId == otherUserId && message.ReceiverId == currentUserId))
                .OrderByDescending(message => message.SentAt)
                .ThenByDescending(message => message.Id);
        }

        // Remitente y texto -> autoriza destinatario y valida contenido -> Message sin leer
        public async Task<Message> SendMessageAsync(
            Guid senderId,
            Guid receiverId,
            string content,
            CancellationToken cancellationToken = default)
        {
            await EnsureCanSendAsync(senderId, receiverId, cancellationToken);

            string normalizedContent = content?.Trim() ?? string.Empty;
            if (normalizedContent.Length == 0)
                throw new ArgumentException("El mensaje no puede estar vacío.", nameof(content));
            if (normalizedContent.Length > MaxContentLength)
                throw new ArgumentException($"El mensaje no puede superar los {MaxContentLength} caracteres.", nameof(content));

            var message = new Message
            {
                Id = Guid.NewGuid(),
                SenderId = senderId,
                ReceiverId = receiverId,
                Content = normalizedContent,
                SentAt = DateTime.UtcNow,
                IsRead = false
            };

            await _unitOfWork.Messages.AddAsync(message, cancellationToken);
            await _unitOfWork.CompleteAsync(cancellationToken);

            message.Sender = await _context.Users.AsNoTracking().SingleAsync(
                user => user.Id == senderId,
                cancellationToken);
            message.Receiver = await _context.Users.AsNoTracking().SingleAsync(
                user => user.Id == receiverId,
                cancellationToken);

            _logger.LogInformation(
                "Private message {MessageId} persisted from {SenderId} to {ReceiverId}.",
                message.Id,
                senderId,
                receiverId);

            return message;
        }

        // Mensaje privado -> autoriza destinatario, valida cargas propias y deduplica -> Message
        public async Task<Message> SendPrivateMessageAsync(
            Guid senderId,
            Guid receiverId,
            Guid clientMessageId,
            string? content,
            IReadOnlyList<Guid> uploadIds,
            CancellationToken cancellationToken = default)
        {
            await EnsureCanSendAsync(senderId, receiverId, cancellationToken);

            if (clientMessageId == Guid.Empty)
                throw new ArgumentException("El identificador de mensaje de cliente es obligatorio.", nameof(clientMessageId));

            string normalizedContent = content?.Trim() ?? string.Empty;
            if (normalizedContent.Length > MaxContentLength)
                throw new ArgumentException($"El mensaje no puede superar los {MaxContentLength} caracteres.", nameof(content));

            uploadIds ??= Array.Empty<Guid>();
            if (uploadIds.Count > 4)
                throw new ArgumentException("Cada mensaje admite como máximo 4 archivos adjuntos.", nameof(uploadIds));

            if (normalizedContent.Length == 0 && uploadIds.Count == 0)
                throw new ArgumentException("El mensaje no puede estar vacío.", nameof(content));

            if (uploadIds.Distinct().Count() != uploadIds.Count)
                throw new ArgumentException("No se pueden repetir archivos adjuntos en el mismo mensaje.", nameof(uploadIds));

            // Idempotencia: consultar primero por (SenderId, ClientMessageId)
            var existingMessage = await _context.Messages
                .AsNoTracking()
                .Include(m => m.Attachments)
                .Include(m => m.Sender)
                .Include(m => m.Receiver)
                .FirstOrDefaultAsync(
                    m => m.SenderId == senderId && m.ClientMessageId == clientMessageId,
                    cancellationToken);

            if (existingMessage != null)
            {
                EnsureMatchingPrivateMessage(existingMessage, receiverId, normalizedContent, uploadIds);

                _logger.LogInformation("Idempotent private message hit for ClientMessageId {ClientMessageId}.", clientMessageId);
                return existingMessage;
            }

            // Validar uploads en memoria y existencia en DB
            List<PrivateUpload> uploads = new();
            if (uploadIds.Count > 0)
            {
                uploads = await _context.PrivateUploads
                    .AsNoTracking()
                    .Where(u => uploadIds.Contains(u.Id))
                    .ToListAsync(cancellationToken);

                if (uploads.Count != uploadIds.Count)
                    throw new ArgumentException("Uno o más archivos adjuntos no existen.");

                long totalBytes = 0;
                DateTime now = DateTime.UtcNow;

                foreach (var uploadId in uploadIds)
                {
                    var upload = uploads.First(u => u.Id == uploadId);
                    if (upload.OwnerId != senderId)
                        throw new ArgumentException("El archivo adjunto no pertenece al usuario remitente.");

                    if (upload.IsConsumed)
                        throw new ArgumentException("El archivo adjunto ya ha sido utilizado.");

                    if (upload.ExpiresAtUtc <= now)
                        throw new ArgumentException("El archivo adjunto ha caducado.");

                    totalBytes += upload.ByteSize;
                }

                if (totalBytes > 15 * 1024 * 1024)
                    throw new ArgumentException("El tamaño total agregado de los adjuntos supera los 15 MB.");
            }

            var isRelational = _context.Database.IsRelational();
            IDbContextTransaction? transaction = isRelational
                ? await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable, cancellationToken)
                : null;

            try
            {
                // Re-verificar idempotencia dentro de la transacción
                var rechecked = await _context.Messages
                    .AsNoTracking()
                    .Include(m => m.Attachments)
                    .Include(m => m.Sender)
                    .Include(m => m.Receiver)
                    .FirstOrDefaultAsync(
                        m => m.SenderId == senderId && m.ClientMessageId == clientMessageId,
                        cancellationToken);

                if (rechecked != null)
                {
                    EnsureMatchingPrivateMessage(rechecked, receiverId, normalizedContent, uploadIds);
                    if (transaction != null)
                        await transaction.RollbackAsync(cancellationToken);
                    return rechecked;
                }

                // Marcar uploads como consumidos
                if (uploads.Count > 0)
                {
                    var freshUploads = await _context.PrivateUploads
                        .Where(u => uploadIds.Contains(u.Id))
                        .ToListAsync(cancellationToken);

                    foreach (var upload in freshUploads)
                    {
                        if (upload.IsConsumed)
                            throw new InvalidOperationException("La carga privada ya ha sido consumida");

                        upload.IsConsumed = true;
                    }
                }

                var message = new Message
                {
                    Id = Guid.NewGuid(),
                    ClientMessageId = clientMessageId,
                    SenderId = senderId,
                    ReceiverId = receiverId,
                    Content = normalizedContent,
                    SentAt = DateTime.UtcNow,
                    IsRead = false
                };

                int orderIndex = 0;
                foreach (var uploadId in uploadIds)
                {
                    var upload = uploads.First(u => u.Id == uploadId);
                    message.Attachments.Add(new MessageAttachment
                    {
                        Id = Guid.NewGuid(),
                        MessageId = message.Id,
                        UploadId = upload.Id,
                        OrderIndex = orderIndex++,
                        FileName = upload.FileName,
                        ContentType = upload.ContentType,
                        ByteSize = upload.ByteSize
                    });
                }

                await _context.Messages.AddAsync(message, cancellationToken);
                await _context.SaveChangesAsync(cancellationToken);

                if (transaction != null)
                    await transaction.CommitAsync(cancellationToken);

                message.Sender = await _context.Users.AsNoTracking().SingleAsync(
                    user => user.Id == senderId,
                    cancellationToken);
                message.Receiver = await _context.Users.AsNoTracking().SingleAsync(
                    user => user.Id == receiverId,
                    cancellationToken);

                _logger.LogInformation(
                    "Private message {MessageId} (ClientMessageId {ClientMessageId}) persisted with {AttachmentCount} attachments.",
                    message.Id,
                    clientMessageId,
                    message.Attachments.Count);

                return message;
            }
            catch (Exception ex)
            {
                if (transaction != null)
                {
                    try { await transaction.RollbackAsync(cancellationToken); }
                    catch { /* ignore rollback errors if connection aborted */ }
                }

                try
                {
                    // 1. Caso Idempotencia: si otra llamada concurrente ya persistió el mensaje con el mismo ClientMessageId
                    var idempotent = await _context.Messages
                        .Include(m => m.Attachments)
                        .Include(m => m.Sender)
                        .Include(m => m.Receiver)
                        .AsNoTracking()
                        .FirstOrDefaultAsync(
                            m => m.SenderId == senderId && m.ClientMessageId == clientMessageId,
                            cancellationToken);

                    if (idempotent != null)
                    {
                        EnsureMatchingPrivateMessage(idempotent, receiverId, normalizedContent, uploadIds);
                        return idempotent;
                    }

                    // 2. Caso Colisión de Upload: si otra transacción ganó la carrera consumiendo la carga privada
                    if (uploadIds.Count > 0)
                    {
                        bool anyConsumed = await _context.PrivateUploads
                            .AsNoTracking()
                            .AnyAsync(u => uploadIds.Contains(u.Id) && u.IsConsumed, cancellationToken);

                        if (anyConsumed ||
                            ex.ToString().Contains("IX_MessageAttachments_UploadId") ||
                            ex.ToString().Contains("MessageAttachments") ||
                            ex.ToString().Contains("PrivateUploads"))
                        {
                            throw new InvalidOperationException("La carga privada ya ha sido consumida");
                        }
                    }
                }
                catch (ArgumentException)
                {
                    throw;
                }
                catch (InvalidOperationException)
                {
                    throw;
                }
                catch
                {
                    // Si la consulta de verificación falla, se relanza la excepción original
                }

                throw;
            }
            finally
            {
                if (transaction != null)
                    await transaction.DisposeAsync();
            }
        }

        // Reintento de envío -> valida destino, texto y adjuntos del mensaje persistido -> conflicto o reuso
        private static void EnsureMatchingPrivateMessage(
            Message existing, Guid receiverId, string content, IReadOnlyList<Guid> uploadIds)
        {
            if (existing.ReceiverId != receiverId)
                throw new ArgumentException("El clientMessageId ya fue utilizado con otro destinatario.");

            if (!string.Equals(existing.Content, content, StringComparison.Ordinal) ||
                !existing.Attachments.OrderBy(attachment => attachment.OrderIndex)
                    .Select(attachment => attachment.UploadId).SequenceEqual(uploadIds))
            {
                throw new ArgumentException("El identificador de mensaje ya se utilizó para otro envío.");
            }
        }

        // Par de usuarios -> marca solo mensajes entrantes no leídos -> MarkConversationReadPayload
        public async Task<MarkConversationReadPayload> MarkConversationReadAsync(
            Guid currentUserId,
            Guid otherUserId,
            CancellationToken cancellationToken = default)
        {
            await EnsureParticipantPairAsync(currentUserId, otherUserId, cancellationToken);

            int markedCount = await UnreadIncomingMessages(currentUserId)
                .Where(message => message.SenderId == otherUserId)
                .ExecuteUpdateAsync(
                    setters => setters.SetProperty(message => message.IsRead, true),
                    cancellationToken);

            return new MarkConversationReadPayload(otherUserId, markedCount);
        }

        private IQueryable<Message> UnreadIncomingMessages(Guid currentUserId) =>
            _context.Messages.Where(message => message.ReceiverId == currentUserId && !message.IsRead);

        // Remitente y destinatario -> comprueba el permiso vigente -> envío o error
        private async Task EnsureCanSendAsync(Guid senderId, Guid receiverId, CancellationToken cancellationToken)
        {
            if (senderId != receiverId && await UserDirectorySearch.ContactableUsers(_context, senderId)
                .AnyAsync(user => user.Id == receiverId, cancellationToken))
                return;

            await EnsureParticipantPairAsync(senderId, receiverId, cancellationToken);
            string role = await _context.Users.AsNoTracking()
                .Where(user => user.Id == senderId)
                .Select(user => user.Role)
                .SingleAsync(cancellationToken);

            throw new ArgumentException(role == "Empleador"
                ? "Solo podés iniciar chat con postulantes de tus ofertas laborales."
                : "Solo podés iniciar chat con personas de tus carreras activas.");
        }

        // userId -> verifica la cuenta activa sin seguimiento -> acceso a las consultas de mensajería
        private async Task EnsureActiveUserAsync(Guid userId, CancellationToken cancellationToken)
        {
            if (!await _context.Users.AsNoTracking().AnyAsync(user => user.Id == userId && user.IsActive, cancellationToken))
                throw new ArgumentException("El usuario autenticado no existe o está inactivo.");
        }

        // currentUserId y otherUserId -> exige dos usuarios activos distintos -> consulta del hilo
        private void EnsureParticipantPair(Guid currentUserId, Guid otherUserId)
        {
            if (currentUserId == otherUserId)
                throw new ArgumentException("No podés iniciar una conversación con tu propio usuario.");

            EnsureActiveUser(currentUserId);

            bool otherUserIsActive = _context.Users
                .AsNoTracking()
                .Any(user => user.Id == otherUserId && user.IsActive);
            if (!otherUserIsActive)
                throw new ArgumentException("El usuario destinatario no existe o está inactivo.");
        }

        // IDs de usuarios -> exige dos cuentas activas distintas en una consulta -> envío y marcado
        private async Task EnsureParticipantPairAsync(
            Guid currentUserId,
            Guid otherUserId,
            CancellationToken cancellationToken)
        {
            if (currentUserId == otherUserId)
                throw new ArgumentException("No podés iniciar una conversación con tu propio usuario.");

            bool[] activeStates = await _context.Users
                .AsNoTracking()
                .Where(user =>
                    (user.Id == currentUserId || user.Id == otherUserId) &&
                    user.IsActive)
                .Select(user => user.Id == currentUserId)
                .ToArrayAsync(cancellationToken);

            if (!activeStates.Contains(true))
                throw new ArgumentException("El usuario autenticado no existe o está inactivo.");
            if (activeStates.Length < 2)
                throw new ArgumentException("El usuario destinatario no existe o está inactivo.");
        }

        // userId -> exige que el usuario exista y esté activo -> consultas de mensajería
        private void EnsureActiveUser(Guid userId)
        {
            bool userIsActive = _context.Users
                .AsNoTracking()
                .Any(user => user.Id == userId && user.IsActive);
            if (!userIsActive)
                throw new ArgumentException("El usuario autenticado no existe o está inactivo.");
        }
    }
}
