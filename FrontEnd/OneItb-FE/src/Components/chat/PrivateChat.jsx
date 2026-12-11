import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client';
import useAuth from '../../hooks/useAuth';
import { useForm } from '../../hooks/useForm';
import {
  GET_CONVERSATION,
  GET_MESSAGING_CONTACTS,
  GET_ACTIVE_CONVERSATIONS,
  SEARCH_MY_MESSAGES,

  SEND_PRIVATE_MESSAGE,
  GET_MESSAGING_PEER,
} from '../../data/graphql/chat';
import { uploadPrivateAttachment } from '../../utils/uploadFile';
import { PrivateAttachmentView } from './PrivateAttachmentView';
import { PrivateAttachmentDraft, PrivateAttachmentPreviewList } from './PrivateAttachmentDraft';
import {
  appendMessageToConversation,
  createClientMessageId,
  formatTime,
  updateContactCache,
} from './chatCache';
import { useChatSubscription } from './useChatSubscription';
import { groupChatContacts, useChatContactSearch } from './useChatContactSearch';
import { ChatAvatar } from './ChatAvatar';

// Auth + URL peerId -> gestiona página completa de mensajería privada -> vista JSX
export const PrivateChat = () => {
  const { auth } = useAuth();
  const location = useLocation();
  const { form, changed, setForm } = useForm({ content: '' });
  const [selectedContactId, setSelectedContactId] = useState(null);
  const [selectedSearchContact, setSelectedSearchContact] = useState(null);
  const [draftFiles, setDraftFiles] = useState([]);
  const [attachmentError, setAttachmentError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const peerId = params.get('peerId');
    if (peerId) {
      setSelectedContactId(peerId);
    }
  }, [location.search]);
  const mountedRef = useRef(true);
  const messageEndRef = useRef(null);

  const [searchTerm, setSearchTerm] = useState('');
  const {
    searchInput, debouncedInput, contacts: searchContacts,
    loading: searchContactsLoading, error: searchContactsError,
  } = useChatContactSearch(searchTerm, Boolean(auth?.id));

  const {
    data: contactsData,
    loading: contactsLoading,
    error: contactsError,
    fetchMore: fetchMoreContacts,
    refetch: refetchContacts,
  } = useQuery(GET_MESSAGING_CONTACTS, {
    variables: { first: 50 },
    fetchPolicy: 'cache-and-network',
  });

  const {
    data: activeData,
    loading: activeLoading,
    refetch: refetchActive,
  } = useQuery(GET_ACTIVE_CONVERSATIONS, {
    variables: { first: 50 },
    fetchPolicy: 'cache-and-network',
  });

  const { data: searchMessagesData, loading: searchMessagesLoading } = useQuery(SEARCH_MY_MESSAGES, {
    variables: { searchTerm: debouncedInput, first: 20 },
    skip: searchInput.length < 2 || searchInput !== debouncedInput,
    fetchPolicy: 'network-only',
  });

  const {
    data: conversationData,
    loading: conversationLoading,
    error: conversationError,
    fetchMore: fetchMoreMessages,
    refetch: refetchConversation,
  } = useQuery(GET_CONVERSATION, {
    variables: { otherUserId: selectedContactId, first: 50 },
    skip: !selectedContactId,
    fetchPolicy: 'cache-and-network',
  });

  const [sendPrivateMessage, { loading: sending }] = useMutation(SEND_PRIVATE_MESSAGE);
  const { data: peerData } = useQuery(GET_MESSAGING_PEER, {
    variables: { id: selectedContactId },
    skip: !selectedContactId,
  });
  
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
      return {
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        avatarUrl: user.avatarUrl,
        unreadCount: dto.unreadCount,
        lastMessageAt: dto.lastMessageAt,
        lastMessageContent: dto.lastMessage,
      };
    }),
    [activeUsers],
  );

  const searchedMessages = useMemo(
    () => searchMessagesData?.searchMyMessages?.nodes || [],
    [searchMessagesData],
  );

  const peerContact = peerData?.messagingPeer ? {
    userId: peerData.messagingPeer.id,
    firstName: peerData.messagingPeer.firstName,
    lastName: peerData.messagingPeer.lastName,
    role: '',
    avatarUrl: peerData.messagingPeer.avatarUrl,
  } : null;

  const selectedContact = allContacts.find((contact) => contact.userId === selectedContactId)
    || activeContacts.find((contact) => contact.userId === selectedContactId)
    || (selectedSearchContact?.userId === selectedContactId ? selectedSearchContact : null)
    || (peerContact?.userId === selectedContactId ? peerContact : null);

  const messages = useMemo(
    () => [...(conversationData?.conversation?.nodes || [])].reverse(),
    [conversationData],
  );

  const { socketStatus, subscriptionError } = useChatSubscription({
    auth,
    selectedContactId,
    isOpen: true,
    conversationReady: Boolean(selectedContact && conversationData?.conversation),
    activeData,
    refetchContacts,
    refetchActive,
    refetchConversation,
    onFeedback: setFeedback,
  });

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedContactId]);

  // ID contacto -> abre conversación y limpia borrador, búsqueda y alerta -> estado
  const handleSelectContact = (contactId) => {
    setSelectedSearchContact(searchContacts.find((contact) => contact.userId === contactId) || null);
    setSelectedContactId(contactId);
    setFeedback('');
    setForm({ content: '' });
    setSearchTerm('');
  };

  // Form + adjuntos -> sube archivos y ejecuta SEND_PRIVATE_MESSAGE optimista -> caché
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

    const clientMessageId = createClientMessageId();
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

  // Cursor pageInfo -> carga historial previo vía fetchMoreMessages -> hilo Apollo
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

  // Cursor contactos -> pagina directorio de mensajería vía fetchMore -> lista Apollo
  const _loadMoreContacts = () => {
    const pageInfo = contactsData?.messagingContacts?.pageInfo;
    if (!pageInfo?.hasNextPage) return;

    fetchMoreContacts({
      variables: { after: pageInfo.endCursor },
      updateQuery: (previous, { fetchMoreResult }) => ({
        messagingContacts: {
          ...fetchMoreResult.messagingContacts,
          nodes: [
            ...(previous.messagingContacts?.nodes || []),
            ...(fetchMoreResult.messagingContacts?.nodes || []),
          ],
        },
      }),
    });
  };

  const { displayActive, displayNew } = groupChatContacts(activeContacts, searchInput, searchContacts);

  // Contacto + flag nuevo -> renderiza fila con preview y badge no leídos -> botón JSX
  const renderContactItem = (contact, isNew = false) => {
    const active = contact.userId === selectedContactId;
    const preview = !isNew ? contact.lastMessageContent : null;
    const unread = (contact.unreadCount || 0) > 0 && !isNew;
    return (
      <button
        key={contact.userId}
        type="button"
        onClick={() => handleSelectContact(contact.userId)}
        className={`group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-150 ${active ? 'border-blue-200 bg-blue-50 text-slate-950 shadow-[0_10px_30px_rgba(37,99,235,0.10)] dark:border-blue-300/20 dark:bg-blue-500/15 dark:text-white dark:shadow-[0_10px_30px_rgba(37,99,235,0.16)]' : unread ? 'border-blue-200 bg-blue-50/80 text-slate-950 shadow-sm dark:border-blue-300/20 dark:bg-blue-500/10 dark:text-white' : 'border-transparent text-slate-600 hover:-translate-y-0.5 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.05] dark:hover:text-white'}`}
      >
        <ChatAvatar
          person={contact}
          className="h-11 w-11"
        />
        <div className="min-w-0 flex-1">
          <p className={`truncate ${unread ? 'font-black' : 'font-semibold'}`}>
            {contact.firstName} {contact.lastName} {isNew && <span className="ml-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">(Nuevo)</span>}
          </p>
          <p className={`truncate text-xs ${active ? 'text-blue-700 dark:text-blue-100' : 'text-slate-600 dark:text-slate-400'}`}>
            {preview ? `"${preview}"` : contact.role}
          </p>
        </div>
        {unread && (
          <span aria-label={`${contact.unreadCount} sin leer`} className="min-w-6 rounded-full bg-blue-700 px-2 py-1 text-center text-xs font-bold text-white dark:bg-blue-200 dark:text-blue-950">
            {contact.unreadCount}
          </span>
        )}
      </button>
    );
  };

  return (
    <section className="h-[calc(100vh-4rem)] bg-slate-100 p-3 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:p-5">
      <div className="mx-auto flex h-full max-w-7xl overflow-hidden rounded-3xl border border-slate-200 bg-white/90 shadow-[0_24px_80px_rgba(15,23,42,0.16)] backdrop-blur-xl ring-1 ring-slate-900/5 dark:border-white/10 dark:bg-slate-900/90 dark:shadow-[0_24px_80px_rgba(2,6,23,0.45)] dark:ring-blue-400/10">
        <aside className={`${selectedContactId ? 'hidden md:flex' : 'flex'} w-full flex-col border-r border-slate-200 bg-white/70 dark:border-white/10 dark:bg-slate-950/70 md:w-80`}>
          <div className="border-b border-slate-200 bg-slate-50/80 p-5 dark:border-white/10 dark:bg-white/[0.03]">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">Módulo 4</p>
            <h1 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Mensajes</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Conversaciones privadas de la comunidad.</p>
            
            <div className="mt-4 relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"></i>
              <input 
                type="text" 
                placeholder="Buscar usuarios o mensajes..." 
                aria-label="Buscar usuarios o mensajes"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white py-2 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-300/30 dark:focus:bg-slate-900 dark:focus:ring-blue-500/15"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {(contactsLoading || activeLoading) && displayActive.length === 0 && <p className="p-4 text-sm text-slate-500">Cargando...</p>}
            {(contactsError) && (
              <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
                Error al cargar.
                <button type="button" onClick={() => { refetchContacts(); refetchActive(); }} className="ml-2 font-semibold underline">Reintentar</button>
              </div>
            )}
            
            {!contactsLoading && !activeLoading && !searchInput && displayActive.length === 0 && (
              <p className="p-4 text-sm text-slate-500">No tenés conversaciones activas. ¡Buscá un usuario para empezar!</p>
            )}

            <div className="space-y-4">
              {searchContactsLoading && <p role="status" className="px-2 text-sm text-slate-600 dark:text-slate-300">Buscando usuarios...</p>}
              {searchContactsError && <p role="alert" className="px-2 text-sm text-red-700 dark:text-red-300">No se pudo buscar usuarios.</p>}
              {searchInput && !searchContactsLoading && !searchContactsError && !searchContacts.length && (
                <p className="px-2 text-sm text-slate-600 dark:text-slate-300">No se encontraron usuarios.</p>
              )}
              {/* Prioridad 1: Conversaciones Activas */}
              {displayActive.length > 0 && (
                <div>
                  {searchInput && <h3 className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Conversaciones activas</h3>}
                  <div className="space-y-1">
                    {displayActive.map(c => renderContactItem(c))}
                  </div>
                </div>
              )}

              {/* Prioridad 2: Nuevos Usuarios */}
              {searchInput && displayNew.length > 0 && (
                <div>
                  <h3 className="px-2 pb-2 pt-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Nuevos usuarios</h3>
                  <div className="space-y-1">
                    {displayNew.map(c => renderContactItem(c, true))}
                  </div>
                </div>
              )}

              {/* Prioridad 3: Mensajes */}
              {searchInput && searchInput.length >= 2 && (
                <div>
                  <h3 className="px-2 pb-2 pt-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Mensajes</h3>
                  {searchInput !== debouncedInput || searchMessagesLoading ? (
                    <p className="px-2 text-xs text-slate-500">Buscando mensajes...</p>
                  ) : searchedMessages.length > 0 ? (
                    <div className="space-y-2">
                      {searchedMessages.map(msg => {
                        const otherUser = msg.senderId === auth.id ? msg.receiver : msg.sender;
                        return (
                          <button 
                            key={msg.id}
                            onClick={() => handleSelectContact(otherUser.id)}
                            className="w-full rounded-xl bg-white p-3 text-left shadow-sm border border-slate-100 transition hover:border-blue-300"
                          >
                            <p className="text-xs font-bold text-slate-700">{otherUser.firstName} {otherUser.lastName}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-slate-500">"{msg.content}"</p>
                            <p className="mt-1 text-[10px] text-slate-400">{formatTime(msg.sentAt)}</p>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="px-2 text-xs text-slate-500">No se encontraron mensajes.</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </aside>

        <div className={`${selectedContactId ? 'flex' : 'hidden md:flex'} min-w-0 flex-1 flex-col bg-slate-50/70 dark:bg-slate-900/50`}>
          {!selectedContact ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-300/20 bg-blue-500/10 text-2xl text-blue-200 shadow-[0_16px_40px_rgba(37,99,235,0.16)]">
                <i className="fa-regular fa-comment-dots" />
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                {selectedContactId ? 'El usuario no está disponible' : 'Elegí una conversación'}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-slate-400">
                {selectedContactId
                  ? 'No se pudo encontrar al interlocutor solicitado o no se encuentra activo.'
                  : 'Seleccioná un usuario para consultar el historial y enviar mensajes privados.'}
              </p>
              {selectedContactId && (
                <button
                  type="button"
                  onClick={() => setSelectedContactId(null)}
                  className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                >
                  Volver a conversaciones
                </button>
              )}
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03] sm:px-6">
                <button type="button" onClick={() => setSelectedContactId(null)} className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white md:hidden" aria-label="Volver a contactos">
                  <i className="fa-solid fa-arrow-left" />
                </button>
                <Link
                  to={`/profile/${selectedContact.userId}`}
                  aria-label={`Ver perfil de ${selectedContact.firstName} ${selectedContact.lastName}`}
                  className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:focus-visible:ring-blue-300"
                >
                  <ChatAvatar
                    person={selectedContact}
                    className="h-10 w-10 text-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-bold text-slate-950 group-hover:underline dark:text-white">{selectedContact.firstName} {selectedContact.lastName}</h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400">{selectedContact.role}</p>
                  </div>
                </Link>
                <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${socketStatus === 'connected' ? 'border-blue-600/30 bg-blue-50 text-blue-800 dark:border-blue-300/20 dark:bg-blue-500/10 dark:text-blue-200' : 'border-amber-600/30 bg-amber-50 text-amber-800 dark:border-amber-300/20 dark:bg-amber-500/10 dark:text-amber-200'}`}>
                  {socketStatus === 'connected' ? 'Tiempo real activo' : 'Reconectando...'}
                </span>
              </header>

              <div className="flex-1 overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.08),transparent_34%),linear-gradient(180deg,rgba(248,250,252,0.92),rgba(241,245,249,0.98))] px-4 py-5 dark:bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.10),transparent_36%),linear-gradient(180deg,rgba(15,23,42,0.55),rgba(15,23,42,0.92))] sm:px-6">
                {conversationData?.conversation?.pageInfo?.hasNextPage && (
                  <div className="mb-4 text-center">
                    <button type="button" onClick={loadOlderMessages} className="rounded-full border border-blue-300/20 bg-blue-500/10 px-3 py-1 text-sm font-semibold text-blue-200 hover:bg-blue-500/15">Cargar mensajes anteriores</button>
                  </div>
                )}
                {conversationLoading && messages.length === 0 && <p className="text-center text-sm text-slate-500">Cargando conversación...</p>}
                {conversationError && (
                  <div className="mx-auto max-w-lg rounded-2xl border border-red-400/20 bg-red-500/10 p-4 text-center text-sm text-red-200">
                    No se pudo cargar la conversación.
                    <button type="button" onClick={() => refetchConversation()} className="ml-2 font-semibold text-red-100 underline">Reintentar</button>
                  </div>
                )}
                {!conversationLoading && !conversationError && messages.length === 0 && (
                  <p className="mt-10 text-center text-sm text-slate-500">Todavía no hay mensajes. Iniciá la conversación.</p>
                )}

                <div className="space-y-3">
                  {messages.map((message) => {
                    const isOwn = message.senderId === auth.id;
                    const isOptimistic = message.id.startsWith('optimistic-');
                    return (
                      <div key={message.id} className={`flex items-end gap-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                        {!isOwn && (
                          <ChatAvatar
                            person={message.sender || selectedContact}
                            className="h-8 w-8 text-xs"
                          />
                        )}
                        <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-lg sm:max-w-[70%] ${isOwn ? 'rounded-br-md bg-blue-600 text-white shadow-blue-950/20' : 'rounded-bl-md border border-slate-200 bg-white text-slate-800 backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100'} ${isOptimistic ? 'opacity-70' : ''}`}>
                          {message.content && (
                          <p className="whitespace-pre-wrap break-words text-sm">{message.content}</p>
                        )}
                        {message.attachments?.map((attachment) => (
                          <PrivateAttachmentView
                            key={attachment.id}
                            attachment={attachment}
                            token={auth?.token || (typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null)}
                            isOwn={isOwn}
                          />
                        ))}
                          <p className={`mt-1 text-right text-[11px] ${isOwn ? 'text-blue-100' : 'text-slate-500'}`}>
                            {formatTime(message.sentAt)}{isOptimistic ? ' · Enviando' : ''}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messageEndRef} />
                </div>
              </div>

              {(feedback || subscriptionError || attachmentError) && (
                <p className="border-t border-red-400/20 bg-red-500/10 px-5 py-2 text-sm text-red-200" role="alert">
                  {attachmentError || feedback || 'La conexión en tiempo real tuvo un problema. Se intentará reconectar.'}
                </p>
              )}

              <PrivateAttachmentPreviewList
                draftFiles={draftFiles}
                onRemove={(idx) => setDraftFiles((prev) => prev.filter((_, i) => i !== idx))}
              />
              <form onSubmit={handleSubmit} className="flex items-end gap-3 border-t border-slate-200 bg-white/90 p-3 dark:border-white/10 dark:bg-slate-950/80 sm:p-4">
                <PrivateAttachmentDraft
                  draftFiles={draftFiles}
                  setDraftFiles={setDraftFiles}
                  onError={setAttachmentError}
                  disabled={sending}
                />
                <textarea
                  name="content"
                  value={form.content}
                  onChange={changed}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  maxLength={2000}
                  rows={1}
                  placeholder="Escribí un mensaje..."
                  className="min-h-11 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-2 focus:ring-blue-100 dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-300/30 dark:focus:ring-blue-500/15"
                />
                <button
                  type="submit"
                  disabled={(!form.content?.trim() && draftFiles.length === 0) || sending}
                  className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Enviar mensaje"
                >
                  <i className="fa-solid fa-paper-plane" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
