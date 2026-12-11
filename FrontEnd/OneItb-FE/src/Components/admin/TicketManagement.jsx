import React, { useState } from 'react';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import {
  ALL_SUPPORT_TICKETS, ASSIGNABLE_SUPPORT_PROFESSORS, DERIVE_SUPPORT_TICKET_TO_PROFESSOR, refreshSupportTicketQueries,
} from '../../data/graphql/support';
import { SupportTicketCard, SupportTicketThread } from '../support/SupportTicketThread';
import { isOpenSupportTicket, supportTicketStatusLabel } from '../support/SupportTicketStatus';
import { AdminSearchInput, matchesAdminSearch, normalizeAdminSearch } from './PublicationManagement';

const statusFilters = [
  ['', 'Todos'],
  ['Pending', 'Pendiente'],
  ['InProgress', 'En proceso'],
  ['Approved', 'Aprobado'],
  ['Rejected', 'Rechazado'],
];
const buttonClass = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-white/20';

// Ticket abierto sin asignar -> muestra profesores activos y envía una nota -> derivación
const TicketDerivation = ({ ticketId, onDerived }) => {
  const client = useApolloClient();
  const [professorId, setProfessorId] = useState('');
  const [note, setNote] = useState('');
  const { data, loading: loadingProfessors, error: professorError } = useQuery(ASSIGNABLE_SUPPORT_PROFESSORS, {
    fetchPolicy: 'network-only',
  });
  const professors = data?.assignableSupportProfessors ?? [];
  const [deriveTicket, { loading, error }] = useMutation(DERIVE_SUPPORT_TICKET_TO_PROFESSOR);
  const ready = Boolean(professorId && note.trim());

  // Profesor y nota -> guarda la asignación -> confirmación en la bandeja
  const submit = async (event) => {
    event.preventDefault();
    if (!ready || loading) return;
    try {
      await deriveTicket({ variables: { ticketId, professorId, derivationNote: note.trim() } });
      onDerived();
      refreshSupportTicketQueries(client);
    } catch {
      // Apollo muestra el error y conserva la nota.
    }
  };

  return (
    <form className="space-y-2" onSubmit={submit}>
      <label className="block text-sm font-semibold">
        Derivar a profesor
        <select required disabled={loadingProfessors || Boolean(professorError)} value={professorId}
          onChange={(event) => setProfessorId(event.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 p-2 dark:border-slate-600 dark:bg-slate-950">
          <option value="">{loadingProfessors ? 'Cargando profesores…' : 'Seleccionar profesor'}</option>
          {professors.map((professor) => <option key={professor.id} value={professor.id}>{professor.fullName}</option>)}
        </select>
      </label>
      {professorError && <p role="alert">No se pudieron cargar los profesores activos.</p>}
      {!loadingProfessors && !professorError && professors.length === 0 && <p>No hay profesores activos.</p>}
      <label className="block text-sm font-semibold">
        Nota de derivación
        <textarea required maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 p-2 dark:border-slate-600 dark:bg-slate-950" />
      </label>
      <button type="submit" className={buttonClass} disabled={loading || !ready}>Confirmar derivación</button>
      {error && <p role="alert" className="text-red-700 dark:text-red-300">{error.message}</p>}
    </form>
  );
};

// Pestaña Tickets -> combina búsqueda y filtro sobre la bandeja -> tickets y acciones
export const TicketManagement = () => {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');
  const [derivingId, setDerivingId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const { data, loading, error } = useQuery(ALL_SUPPORT_TICKETS, { fetchPolicy: 'network-only' });
  const term = normalizeAdminSearch(search);
  const tickets = (data?.allSupportTickets ?? []).filter((ticket) =>
    (!status || ticket.status === status) &&
    matchesAdminSearch(term, ticket.id, ticket.userId, ticket.user?.fullName, ticket.subject,
      ticket.description, supportTicketStatusLabel(ticket.status), ticket.resolutionNote, ticket.assignedProfessor?.fullName,
      new Date(ticket.createdAt).toLocaleDateString('es-AR')),
  ).sort((left, right) => Number(right.isHighPriority) - Number(left.isHighPriority));

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold">Tickets de soporte</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar tickets por estado">
        {statusFilters.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}
            className={`${buttonClass} aria-pressed:bg-slate-900 aria-pressed:text-white dark:aria-pressed:bg-blue-600`}>
            {label}
          </button>
        ))}
      </div>
      <AdminSearchInput label="Buscar tickets" value={search} onChange={setSearch} />
      {loading && <p role="status">Cargando tickets…</p>}
      {error && <p role="alert">{error.message}</p>}
      {feedback && <p role="status">{feedback}</p>}
      {!loading && !error && tickets.length === 0 && <p>No hay tickets que coincidan.</p>}
      {tickets.map((ticket) => (
        <SupportTicketCard key={ticket.id} ticket={ticket} expanded={expandedId === ticket.id} onToggle={() => {
          setExpandedId((current) => current === ticket.id ? null : ticket.id);
          setDerivingId(null);
        }}>
          <SupportTicketThread ticketId={ticket.id} mode="admin" onStatusChanged={setFeedback}>
            {(detail) => isOpenSupportTicket(detail) && !detail.assignedProfessorId && (
              <div className="space-y-2">
                <button type="button" className={buttonClass} aria-expanded={derivingId === ticket.id}
                  onClick={() => setDerivingId((current) => current === ticket.id ? null : ticket.id)}>
                  {derivingId === ticket.id ? 'Cancelar derivación' : 'Derivar a profesor'}
                </button>
                {derivingId === ticket.id && <TicketDerivation ticketId={ticket.id} onDerived={() => {
                  setDerivingId(null);
                  setFeedback('Ticket derivado.');
                }} />}
              </div>
            )}
          </SupportTicketThread>
        </SupportTicketCard>
      ))}
    </section>
  );
};
