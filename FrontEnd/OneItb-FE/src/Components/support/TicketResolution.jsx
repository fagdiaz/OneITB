import React, { useState } from 'react';
import { useApolloClient, useMutation } from '@apollo/client';
import {
  ADD_SUPPORT_TICKET_COMMENT, UPDATE_SUPPORT_TICKET_STATUS, refreshSupportTicketQueries,
} from '../../data/graphql/support';
import { isOpenSupportTicket } from './SupportTicketStatus';

const buttonClass = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-white/20';
const fieldClass = 'mt-1 block w-full rounded-lg border border-slate-300 p-2 dark:border-slate-600 dark:bg-slate-950';

// Estado y participación -> elige la acción del titular -> texto y permiso del formulario
const ownerCommentLabel = (ticket) => {
  if (ticket.status === 'Rejected' && !ticket.appealedAt) return 'Apelar con comentario';
  if (isOpenSupportTicket(ticket) && ticket.canSendFollowUp && !ticket.isHighPriority) {
    return 'Enviar seguimiento (eleva a Alta Prioridad)';
  }
  if (ticket.status === 'InProgress') return 'Responder comentario';
  return null;
};

// Ticket y permiso -> envía comentarios o cambios de estado -> hilo y bandejas actualizados
export const TicketActions = ({ ticket, canManage, onUpdated, onStatusChanged }) => {
  const client = useApolloClient();
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState('');
  const [addComment, { loading: commenting, error: commentError, reset: resetComment }] =
    useMutation(ADD_SUPPORT_TICKET_COMMENT);
  const [updateStatus, { loading: updating, error: statusError, reset: resetStatus }] =
    useMutation(UPDATE_SUPPORT_TICKET_STATUS);
  const open = isOpenSupportTicket(ticket);
  const busy = commenting || updating;
  const commentLabel = canManage ? (open ? 'Responder comentario' : null) : ownerCommentLabel(ticket);

  // Mensaje escrito -> registra el comentario con las reglas del servidor -> confirmación del hilo
  const submitComment = async (event) => {
    event.preventDefault();
    if (busy || !message.trim()) return;
    setFeedback('');
    resetStatus();
    try {
      const { data } = await addComment({ variables: { ticketId: ticket.id, message: message.trim() } });
      setMessage('');
      setFeedback(data.addSupportTicketComment.appealedAt !== ticket.appealedAt ? 'Apelación enviada.' : 'Comentario enviado.');
      onUpdated();
      refreshSupportTicketQueries(client);
    } catch {
      // Apollo conserva el borrador y muestra el error.
    }
  };

  // Decisión y nota opcional -> guarda la transición -> confirmación de la bandeja
  const changeStatus = async (status) => {
    if (busy) return;
    setFeedback('');
    resetComment();
    try {
      await updateStatus({ variables: { ticketId: ticket.id, status, note: note.trim() || null } });
      setNote('');
      const confirmation = status === 'InProgress' ? 'Ticket en proceso.' : 'Ticket resuelto.';
      if (onStatusChanged) onStatusChanged(confirmation);
      else setFeedback(confirmation);
      onUpdated();
      refreshSupportTicketQueries(client);
    } catch {
      // Apollo conserva el borrador y muestra el error.
    }
  };

  return (
    <div className="space-y-3">
      {commentLabel && (
        <form className="space-y-2" onSubmit={submitComment}>
          <label className="block text-sm font-semibold">
            {commentLabel}
            <textarea className={fieldClass} rows={3} required maxLength={1500} value={message}
              onChange={(event) => setMessage(event.target.value)} />
          </label>
          <button type="submit" disabled={busy || !message.trim()} className={buttonClass}>{commentLabel}</button>
        </form>
      )}
      {canManage && open && (
        <div className="space-y-2">
          <label className="block text-sm font-semibold">
            Nota de estado (opcional)
            <textarea className={fieldClass} rows={2} maxLength={1500} value={note}
              onChange={(event) => setNote(event.target.value)} />
          </label>
          <div className="flex flex-wrap gap-2">
            {ticket.status === 'Pending' && (
              <button type="button" disabled={busy} className={buttonClass} onClick={() => void changeStatus('InProgress')}>
                Pasar a En proceso
              </button>
            )}
            <button type="button" disabled={busy} className={buttonClass} onClick={() => void changeStatus('Approved')}>Aprobar</button>
            <button type="button" disabled={busy} className={buttonClass} onClick={() => void changeStatus('Rejected')}>Rechazar</button>
          </div>
        </div>
      )}
      {(commentError || statusError) && (
        <p role="alert" className="break-words text-red-700 dark:text-red-300">{(commentError || statusError).message}</p>
      )}
      {feedback && <p role="status">{feedback}</p>}
    </div>
  );
};
