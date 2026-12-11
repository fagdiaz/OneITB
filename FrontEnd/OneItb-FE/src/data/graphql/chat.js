import { gql } from '@apollo/client';

// PrivateChat y MiniChatWidget -> consultan MessagingContacts -> contactos y conteos sin leer
export const GET_MESSAGING_CONTACTS = gql`
  query MessagingContacts($first: Int, $after: String) {
    messagingContacts(first: $first, after: $after) {
      nodes {
        userId
        firstName
        lastName
        role
        avatarUrl
        lastMessageAt
        lastMessageContent
        unreadCount
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

// Búsqueda de chat -> consulta el directorio de usuarios activos -> contactos coincidentes
export const SEARCH_CHAT_CONTACTS = gql`
  query SearchChatContacts($searchTerm: String, $first: Int!) {
    searchChatContacts(searchTerm: $searchTerm, first: $first) {
      userId
      firstName
      lastName
      role
      avatarUrl
      lastMessageAt
      lastMessageContent
      unreadCount
    }
  }
`;

// Nav y MiniChatWidget -> consultan mensajes entrantes sin leer -> total del usuario
export const GET_UNREAD_MESSAGES_COUNT = gql`
  query UnreadMessagesCount {
    unreadMessagesCount
  }
`;

// PrivateChat y MiniChatWidget -> consultan Conversation -> historial paginado del contacto
export const GET_CONVERSATION = gql`
  query Conversation($otherUserId: UUID!, $first: Int, $after: String) {
    conversation(otherUserId: $otherUserId, first: $first, after: $after) {
      nodes {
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
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

// chat.js (sin consumidor en src) -> define SendMessage -> mensaje de texto enviado
export const SEND_MESSAGE = gql`
  mutation SendMessage($receiverId: UUID!, $content: String!) {
    sendMessage(receiverId: $receiverId, content: $content) {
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
  }
`;

// PrivateChat y MiniChatWidget -> ejecutan SendPrivateMessage -> mensaje y contactos en caché
export const SEND_PRIVATE_MESSAGE = gql`
  mutation SendPrivateMessage($input: PrivateMessageInput!) {
    sendPrivateMessage(input: $input) {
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
  }
`;

// useChatSubscription -> ejecuta MarkConversationRead -> mensajes leídos y contador en caché
export const MARK_CONVERSATION_READ = gql`
  mutation MarkConversationRead($otherUserId: UUID!) {
    markConversationRead(otherUserId: $otherUserId) {
      otherUserId
      markedCount
    }
  }
`;

// useChatSubscription -> se suscribe a MessageReceived -> conversación y contactos en caché
export const MESSAGE_RECEIVED = gql`
  subscription MessageReceived {
    messageReceived {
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
  }
`;

// PrivateChat y MiniChatWidget -> consultan ActiveConversations -> contactos y último mensaje
export const GET_ACTIVE_CONVERSATIONS = gql`
  query ActiveConversations($first: Int, $after: String) {
    activeConversations(first: $first, after: $after) {
      nodes {
        contact {
          id
          firstName
          lastName
          role
          avatarUrl
        }
        lastMessage
        lastMessageAt
        unreadCount
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

// PrivateChat y MiniChatWidget -> consultan SearchMyMessages -> coincidencias paginadas
export const SEARCH_MY_MESSAGES = gql`
  query SearchMyMessages($searchTerm: String!, $first: Int, $after: String) {
    searchMyMessages(searchTerm: $searchTerm, first: $first, after: $after) {
      nodes {
        id
        senderId
        receiverId
        content
        sentAt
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
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;

// PrivateChat -> consulta MessagingPeer -> perfil básico del contacto
export const GET_MESSAGING_PEER = gql`
  query MessagingPeer($id: UUID!) {
    messagingPeer(id: $id) {
      id
      firstName
      lastName
      avatarUrl
    }
  }
`;
