import { gql } from '@apollo/client';

// Entorno del navegador -> genera un UUID aun sin randomUUID -> clave idempotente por envío
export const createClientMessageId = () => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
};

export const MESSAGE_FRAGMENT = gql`
  fragment CachedMessage on Message {
    id
    senderId
    receiverId
    content
    sentAt
    isRead
    attachments {
      id
      name
      contentType
      size
    }
    sender {
      id
      firstName
      lastName
      avatarUrl
    }
    receiver {
      id
      firstName
      lastName
      avatarUrl
    }
  }
`;

// ISO/Date -> formatea hora local es-AR (HH:mm) -> string de reloj para burbujas
export const formatTime = (value) => new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
}).format(new Date(value));

// Apollo cache + mensaje -> inserta nodo único y limpia optimista -> bool si es nuevo
export const appendMessageToConversation = (cache, otherUserId, message, optimisticId) => {
  let isNewMessage = true;
  const messageReference = cache.writeFragment({
    fragment: MESSAGE_FRAGMENT,
    data: {
      __typename: 'Message',
      attachments: [],
      ...message,
    },
  });

  cache.modify({
    id: 'ROOT_QUERY',
    fields: {
      conversation(existingConnection, { readField, storeFieldName }) {
        if (!existingConnection || !storeFieldName.includes(JSON.stringify(otherUserId))) {
          return existingConnection;
        }

        const withoutOptimistic = (existingConnection.nodes || []).filter(
          (reference) => !optimisticId || readField('id', reference) !== optimisticId,
        );
        const alreadyPresent = withoutOptimistic.some(
          (reference) => readField('id', reference) === message.id,
        );

        if (alreadyPresent) {
          isNewMessage = false;
          return {
            ...existingConnection,
            nodes: withoutOptimistic,
          };
        }

        return {
          ...existingConnection,
          nodes: [messageReference, ...withoutOptimistic].sort((left, right) =>
            Date.parse(readField('sentAt', right)) - Date.parse(readField('sentAt', left))),
        };
      },
    },
  });

  return isNewMessage;
};

const MESSAGE_STATE_FRAGMENT = gql`
  fragment CachedMessageState on Message {
    id
    isRead
  }
`;

// Evento WS -> comprueba si Apollo ya conoce el ID -> descarta reenvíos de mensajes
export const hasCachedMessage = (cache, message) => Boolean(cache.readFragment({
  id: cache.identify({ __typename: 'Message', id: message.id }),
  fragment: MESSAGE_STATE_FRAGMENT,
}));

// Contacto y evento -> determina si suma al badge -> mensaje nuevo, entrante y sin leer
export const addsUnreadMessage = (message, currentUserId, isSelected, isNewMessage) => (
  message.receiverId === currentUserId && message.senderId !== currentUserId
  && !message.isRead && !isSelected && isNewMessage
);

// Apollo cache + mensaje -> actualiza lastMessageAt y unreadCount del contacto -> caché
export const updateContactCache = (
  cache,
  otherUserId,
  message,
  currentUserId,
  isSelected,
  isNewMessage = true,
) => {
  const increment = addsUnreadMessage(message, currentUserId, isSelected, isNewMessage);

  // Contactos de cualquier consulta -> actualiza solo el interlocutor del evento -> filas
  const updateContacts = (contacts, readField, active = false) => contacts.map((contact) => {
    const contactId = active ? readField('id', readField('contact', contact)) : readField('userId', contact);
    if (contactId !== otherUserId) return contact;

    const currentLastAt = readField('lastMessageAt', contact);
    const isNewer = !currentLastAt
      || new Date(message.sentAt).getTime() >= new Date(currentLastAt).getTime();
    const previewField = active ? 'lastMessage' : 'lastMessageContent';
    return {
      ...contact,
      lastMessageAt: isNewer ? message.sentAt : currentLastAt,
      [previewField]: isNewer ? message.content || 'Adjunto' : readField(previewField, contact),
      unreadCount: (readField('unreadCount', contact) || 0) + Number(increment),
    };
  });

  cache.modify({
    id: 'ROOT_QUERY',
    fields: {
      messagingContacts(existingConnection, { readField }) {
        if (!existingConnection) return existingConnection;

        return {
          ...existingConnection,
          nodes: updateContacts(existingConnection.nodes || [], readField),
        };
      },
      searchChatContacts(contacts, { readField }) {
        return updateContacts(contacts, readField);
      },
      activeConversations(existingConnection, { readField }) {
        return { ...existingConnection, nodes: updateContacts(existingConnection.nodes || [], readField, true) };
      },
      unreadMessagesCount(total) {
        return total + Number(increment);
      },
    },
  });
};

// Lectura confirmada -> resta solo lo contado para el interlocutor -> caché y señal de reconciliación
export const clearConversationUnread = (cache, otherUserId, currentUserId, markedCount) => {
  if (!markedCount) return false;

  let countedReads = 0;
  // Filas cacheadas -> resta como máximo los mensajes confirmados de este contacto -> filas
  const clearContacts = (contacts, readField, active = false) => contacts.map((contact) => {
    const contactId = active ? readField('id', readField('contact', contact)) : readField('userId', contact);
    if (contactId !== otherUserId) return contact;

    const unreadCount = readField('unreadCount', contact) || 0;
    const cleared = Math.min(unreadCount, markedCount);
    countedReads = Math.max(countedReads, cleared);
    return cleared ? { ...contact, unreadCount: unreadCount - cleared } : contact;
  });

  cache.modify({
    id: 'ROOT_QUERY',
    fields: {
      messagingContacts(existingConnection, { readField }) {
        if (!existingConnection) return existingConnection;
        return {
          ...existingConnection,
          nodes: clearContacts(existingConnection.nodes || [], readField),
        };
      },
      searchChatContacts(contacts, { readField }) {
        return clearContacts(contacts, readField);
      },
      activeConversations(existingConnection, { readField }) {
        return { ...existingConnection, nodes: clearContacts(existingConnection.nodes || [], readField, true) };
      },
      conversation(existingConnection, { readField, storeFieldName }) {
        if (!existingConnection || !storeFieldName.includes(JSON.stringify(otherUserId))) {
          return existingConnection;
        }

        const nodes = existingConnection.nodes || [];
        const readNodes = new Set([...nodes].reverse().filter((message) => (
          readField('senderId', message) === otherUserId
          && readField('receiverId', message) === currentUserId
          && !readField('isRead', message)
        )).slice(0, markedCount));
        return {
          ...existingConnection,
          nodes: nodes.map((message) => {
            if (!readNodes.has(message)) return message;
            if (!message.__ref) return { ...message, isRead: true };
            cache.modify({ id: message.__ref, fields: { isRead: () => true } });
            return message;
          }),
        };
      },
    },
  });

  cache.modify({
    id: 'ROOT_QUERY',
    fields: { unreadMessagesCount: (total) => Math.max(0, total - countedReads) },
  });

  // Un mensaje activo puede estar leído en el servidor sin haber sumado al badge local.
  return countedReads !== markedCount;
};
