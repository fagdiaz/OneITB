import React, { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import {
  ASSIGNED_SUPPORT_TICKETS, CREATE_SUPPORT_TICKET, MY_SUPPORT_TICKETS, refreshSupportTicketQueries,
} from '../../data/graphql/support';
import { JobDialog } from '../jobs/ApplicationCvDialog';
import { SupportTicketCard, SupportTicketThread } from './SupportTicketThread';

const fieldClass = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950';
const tabClass = 'rounded-lg border px-3 py-2 text-sm font-semibold aria-pressed:bg-blue-700 aria-pressed:text-white';

// Identidad y destino inicial -> abre la bandeja y el ticket correspondientes -> diálogo de soporte
export const SupportTicketModal = ({ onClose, role, viewerId, initialTab = 'mine', initialTicketId = null }) => {
  const client = useApolloClient();
  const [tab, setTab] = useState(initialTab);
  const [targetId, setTargetId] = useState(initialTicketId);
  const [expandedId, setExpandedId] = useState(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [created, setCreated] = useState(false);
  const assigned = role === 'Profesor' && tab === 'assigned';
  const adminTicket = role === 'Administrador' && tab === 'admin';
  const { data: ownData, loading: ownLoading, error: ownError } = useQuery(MY_SUPPORT_TICKETS, {
    fetchPolicy: 'network-only', skip: assigned || adminTicket,
  });
  const { data: assignedData, loading: assignedLoading, error: assignedError } = useQuery(ASSIGNED_SUPPORT_TICKETS, {
    fetchPolicy: 'cache-and-network', skip: !assigned,
  });
  const [createTicket, { loading: saving, error: saveError }] = useMutation(CREATE_SUPPORT_TICKET);
  const mode = adminTicket ? 'admin' : assigned ? 'assigned' : 'owner';
  const tickets = assigned ? assignedData?.assignedSupportTickets : ownData?.mySupportTickets;
  const loading = assigned ? assignedLoading : ownLoading;
  const error = assigned ? assignedError : ownError;

  // Cambio de bandeja -> limpia la selección anterior -> lista correspondiente
  const selectTab = (nextTab) => {
    if (tab === nextTab) return;
    setTab(nextTab);
    setTargetId(nextTab === initialTab ? initialTicketId : null);
    setExpandedId(null);
  };

  // Formulario -> registra el ticket y recarga la bandeja -> campos limpios
  const submit = async (event) => {
    event.preventDefault();
    if (saving || !subject.trim() || !description.trim()) return;
    setCreated(false);
    try {
      await createTicket({ variables: { subject: subject.trim(), description: description.trim() } });
      setSubject('');
      setDescription('');
      setCreated(true);
      refreshSupportTicketQueries(client);
    } catch {
      // Apollo muestra el detalle del error junto al formulario.
    }
  };

  return (
    <JobDialog title="Soporte / Tickets" onClose={onClose} busy={saving}>
      {(role === 'Profesor' || (role === 'Administrador' && initialTab === 'admin')) && (
        <div role="group" aria-label="Bandejas de soporte" className="mb-4 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!assigned && !adminTicket} onClick={() => selectTab('mine')}
            className={tabClass}>Mis tickets</button>
          {role === 'Profesor' && (
            <button type="button" aria-pressed={assigned} onClick={() => selectTab('assigned')}
              className={tabClass}>Tickets derivados a mí</button>
          )}
          {role === 'Administrador' && (
            <button type="button" aria-pressed={adminTicket} onClick={() => selectTab('admin')}
              className={tabClass}>Gestión de soporte</button>
          )}
        </div>
      )}
      {targetId && (
        <SupportTicketThread key={targetId} ticketId={targetId} mode={mode} viewerId={viewerId}
          onCollapse={adminTicket ? onClose : () => setTargetId(null)} />
      )}
      {!assigned && !adminTicket && (
        <form className="mt-4 space-y-3" onSubmit={submit}>
          <label className="block text-sm font-semibold">
            Asunto
            <input className={fieldClass} required maxLength={160} value={subject}
              onChange={(event) => setSubject(event.target.value)} />
          </label>
          <label className="block text-sm font-semibold">
            Descripción
            <textarea className={fieldClass} required rows={4} maxLength={2000} value={description}
              onChange={(event) => setDescription(event.target.value)} />
          </label>
          <button type="submit" disabled={saving || !subject.trim() || !description.trim()}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {saving ? 'Enviando…' : 'Crear ticket'}
          </button>
          {saveError && <p role="alert" className="text-red-700 dark:text-red-300">{saveError.message}</p>}
          {created && <p role="status">Ticket creado.</p>}
        </form>
      )}
      {!adminTicket && (
        <section aria-label={assigned ? 'Tickets derivados a mí' : 'Mis tickets'}
          className="mt-6 space-y-3 border-t border-slate-200 pt-4 dark:border-white/10">
          <h3 className="font-bold">{assigned ? 'Tickets derivados a mí' : 'Mis tickets'}</h3>
          {loading && <p role="status">Cargando tickets…</p>}
          {error && <p role="alert">{error.message}</p>}
          {!loading && !error && !targetId && !tickets?.length && (
            <p>{assigned ? 'Todavía no te derivaron tickets.' : 'Todavía no tenés tickets.'}</p>
          )}
          {tickets?.filter((ticket) => ticket.id !== targetId).map((ticket) => (
            <SupportTicketCard key={ticket.id} ticket={ticket} expanded={expandedId === ticket.id}
              onToggle={() => setExpandedId((current) => current === ticket.id ? null : ticket.id)}>
              <SupportTicketThread ticketId={ticket.id} mode={mode} viewerId={viewerId} />
            </SupportTicketCard>
          ))}
        </section>
      )}
    </JobDialog>
  );
};
