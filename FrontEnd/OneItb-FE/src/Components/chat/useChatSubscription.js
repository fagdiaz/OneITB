import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApolloClient, useMutation, useSubscription } from '@apollo/client';
import { GET_UNREAD_MESSAGES_COUNT, MARK_CONVERSATION_READ, MESSAGE_RECEIVED } from '../../data/graphql/chat';
import { subscribeToGraphQLWsStatus } from '../../data/graphql/GraphqlProvider';
import {
  appendMessageToConversation,
  clearConversationUnread,
  hasCachedMessage,
  updateContactCache,
} from './chatCache';

// Auth + chat activo -> sincroniza estado WS, caché Apollo y lecturas -> estado hook
/**
 * Custom hook to encapsulate WebSocket connection tracking,
 * message subscriptions, cache synchronizations, and conversation read states.
 *
 * @param {Object} options
 * @param {Object} options.auth Current authenticated user object containing at least `id`.
 * @param {string|null} [options.selectedContactId=null] ID of the currently selected chat contact.
 * @param {boolean} [options.isOpen=true] Whether the chat view/widget is actively open.
 * @param {boolean} [options.conversationReady=true] Whether the selected history is available.
 * @param {Object} [options.activeData] Query data containing activeConversations nodes.
 * @param {Function} [options.refetchContacts] Callback to refetch contacts on reconnect.
 * @param {Function} [options.refetchActive] Callback to refetch active conversations.
 * @param {Function} [options.refetchConversation] Callback to refetch messages in active conversation.
 * @param {Function} [options.onFeedback] Callback to receive feedback/error message strings.
 * @returns {{ socketStatus: string, subscriptionError: any, markConversationRead: Function }}
 */
export const useChatSubscription = ({
  auth,
  selectedContactId = null,
  isOpen = true,
  conversationReady = true,
  activeData,
  refetchContacts,
  refetchActive,
  refetchConversation,
  onFeedback,
} = {}) => {
  const client = useApolloClient();
  const currentUserId = auth?.id;
  const [socketStatus, setSocketStatus] = useState('disconnected');
  const [isPageVisible, setIsPageVisible] = useState(() => !document.hidden);
  const canRead = isOpen && conversationReady && isPageVisible;
  const previousSocketStatus = useRef('disconnected');
  const pendingRefetchActiveRef = useRef(null);
  const mountedRef = useRef(true);

  const [markConversationRead] = useMutation(MARK_CONVERSATION_READ);

  // Visibilidad del documento -> observa si el usuario puede ver el chat -> estado de lectura
  useEffect(() => {
    const updateVisibility = () => setIsPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => document.removeEventListener('visibilitychange', updateVisibility);
  }, []);

  // Reconexión o diferencia de caché -> vuelve a consultar el total observado -> badges de chat
  const refetchUnread = useCallback(() => {
    client.refetchQueries({ include: [GET_UNREAD_MESSAGES_COUNT] }).catch(() => {});
  }, [client]);

  // Interlocutor visible -> confirma lectura y aplica solo su diferencia -> caché Apollo
  const markRead = useCallback(async (otherUserId, feedback) => {
    let needsUnreadRefresh = false;
    try {
      await markConversationRead({
        variables: { otherUserId },
        update: (cache, { data }) => {
          const result = data?.markConversationRead;
          if (result?.otherUserId === otherUserId) {
            needsUnreadRefresh = clearConversationUnread(cache, otherUserId, currentUserId, result.markedCount);
          }
        },
      });
      if (mountedRef.current && needsUnreadRefresh) refetchUnread();
    } catch {
      if (!mountedRef.current) return;
      refetchUnread();
      onFeedback?.(feedback);
    }
  }, [currentUserId, markConversationRead, onFeedback, refetchUnread]);

  // 1. WebSocket status subscription
  useEffect(() => {
    mountedRef.current = true;
    const unsubscribe = subscribeToGraphQLWsStatus((status) => {
      if (mountedRef.current) {
        setSocketStatus(status);
      }
    });

    return () => {
      mountedRef.current = false;
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, []);

  // 2. Reconnection refetch handling
  useEffect(() => {
    const wasUnavailable = ['disconnected', 'error', 'connecting'].includes(previousSocketStatus.current);
    if (socketStatus === 'connected' && wasUnavailable) {
      if (currentUserId) refetchUnread();
      if (typeof refetchContacts === 'function') {
        try { refetchContacts()?.catch?.(() => {}); } catch {}
      }
      if (isOpen) {
        if (typeof refetchActive === 'function') {
          try { refetchActive()?.catch?.(() => {}); } catch {}
        }
        if (selectedContactId && typeof refetchConversation === 'function') {
          try { refetchConversation()?.catch?.(() => {}); } catch {}
        }
      }
    }
    previousSocketStatus.current = socketStatus;
  }, [currentUserId, socketStatus, selectedContactId, refetchContacts, refetchActive, refetchConversation, refetchUnread, isOpen]);

  // 3. Mark conversation as read on selection / open
  useEffect(() => {
    if (!selectedContactId || !canRead || !currentUserId) return;

    markRead(selectedContactId, 'No se pudo actualizar el estado de lectura.');
  }, [selectedContactId, currentUserId, canRead, markRead]);

  // 4. GraphQL message subscription
  const messageSubscriptionDoc = useMemo(
    () => ({ ...MESSAGE_RECEIVED }),
    [currentUserId],
  );

  const { error: subscriptionError } = useSubscription(messageSubscriptionDoc, {
    skip: !currentUserId,
    fetchPolicy: 'no-cache',
    // Evento de la sesión -> deduplica y actualiza solo el hilo correspondiente -> caché Apollo
    onData: ({ data }) => {
      const message = data?.data?.messageReceived || data?.messageReceived;
      if (!message || !mountedRef.current || !currentUserId) return;
      if (message.senderId !== currentUserId && message.receiverId !== currentUserId) return;
      if (hasCachedMessage(client.cache, message)) return;

      const otherUserId = message.senderId === currentUserId ? message.receiverId : message.senderId;
      const isSelected = selectedContactId === otherUserId && canRead && !document.hidden;
      const missingUnread = message.receiverId === currentUserId && !message.isRead
        && !client.cache.readQuery({ query: GET_UNREAD_MESSAGES_COUNT });

      client.cache.batch({
        update: (cache) => {
          const isNewMessage = appendMessageToConversation(cache, otherUserId, message);
          updateContactCache(cache, otherUserId, message, currentUserId, isSelected, isNewMessage);
        },
      });
      if (missingUnread) refetchUnread();

      const activeList = activeData?.activeConversations?.nodes || [];
      const isActive = activeList.some((u) => (u.contact?.id || u.userId) === otherUserId);
      if (isOpen && !isActive && typeof refetchActive === 'function' && !pendingRefetchActiveRef.current) {
        pendingRefetchActiveRef.current = Promise.resolve(refetchActive())
          .catch(() => {
            if (mountedRef.current && typeof onFeedback === 'function') {
              onFeedback('No se pudo actualizar la lista de conversaciones.');
            }
          })
          .finally(() => {
            pendingRefetchActiveRef.current = null;
          });
      }

      if (isSelected && message.receiverId === currentUserId && !message.isRead) {
        markRead(otherUserId, 'El mensaje llegó, pero no se pudo marcar como leído.');
      }
    },
  });

  return {
    socketStatus,
    subscriptionError,
    markConversationRead,
  };
};

export default useChatSubscription;
