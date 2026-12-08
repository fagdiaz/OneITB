import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import { useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import {
  GET_CONVERSATION,
  GET_MESSAGING_CONTACTS,
  GET_ACTIVE_CONVERSATIONS,
  SEARCH_MY_MESSAGES,

  SEND_PRIVATE_MESSAGE,
} from '../../data/graphql/chat';

import { ChatSidebar } from './ChatSidebar';
import { ChatWindow } from './ChatWindow';
import {
  appendMessageToConversation,
  updateContactCache,
} from './chatCache';
import { useChatSubscription } from './useChatSubscription';
import { uploadPrivateAttachment } from '../../utils/uploadFile';

// Auth + queries/WS chat -> gestiona widget flotante con estado y envío -> widget JSX
export const MiniChatWidget = () => {
  const { auth } = useAuth();
  const client = useApolloClient();
  const location = useLocation();
  const { form, changed, setForm } = useForm({ content: '' });
  
  const [isOpen, setIsOpen] = useState(false);
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [draftFiles, setDraftFiles] = useState([]);
  const [attachmentError, setAttachmentError] = useState('');
  
  const [feedback, setFeedback] = useState('');
  const mountedRef = useRef(true);
  const messageEndRef = useRef(null);
  const widgetRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState('');
  const searchInput = searchTerm.trim().toLowerCase();

  const {
    data: contactsData,
    loading: contactsLoading,
    refetch: refetchContacts,
  } = useQuery(GET_MESSAGING_CONTACTS, {
    variables: { first: 50 },
    fetchPolicy: 'cache-and-network',
    skip: !auth?.id,
  });

  const {
    data: activeData,
    loading: activeLoading,
    refetch: refetchActive,
  } = useQuery(GET_ACTIVE_CONVERSATIONS, {
    variables: { first: 50 },
    fetchPolicy: 'cache-and-network',
    skip: !isOpen,
  });

  const { data: searchMessagesData, loading: searchMessagesLoading } = useQuery(SEARCH_MY_MESSAGES, {
    variables: { searchTerm: searchInput, first: 20 },
    skip: searchInput.length < 2 || !isOpen,
    fetchPolicy: 'network-only',
  });

  const {
    data: conversationData,
    loading: conversationLoading,
    fetchMore: fetchMoreMessages,
    refetch: refetchConversation,
  } = useQuery(GET_CONVERSATION, {
    variables: { otherUserId: selectedContactId, first: 50 },
    skip: !selectedContactId || !isOpen,
    fetchPolicy: 'cache-and-network',
  });

  const [sendPrivateMessage, { loading: sending }] = useMutation(SEND_PRIVATE_MESSAGE);
  
  const allContacts = useMemo(
    () => contactsData?.messagingContacts?.nodes || [],
    [contactsData],
  );
  const activeUsers = useMemo(
    () => activeData?.activeConversations?.nodes || [],
    [activeData],
  );
  
  const activeContacts = useMemo(() => activeUsers.map(dto => {
      const user = dto.contact;
      const contactInfo = allContacts.find(c => c.userId === user.id);
      return {
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatarUrl: contactInfo?.avatarUrl || user.avatarUrl,
        unreadCount: contactInfo?.unreadCount || 0,
        lastMessageAt: contactInfo?.lastMessageAt || null,
        lastMessageContent: dto.lastMessage || contactInfo?.lastMessageContent || null,
      };
    }),
    [activeUsers, allContacts],
  );

  const searchedMessages = useMemo(
    () => searchMessagesData?.searchMyMessages?.nodes || [],
    [searchMessagesData],
  );

  const selectedContact = useMemo(
    () => allContacts.find((contact) => contact.userId === selectedContactId)
      || activeContacts.find((contact) => contact.userId === selectedContactId),
    [allContacts, activeContacts, selectedContactId],
  );

  const messages = useMemo(
    () => [...(conversationData?.conversation?.nodes || [])].reverse(),
    [conversationData],
  );

  const totalUnreadCount = useMemo(() => {
    return allContacts.reduce((acc, contact) => acc + (contact.unreadCount || 0), 0);
  }, [allContacts]);

  // Acción cierre -> oculta widget y limpia contacto, búsqueda y feedback -> estado local
  const closeWidget = useCallback(() => {
    setIsOpen(false);
    setSelectedContactId(null);
    setSearchTerm('');
    setFeedback('');
  }, []);

  useEffect(() => {
    closeWidget();
  }, [closeWidget, location.pathname]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideMouseDown = (event) => {
      if (widgetRef.current && !widgetRef.current.contains(event.target)) {
        closeWidget();
      }
    };

    document.addEventListener('mousedown', handleOutsideMouseDown);
    return () => document.removeEventListener('mousedown', handleOutsideMouseDown);
  }, [closeWidget, isOpen]);

  const { socketStatus, subscriptionError } = useChatSubscription({
    auth,
    selectedContactId,
    isOpen,
    activeData,
    refetchContacts,
    refetchActive,
    refetchConversation,
    onFeedback: setFeedback,
  });

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // ID contacto -> selecciona chat activo y resetea formulario y filtro -> estado local
  const handleSelectContact = (contactId) => {
    setSelectedContactId(contactId);
    setFeedback('');
    setForm({ content: '' });
    setSearchTerm('');
  };

  // Navegación móvil -> deselecciona contacto y limpia búsqueda -> lista contactos
  const handleBackToContacts = () => {
    setSelectedContactId(null);
    setSearchTerm('');
  };

  // Botón flotante -> alterna apertura del widget o ejecuta closeWidget -> estado UI
  const toggleWidget = () => {
    if (isOpen) {
      closeWidget();
      return;
    }

    setIsOpen(true);
  };

  // Form + adjuntos -> sube archivos, envía SEND_PRIVATE_MESSAGE optimista -> caché Apollo
  const handleSubmit = async (event) => {
    event.preventDefault();
    const content = form.content?.trim() || '';
    if (!selectedContactId || (!content && draftFiles.length === 0) || sending) return;

    const token = auth?.token || (typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null);
    const filesToUpload = [...draftFiles];
    setDraftFiles([]);
    setForm({ content: '' });
    setFeedback('');
    setAttachmentError('');

    const clientMessageId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : '00000000-0000-4000-8000-000000000001';
    const optimisticId = `optimistic-${clientMessageId}`;
    const optimisticMessage = {
      __typename: 'Message',
      id: optimisticId,
      senderId: auth.id,
      receiverId: selectedContactId,
      content,
      sentAt: new Date().toISOString(),
      isRead: false,
      attachments: filesToUpload.map((f, i) => ({
        __typename: 'PrivateMessageAttachment',
        id: `optimistic-att-${i}`,
        name: f.name,
        contentType: f.type,
        size: f.size,
      })),
      sender: {
        __typename: 'User',
        id: auth.id,
        firstName: auth.username || 'Yo',
        lastName: '',
        avatarUrl: auth.avatarUrl || null,
      },
      receiver: selectedContact ? {
        __typename: 'User',
        id: selectedContact.userId,
        firstName: selectedContact.firstName,
        lastName: selectedContact.lastName,
        avatarUrl: selectedContact.avatarUrl || null,
      } : null,
    };

    try {
      const uploadIds = [];
      for (const file of filesToUpload) {
        const res = await uploadPrivateAttachment(file, token);
        uploadIds.push(res.uploadId);
      }

      await sendPrivateMessage({
        variables: {
          input: {
            receiverId: selectedContactId,
            clientMessageId,
            content: content || null,
            uploadIds,
          },
        },
        optimisticResponse: {
          __typename: 'Mutation',
          sendPrivateMessage: optimisticMessage,
        },
        update: (cache, { data }) => {
          const message = data?.sendPrivateMessage;
          if (!message) return;
          appendMessageToConversation(
            cache,
            selectedContactId,
            message,
            message.id === optimisticId ? undefined : optimisticId,
          );
          updateContactCache(cache, selectedContactId, message, auth.id, true);
        },
      });

      const isActive = activeData?.activeConversations?.nodes?.some(u => u.contact.id === selectedContactId);
      if (!isActive && mountedRef.current) {
        await refetchActive();
      }
    } catch (error) {
      if (mountedRef.current) {
        setDraftFiles(filesToUpload);
        setForm({ content });
        setFeedback(error.message || 'No se pudo enviar el mensaje.');
      }
    }
  };

  // Cursor pageInfo -> pagina mensajes antiguos vía fetchMoreMessages -> hilo Apollo
  const loadOlderMessages = () => {
    const pageInfo = conversationData?.conversation?.pageInfo;
    if (!pageInfo?.hasNextPage) return;

    fetchMoreMessages({
      variables: { after: pageInfo.endCursor },
      updateQuery: (previous, { fetchMoreResult }) => ({
        conversation: {
          ...fetchMoreResult.conversation,
          nodes: [
            ...(previous.conversation?.nodes || []),
            ...(fetchMoreResult.conversation?.nodes || []),
          ],
        },
      }),
    });
  };

  const { displayActive, displayNew } = useMemo(() => {
    if (!searchInput) {
      return {
        displayActive: [...activeContacts].sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0)),
        displayNew: [],
      };
    }

    return {
      displayActive: activeContacts.filter(c =>
        `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchInput) ||
        c.role?.toLowerCase().includes(searchInput)
      ).sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0)),
      displayNew: allContacts.filter(c =>
        !activeContacts.some(ac => ac.userId === c.userId) &&
        (`${c.firstName} ${c.lastName}`.toLowerCase().includes(searchInput) ||
        c.role?.toLowerCase().includes(searchInput))
      ),
    };
  }, [activeContacts, allContacts, searchInput]);

  return (
    <div ref={widgetRef} className="fixed bottom-5 right-5 lg:right-80 z-50 flex flex-col items-end">
      {/* Widget Window */}
      {isOpen && (
        <div className="mb-3 flex h-[420px] w-[88vw] origin-bottom-right flex-row overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-[0_20px_60px_rgba(15,23,42,0.16)] backdrop-blur-xl ring-1 ring-slate-900/5 transition-all dark:border-white/10 dark:bg-slate-950/95 dark:shadow-[0_24px_70px_rgba(2,6,23,0.50)] dark:ring-blue-400/10 md:w-[560px]">
          
          <ChatSidebar 
            socketStatus={socketStatus}
            toggleWidget={toggleWidget}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            contactsLoading={contactsLoading}
            activeLoading={activeLoading}
            displayActive={displayActive}
            displayNew={displayNew}
            searchMessagesLoading={searchMessagesLoading}
            searchedMessages={searchedMessages}
            handleSelectContact={handleSelectContact}
            selectedContactId={selectedContactId}
            auth={auth}
            client={client}
          />

          <ChatWindow 
            selectedContact={selectedContact}
            selectedContactId={selectedContactId}
            toggleWidget={toggleWidget}
            handleBackToContacts={handleBackToContacts}
            conversationData={conversationData}
            conversationLoading={conversationLoading}
            messages={messages}
            loadOlderMessages={loadOlderMessages}
            messageEndRef={messageEndRef}
            feedback={feedback}
            subscriptionError={subscriptionError}
            handleSubmit={handleSubmit}
            form={form}
            changed={changed}
            sending={sending}
            auth={auth}
            draftFiles={draftFiles}
            setDraftFiles={setDraftFiles}
            attachmentError={attachmentError}
            setAttachmentError={setAttachmentError}
          />
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={toggleWidget}
        className="group relative flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-300/20 bg-blue-600 text-white shadow-[0_18px_45px_rgba(37,99,235,0.35)] transition hover:-translate-y-0.5 hover:bg-blue-500 hover:shadow-[0_22px_55px_rgba(37,99,235,0.45)] active:scale-95"
        aria-label={isOpen ? 'Cerrar chat' : totalUnreadCount > 0 ? `Abrir chat, ${totalUnreadCount} mensajes sin leer` : 'Abrir chat'}
      >
        <i className={`fa-solid fa-comment-dots text-xl transition duration-300 ${isOpen ? 'scale-0 opacity-0 absolute' : 'scale-100 opacity-100'}`}></i>
        <i className={`fa-solid fa-xmark text-xl transition duration-300 ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 absolute'}`}></i>
        
        {totalUnreadCount > 0 && !isOpen && (
          <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold">
            {totalUnreadCount > 9 ? '+9' : totalUnreadCount}
          </span>
        )}
      </button>
    </div>
  );
};
