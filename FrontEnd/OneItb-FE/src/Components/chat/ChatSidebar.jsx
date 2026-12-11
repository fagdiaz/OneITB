import React from 'react';
import { ChatAvatar } from './ChatAvatar';

// Contactos + búsqueda -> renderiza panel lateral de chats y resultados -> panel JSX
export const ChatSidebar = ({
  socketStatus,
  toggleWidget,
  searchTerm,
  setSearchTerm,
  searchInput,
  searchContactsLoading,
  searchContactsError,
  contactsLoading,
  activeLoading,
  displayActive,
  displayNew,
  searchMessagesLoading,
  searchedMessages,
  handleSelectContact,
  selectedContactId,
  auth,
}) => {

  // Contacto + flag nuevo -> construye fila seleccionable con badge no leídos -> botón JSX
  const renderContactItem = (contact, isNew = false) => {
    const active = contact.userId === selectedContactId;
    const preview = !isNew ? contact.lastMessageContent : null;
    const unread = (contact.unreadCount || 0) > 0 && !isNew;
    return (
      <button
        key={contact.userId}
        type="button"
        onClick={() => handleSelectContact(contact.userId)}
        className={`group flex w-full items-center gap-2 rounded-xl border p-2 text-left transition-all duration-150 ${active ? 'border-blue-200 bg-blue-50 text-slate-950 shadow-[0_10px_30px_rgba(37,99,235,0.10)] dark:border-blue-300/20 dark:bg-blue-500/15 dark:text-white dark:shadow-[0_10px_30px_rgba(37,99,235,0.16)]' : unread ? 'border-blue-200 bg-blue-50/80 text-slate-950 shadow-sm dark:border-blue-300/20 dark:bg-blue-500/10 dark:text-white' : 'border-transparent text-slate-600 hover:-translate-y-0.5 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:border-white/10 dark:hover:bg-white/[0.05] dark:hover:text-white'}`}
      >
        <ChatAvatar person={contact} className="h-9 w-9 text-sm" />
        <div className="min-w-0 flex-1">
          <p className={`truncate ${unread ? 'font-black' : 'font-semibold'}`}>
            {contact.firstName} {contact.lastName} {isNew && <span className="ml-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">(Nuevo)</span>}
          </p>
          <p className={`truncate text-xs ${active ? 'text-blue-700 dark:text-blue-100' : 'text-slate-600 dark:text-slate-400'}`}>
            {preview ? `"${preview}"` : contact.role}
          </p>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 sm:text-xs">
            {socketStatus === 'connected' ? 'Tiempo real activo' : 'Reconectando...'}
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
    <div className={`${selectedContactId ? 'hidden sm:flex' : 'flex'} w-full flex-col border-r border-slate-200 bg-white/80 dark:border-white/10 dark:bg-slate-950/80 sm:w-64`}>
      <header className="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 p-2.5 text-slate-950 dark:border-white/10 dark:bg-white/[0.03] dark:text-white sm:p-3">
        <div>
          <h3 className="font-bold text-sm sm:text-base">Mensajes</h3>
        </div>
        <button type="button" onClick={toggleWidget} aria-label="Cerrar ventana de chat" className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white sm:hidden">
          <i className="fa-solid fa-xmark"></i>
        </button>
      </header>
      
      <div className="border-b border-slate-200 p-2 dark:border-white/10">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
          <input 
            type="text" 
            placeholder="Buscar usuarios..." 
            aria-label="Buscar usuarios"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-600 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-600 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-blue-300/30 dark:focus:bg-slate-900 dark:focus:ring-blue-300"
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2">
        {(contactsLoading || activeLoading) && displayActive.length === 0 && <p className="p-3 text-center text-xs text-slate-600 dark:text-slate-400">Cargando...</p>}
        
        {!contactsLoading && !activeLoading && !searchInput && displayActive.length === 0 && (
          <p className="p-4 text-center text-xs text-slate-600 dark:text-slate-400">No hay conversaciones activas.</p>
        )}

        <div className="space-y-3">
          {searchContactsLoading && <p role="status" className="px-2 text-xs text-slate-600 dark:text-slate-300">Buscando usuarios...</p>}
          {searchContactsError && <p role="alert" className="px-2 text-xs text-red-700 dark:text-red-300">No se pudo buscar usuarios.</p>}
          {searchInput && !searchContactsLoading && !searchContactsError && !displayActive.length && !displayNew.length && (
            <p className="px-2 text-xs text-slate-600 dark:text-slate-300">No se encontraron usuarios.</p>
          )}
          {displayActive.length > 0 && (
            <div>
              {searchInput && <h4 className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Conversaciones</h4>}
              <div className="space-y-0.5">
                {displayActive.map(c => renderContactItem(c))}
              </div>
            </div>
          )}

          {searchInput && displayNew.length > 0 && (
            <div>
              <h4 className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Nuevos usuarios</h4>
              <div className="space-y-0.5">
                {displayNew.map(c => renderContactItem(c, true))}
              </div>
            </div>
          )}

          {searchInput.length >= 2 && (
            <div>
              <h4 className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">Mensajes</h4>
              {searchMessagesLoading ? (
                <p className="px-2 text-[10px] text-slate-600 dark:text-slate-400">Buscando...</p>
              ) : searchedMessages.length > 0 ? (
                <div className="space-y-1">
                  {searchedMessages.map(msg => {
                    const otherUser = msg.senderId === auth.id ? msg.receiver : msg.sender;
                    return (
                      <button 
                        key={msg.id}
                        onClick={() => handleSelectContact(otherUser.id)}
                        className={`w-full rounded-2xl border p-2 text-left transition ${selectedContactId === otherUser.id ? 'border-blue-200 bg-blue-50 dark:border-blue-300/20 dark:bg-blue-500/10' : 'border-transparent hover:border-slate-200 hover:bg-slate-50 dark:hover:border-white/10 dark:hover:bg-white/[0.05]'}`}
                      >
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{otherUser.firstName} {otherUser.lastName}</p>
                        <p className="line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">"{msg.content}"</p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="px-2 text-[10px] text-slate-600 dark:text-slate-400">No hay coincidencias.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
