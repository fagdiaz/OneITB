import { gql } from '@apollo/client';

// NotificationBell -> consulta GetMyNotifications -> lista de notificaciones recientes
export const GET_MY_NOTIFICATIONS = gql`
  query GetMyNotifications($first: Int!) {
    myNotifications(first: $first) {
      id
      type
      message
      actionUrl
      isRead
      createdAt
      updatedAt
      aggregateCount
      relatedInquiryId
    }
  }
`;

// NotificationBell -> consulta GetUnreadNotificationCount -> contador de notificaciones sin leer
export const GET_UNREAD_NOTIFICATION_COUNT = gql`
  query GetUnreadNotificationCount {
    unreadNotificationCount
  }
`;

// NotificationPreferencesModal -> consulta GetMyNotificationPreferences -> preferencias por tipo
export const GET_MY_NOTIFICATION_PREFERENCES = gql`
  query GetMyNotificationPreferences {
    myNotificationPreferences {
      id
      type
      isEnabled
      updatedAt
    }
  }
`;

// NotificationBell -> ejecuta MarkNotificationRead -> estado isRead y contador en caché
export const MARK_NOTIFICATION_READ = gql`
  mutation MarkNotificationRead($notificationId: UUID!) {
    markNotificationRead(notificationId: $notificationId) {
      id
      isRead
    }
  }
`;

// NotificationBell -> ejecuta MarkAllNotificationsRead -> contador en caché a cero
export const MARK_ALL_NOTIFICATIONS_READ = gql`
  mutation MarkAllNotificationsRead {
    markAllNotificationsRead
  }
`;

// NotificationPreferencesModal -> ejecuta UpdateNotificationPreference -> actualiza isEnabled en caché
export const UPDATE_NOTIFICATION_PREFERENCE = gql`
  mutation UpdateNotificationPreference($type: NotificationType!, $isEnabled: Boolean!) {
    updateNotificationPreference(type: $type, isEnabled: $isEnabled) {
      id
      type
      isEnabled
      updatedAt
    }
  }
`;

// NotificationBell y NotificationProvider -> escuchan NotificationReceived -> recarga y avisos
export const NOTIFICATION_RECEIVED = gql`
  subscription NotificationReceived {
    notificationReceived {
      id
      type
      message
      actionUrl
      isRead
      createdAt
      updatedAt
      aggregateCount
      relatedInquiryId
    }
  }
`;
