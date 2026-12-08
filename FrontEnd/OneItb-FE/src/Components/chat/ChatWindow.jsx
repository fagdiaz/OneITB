import React from 'react';
import { apiBaseUrl } from '../../utils/uploadFile';
import { PrivateAttachmentView } from './PrivateAttachmentView';
import { PrivateAttachmentDraft, PrivateAttachmentPreviewList } from './PrivateAttachmentDraft';

// ISO/Date -> formatea hora local es-AR (HH:mm) -> string de reloj del mensaje
const formatTime = (value) => new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
}).format(new Date(value));

// URL avatar -> antepone apiBaseUrl si es relativa o devuelve literal -> src imagen
const resolveAssetUrl = (value) => {
  if (!value) return null;
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
  if (value.startsWith('/')) return `${apiBaseUrl}${value}`;
  return value;
};

// Nombre y apellido -> genera iniciales en mayúscula o 'U' -> fallback de avatar
const getInitials = (firstName = '', lastName = '') =>
  `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';

// Datos persona -> muestra avatar remoto o círculo con iniciales -> elemento JSX
const AvatarBadge = ({ person, className = 'h-8 w-8', fallbackClassName = '' }) => {
  const avatarUrl = resolveAssetUrl(person?.avatarUrl);
  const label = `${person?.firstName || ''} ${person?.lastName || ''}`.trim() || 'Usuario';

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`Avatar de ${label}`}
        className={`${className} shrink-0 rounded-full object-cover ring-1 ring-white/15`}
      />
    );
  }

  return (
    <span className={`${className} flex shrink-0 items-center justify-center rounded-full font-bold ring-1 ${fallbackClassName || 'bg-blue-500/15 text-blue-100 ring-blue-300/20'}`}>
      {getInitials(person?.firstName, person?.lastName)}
    </span>
  );
};

// Conversación activa -> renderiza hilo, adjuntos privados y formulario -> ventana JSX
export const ChatWindow = ({
  selectedContact,
  selectedContactId,
  toggleWidget,
  handleBackToContacts,
  conversationData,
  conversationLoading,
  messages,
  loadOlderMessages,
  messageEndRef,
  feedback,
  subscriptionError,
  handleSubmit,
  form,
  changed,
  sending,
  auth,
  draftFiles = [],
  setDraftFiles,
  attachmentError = '',
  setAttachmentError,
}) => {
  const token = auth?.token || (typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null);

  return (
    <div className={`${selectedContactId ? 'flex' : 'hidden sm:flex'} relative flex-1 flex-col bg-slate-50/70 dark:bg-slate-900/50`}>
      {!selectedContact ? (
        <div className="flex h-full flex-col items-center justify-center p-4 text-center">
          <button onClick={toggleWidget} className="absolute right-3 top-3 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white">
            <i className="fa-solid fa-xmark"></i>
          </button>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-300/20 bg-blue-500/10 text-blue-200">
            <i className="fa-regular fa-comments text-xl"></i>
          </div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Tus Mensajes</p>
          <p className="text-xs text-slate-400 mt-1">Selecciona una conversación para empezar a chatear.</p>
        </div>
      ) : (
        <>
          <header className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white/80 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <button type="button" onClick={handleBackToContacts} className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white sm:hidden">
              <i className="fa-solid fa-arrow-left text-sm" />
            </button>
            <AvatarBadge person={selectedContact} className="h-8 w-8" />
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-bold leading-tight text-slate-950 dark:text-white">{selectedContact.firstName} {selectedContact.lastName}</h3>
              <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">{selectedContact.role}</p>
            </div>
            <button onClick={toggleWidget} className="hidden rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white sm:block">
              <i className="fa-solid fa-xmark text-sm"></i>
            </button>
          </header>

          <div className="flex flex-1 flex-col overflow-y-auto bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.08),transparent_34%),linear-gradient(180deg,rgba(248,250,252,0.92),rgba(241,245,249,0.98))] p-2.5 dark:bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.10),transparent_36%),linear-gradient(180deg,rgba(15,23,42,0.55),rgba(15,23,42,0.92))]">
            {conversationData?.conversation?.pageInfo?.hasNextPage && (
              <div className="mb-3 text-center shrink-0">
                <button type="button" onClick={loadOlderMessages} className="rounded-full border border-blue-300/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-blue-200 hover:bg-blue-500/15">
                  Cargar anteriores
                </button>
              </div>
            )}
            {conversationLoading && messages.length === 0 && <p className="text-center text-xs text-slate-500 mt-auto mb-auto">Cargando...</p>}
            
            <div className="space-y-2 mt-auto">
              {messages.map((message) => {
                const isOwn = message.senderId === auth.id;
                const isOptimistic = message.id.startsWith('optimistic-');
                return (
                  <div key={message.id} className={`flex items-end gap-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    {!isOwn && (
                      <AvatarBadge
                        person={message.sender || selectedContact}
                        className="h-7 w-7"
                        fallbackClassName="bg-slate-200 text-slate-700 ring-slate-300 dark:bg-white/10 dark:text-slate-200 dark:ring-white/10"
                      />
                    )}
                    <div className={`max-w-[85%] rounded-2xl px-3 py-2 shadow-lg ${isOwn ? 'rounded-br-sm bg-blue-600 text-white shadow-blue-950/20' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800 backdrop-blur dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100'} ${isOptimistic ? 'opacity-70' : ''}`}>
                      {message.content && (
                        <p className="whitespace-pre-wrap break-words text-[13px] leading-snug">{message.content}</p>
                      )}
                      {message.attachments?.map((attachment) => (
                        <PrivateAttachmentView
                          key={attachment.id}
                          attachment={attachment}
                          token={token}
                          isOwn={isOwn}
                        />
                      ))}
                      <p className={`mt-0.5 text-right text-[9px] ${isOwn ? 'text-blue-200' : 'text-slate-500'}`}>
                        {formatTime(message.sentAt)}{isOptimistic ? ' ·' : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messageEndRef} />
            </div>
          </div>

          {(feedback || subscriptionError || attachmentError) && (
            <div className="shrink-0 border-t border-red-400/20 bg-red-500/10 p-2 text-center text-[10px] text-red-200" role="alert">
              {attachmentError || feedback || 'Error de conexión'}
            </div>
          )}

          {setDraftFiles && (
            <PrivateAttachmentPreviewList
              draftFiles={draftFiles}
              onRemove={(idx) => setDraftFiles((prev) => prev.filter((_, i) => i !== idx))}
            />
          )}

          <form onSubmit={handleSubmit} className="flex shrink-0 items-end gap-2 border-t border-slate-200 bg-white/90 p-2 dark:border-white/10 dark:bg-slate-950/80">
            {setDraftFiles && (
              <PrivateAttachmentDraft
                draftFiles={draftFiles}
                setDraftFiles={setDraftFiles}
                onError={setAttachmentError}
                disabled={sending}
              />
            )}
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
              className="max-h-24 min-h-9 flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:ring-1 focus:ring-blue-100 dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-300/30 dark:focus:ring-blue-500/20"
            />
            <button
              type="submit"
              disabled={(!form.content?.trim() && draftFiles.length === 0) || sending}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-950/20 transition hover:-translate-y-0.5 hover:bg-blue-500 disabled:opacity-50"
              aria-label="Enviar mensaje"
            >
              <i className="fa-solid fa-paper-plane text-xs" />
            </button>
          </form>
        </>
      )}
    </div>
  );
};
