import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { GET_EMPLOYER_JOB_OFFERS, GET_MANAGED_JOB_OFFERS, SET_JOB_OFFER_ADMIN_STATUS } from '../../data/graphql/jobs';
import { JobDialog } from '../jobs/ApplicationCvDialog';
import useAuth from '../../hooks/useAuth';
import { AdminIdBadge, AdminSearchInput, ModerationFeedback, useDebouncedAdminSearch } from './PublicationManagement';

const actionClass = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-white/20';

// Oferta y permisos -> presenta acciones disponibles y confirma cambios -> estado actualizado
const EmployerOfferActions = ({ offer, canSetPriority, canReview, onStatusChange }) => {
  const [reviewing, setReviewing] = useState(false);
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [setStatus, { loading }] = useMutation(SET_JOB_OFFER_ADMIN_STATUS);

  // Acción administrativa -> guarda cambios y renueva la cartelera activa -> feedback de la oferta
  const save = async (changes) => {
    setFeedback(null);
    try {
      const { data } = await setStatus({
        variables: { offerId: offer.id, ...changes },
        update(cache, { data: result }) {
          if (!result?.setJobOfferAdminStatus) return;
          if (changes.isActive !== undefined || changes.isHighPriority !== undefined) {
            cache.evict({ id: 'ROOT_QUERY', fieldName: 'jobOffers' });
          }
        },
      });
      if (!data?.setJobOfferAdminStatus) throw new Error('No se pudo confirmar el cambio de la oferta.');
      setFeedback({ text: changes.reviewNote ? 'Nota de revisión enviada.' : 'Oferta actualizada.' });
      setReviewing(false);
      setNote('');
      if (!changes.reviewNote) onStatusChange();
    } catch {
      setFeedback({ text: 'No se pudo guardar el cambio de la oferta. Reintentá.', error: true });
    }
  };

  return (
    <article className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-white/10">
      <h3 className="font-semibold">{offer.title}</h3>
      {offer.company && <p className="text-sm text-slate-600 dark:text-slate-300">{[offer.company, offer.location].filter(Boolean).join(' · ')}</p>}
      <AdminIdBadge id={offer.id} />{' '}
      <p className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${offer.isActive
        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200'
        : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'}`}>
        {offer.isActive ? 'Activa' : 'Desactivada'}{offer.isHighPriority && ' · Destacada'}
      </p>
      <div className="flex flex-wrap gap-2">
        {canSetPriority && (
          <button type="button" className={actionClass} disabled={loading} aria-pressed={offer.isHighPriority}
            onClick={() => save({ isHighPriority: !offer.isHighPriority })}>Alta prioridad</button>
        )}
        {canReview && (
          <button type="button" className={actionClass} disabled={loading} aria-expanded={reviewing}
            onClick={() => setReviewing((current) => !current)}>Enviar a revisión</button>
        )}
        <button type="button" className={actionClass} disabled={loading}
          onClick={() => save({ isActive: !offer.isActive })}>{offer.isActive ? 'Desactivar' : 'Reactivar'}</button>
      </div>
      {reviewing && (
        <form className="space-y-2" onSubmit={(event) => {
          event.preventDefault();
          if (!loading && note.trim()) void save({ reviewNote: note.trim() });
        }}>
          <label className="block text-sm">
            Nota de revisión
            <textarea className="mt-1 block w-full rounded-lg border p-2 dark:bg-slate-950"
              required maxLength={450} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
          <button type="submit" className={actionClass} disabled={loading || !note.trim()}>Enviar nota</button>
        </form>
      )}
      {feedback && <p role={feedback.error ? 'alert' : 'status'}>{feedback.text}</p>}
    </article>
  );
};

// Ámbito y filtros -> pagina ofertas y vuelve al inicio tras cambiar el orden -> listado de gestión
function EmployerOfferList({ employerId, searchTerm, visibility, canSetPriority }) {
  const [cursors, setCursors] = useState([null]);
  const after = cursors.at(-1);
  const where = {};
  if (visibility !== 'all') where.isActive = { eq: visibility === 'active' };
  if (searchTerm) {
    where.or = ['title', 'company', 'description', 'location'].map((field) => ({ [field]: { contains: searchTerm } }));
    if (/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(searchTerm)) where.or.push({ id: { eq: searchTerm } });
  }
  const { data, loading, error, refetch, observable } = useQuery(employerId ? GET_EMPLOYER_JOB_OFFERS : GET_MANAGED_JOB_OFFERS, {
    variables: { ...(employerId ? { employerId } : { where }), first: 20, after },
    fetchPolicy: 'no-cache',
    notifyOnNetworkStatusChange: true,
  });
  const page = data?.jobOffers;

  // Cambio de vigencia o prioridad -> consulta la primera página -> lista reordenada
  const refreshOffers = () => {
    if (observable.variables.after) setCursors([null]);
    else void refetch().catch(() => {});
  };

  return (
    <div className="space-y-3">
      <ModerationFeedback loading={loading} loadingText="Cargando ofertas…"
        error={error} errorText="No se pudieron cargar las ofertas laborales." refetch={refetch} />
      {!loading && !error && !page?.nodes?.length && <p>No hay ofertas laborales que coincidan.</p>}
      {page?.nodes?.map((offer) => (
        <EmployerOfferActions key={offer.id} offer={offer} canSetPriority={canSetPriority}
          canReview={canSetPriority && Boolean(employerId)} onStatusChange={refreshOffers} />
      ))}
      {(page?.pageInfo?.hasNextPage || after) && (
        <div className="flex gap-2">
          <button type="button" className={actionClass} disabled={loading || !after}
            onClick={() => setCursors((current) => current.slice(0, -1))}>Anterior</button>
          <button type="button" className={actionClass} disabled={loading || !page?.pageInfo?.endCursor || !page.pageInfo.hasNextPage}
            onClick={() => setCursors((current) => [...current, page.pageInfo.endCursor])}>Siguiente</button>
        </div>
      )}
    </div>
  );
}

// Solicitud o pestaña -> elige el alcance y los controles según el rol -> gestión de ofertas
export const EmployerOfferManagement = ({ request, onClose }) => {
  const auth = useAuth()?.auth;
  const canSetPriority = auth?.role ? auth.role === 'Administrador' : Boolean(request);
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState('all');
  const searchTerm = useDebouncedAdminSearch(search);

  if (request) {
    return (
      <JobDialog title={`Ofertas de ${request.companyName}`} onClose={onClose}>
        <EmployerOfferList employerId={request.provisionedUserId} visibility="all" canSetPriority={canSetPriority} />
      </JobDialog>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <h2 className="mb-4 text-lg font-bold">Ofertas laborales</h2>
      <AdminSearchInput label="Buscar ofertas" placeholder="ID completo, título, empresa, descripción o ubicación"
        value={search} onChange={setSearch} />
      <label className="mb-4 flex items-center gap-2 text-sm font-medium">
        Estado de la oferta
        <select className="rounded-lg border border-slate-400 px-3 py-2 dark:border-slate-500 dark:bg-slate-950"
          value={visibility} onChange={(event) => setVisibility(event.target.value)}>
          <option value="all">Todas</option>
          <option value="active">Activas</option>
          <option value="inactive">Desactivadas</option>
        </select>
      </label>
      <EmployerOfferList key={JSON.stringify([visibility, searchTerm])} searchTerm={searchTerm} visibility={visibility}
        canSetPriority={canSetPriority} />
    </section>
  );
};
