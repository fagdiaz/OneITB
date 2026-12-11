import React, { useId, useState } from 'react';
import { useQuery } from '@apollo/client';
import { SUPPORT_TICKET_DETAIL } from '../../data/graphql/support';
import { SupportTicketStatus, isOpenSupportTicket } from './SupportTicketStatus';
import { TicketActions } from './TicketResolution';

const dateFormat = new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' });
const cardClass = 'space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900';

// Asunto y metadatos -> presenta prioridad, estado, fecha e identificador -> encabezado del ticket
const TicketSummary = ({ ticket }) => (
  <>
    <span className="block break-words font-semibold">{ticket.subject}</span>
    <span className="mt-1 flex flex-wrap items-center gap-2">
      {ticket.isHighPriority && (
        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-900 dark:bg-red-900 dark:text-red-100">
          Alta prioridad
        </span>
      )}
      <SupportTicketStatus status={ticket.status} />
      <time className="text-xs" dateTime={ticket.createdAt}>Creado {dateFormat.format(new Date(ticket.createdAt))}</time>
      <span className="break-all font-mono text-xs">ID {ticket.id}</span>
    </span>
  </>
);

// Fila de una bandeja -> alterna el panel accesible -> hilo inline
export const SupportTicketCard = ({ ticket, expanded, onToggle, children }) => {
  const detailId = useId();
  return (
    <article className={cardClass}>
      <h3>
        <button type="button" aria-expanded={expanded} aria-controls={detailId}
          className="block w-full rounded-md text-left focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={onToggle}>
          <TicketSummary ticket={ticket} />
        </button>
      </h3>
      <div id={detailId} hidden={!expanded}>{expanded && children}</div>
    </article>
  );
};

// Ticket abierto en la UI -> consulta su detalle y conversa por páginas -> acciones según participación
export const SupportTicketThread = ({ ticketId, mode, viewerId, onStatusChanged, onCollapse, children }) => {
  const [page, setPage] = useState(0);
  const { data, previousData, loading, error, refetch } = useQuery(SUPPORT_TICKET_DETAIL, {
    variables: { ticketId, page },
    fetchPolicy: 'network-only',
    notifyOnNetworkStatusChange: true,
  });
  const detail = (data ?? previousData)?.supportTicketDetail;
  const ticket = detail?.ticket;
  if (error) {
    return (
      <div>
        <p role="alert">{error.message}</p>
        <button type="button" className="text-sm font-semibold underline" onClick={() => void refetch().catch(() => {})}>
          Volver a intentar
        </button>
      </div>
    );
  }
  if (!ticket) {
    return loading
      ? <p role="status">Cargando detalle del ticket…</p>
      : <p role="alert">El ticket no está disponible.</p>;
  }

  const isOwner = mode === 'owner' && ticket.userId.toLowerCase() === viewerId?.toLowerCase();
  const canManage = mode === 'admin' ||
    (mode === 'assigned' && ticket.assignedProfessorId?.toLowerCase() === viewerId?.toLowerCase() && Boolean(viewerId));
  if (!isOwner && !canManage) return <p role="alert">El ticket no está disponible en esta bandeja.</p>;

  const { comments, hasOlderComments } = detail;
  const showSummary = Boolean(onCollapse);

  const content = (
    <div className="space-y-4 pt-2">
      {canManage && <p className="text-sm"><strong>Solicitante</strong> {ticket.user.fullName}</p>}
      {ticket.assignedProfessor && <p className="text-sm"><strong>Profesor asignado</strong> {ticket.assignedProfessor.fullName}</p>}
      <p className="whitespace-pre-wrap break-words text-sm">{ticket.description}</p>
      {ticket.derivationNote && <p className="whitespace-pre-wrap break-words text-sm"><strong>Nota de derivación</strong> {ticket.derivationNote}</p>}
      {ticket.resolutionNote && (
        <p className="whitespace-pre-wrap break-words text-sm">
          <strong>{isOpenSupportTicket(ticket) ? 'Respuesta anterior' : 'Nota de resolución'}</strong> {ticket.resolutionNote}
        </p>
      )}
      <section aria-label="Comentarios del ticket" className="space-y-2 border-t border-slate-200 pt-3 dark:border-white/10">
        <h4 className="text-sm font-bold">Comentarios</h4>
        {loading ? <p role="status" className="text-sm">Cargando comentarios…</p> : (
          comments.length ? (
            <ol className="space-y-2">
              {comments.map((comment) => (
                <li key={comment.id} className="rounded-lg bg-slate-100 p-3 text-sm dark:bg-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="break-words">{comment.author.fullName}</strong>
                    <span className="rounded-full border border-slate-400 px-2 text-xs">{comment.author.role}</span>
                    {comment.isAppeal && <span className="rounded-full bg-amber-100 px-2 text-xs font-bold text-amber-900">Apelación</span>}
                    <time className="text-xs" dateTime={comment.createdAt}>{dateFormat.format(new Date(comment.createdAt))}</time>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words">{comment.message}</p>
                </li>
              ))}
            </ol>
          ) : <p className="text-sm">Todavía no hay comentarios.</p>
        )}
        {(page > 0 || hasOlderComments) && (
          <div className="flex flex-wrap gap-3 text-sm font-semibold">
            {page > 0 && <button type="button" disabled={loading} className="underline" onClick={() => setPage(page - 1)}>Más recientes</button>}
            {hasOlderComments && <button type="button" disabled={loading} className="underline" onClick={() => setPage(page + 1)}>Anteriores</button>}
          </div>
        )}
      </section>
      {children?.(ticket)}
      <TicketActions ticket={ticket} canManage={canManage} onUpdated={() => setPage(0)} onStatusChanged={onStatusChanged} />
    </div>
  );

  return showSummary ? (
    <SupportTicketCard ticket={ticket} expanded onToggle={onCollapse}>{content}</SupportTicketCard>
  ) : content;
};
