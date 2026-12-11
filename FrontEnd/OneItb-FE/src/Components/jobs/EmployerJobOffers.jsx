import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import {
  APPLICATION_CV,
  CLOSE_JOB_OFFER,
  GET_EMPLOYMENT_APPLICATION,
  GET_MY_JOB_OFFERS,
  UPDATE_APPLICATION_STATUS,
  UPDATE_JOB_OFFER,
} from '../../data/graphql/jobs';
import useAuth from '../../hooks/useAuth';

import { CandidateCvDialog, JobDialog } from './ApplicationCvDialog';
import { UserAvatar } from '../publication/UserAvatar';

import { OfferBadges, OfferCareerFields } from './OfferCareers';
import { GET_CAREERS } from '../../data/graphql/queries/careers';

const EMPTY_OFFERS = [];
const offerFields = [
  { name: 'title', label: 'Título', maxLength: 180 },
  { name: 'company', label: 'Empresa', maxLength: 160 },
  { name: 'location', label: 'Ubicación', maxLength: 160 },
  { name: 'description', label: 'Descripción', maxLength: 2000 },
];
const actionClass = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-slate-600';
const fieldClass = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'REVIEWED', label: 'Revisados' },
  { value: 'REJECTED', label: 'Rechazados' },
];

const statusConfig = {
  PENDING: {
    label: 'Pendiente',
    className: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/20 dark:bg-amber-400/10 dark:text-amber-200',
  },
  REVIEWED: {
    label: 'Revisado',
    className: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-300/20 dark:bg-blue-400/10 dark:text-blue-200',
  },
  REJECTED: {
    label: 'Rechazado',
    className: 'border-red-200 bg-red-50 text-red-700 dark:border-red-300/20 dark:bg-red-400/10 dark:text-red-200',
  },
};

// Estado recibido -> normaliza a mayusculas con fallback PENDING -> clave UI
const normalizeStatus = (status) => String(status || 'PENDING').toUpperCase();

// Timestamp ISO -> formatea fecha corta es-AR -> texto de publicacion
const formatDate = (value) => {
  if (!value) return 'Sin fecha';

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
};

// Postulación -> muestra CV y acciones de contacto autorizadas -> fila de candidato
const ApplicationRow = ({ application, offer, onOpen, onUpdateStatus, updatingStatus }) => {
  const config = statusConfig[normalizeStatus(application.status)] || statusConfig.PENDING;
  const applicant = application.applicant || {};
  const applicantId = applicant.isActive === false ? null : applicant.id;
  const client = useApolloClient();
  const [emailHref, setEmailHref] = useState('');
  const [emailFeedback, setEmailFeedback] = useState('');
  const [loadingEmail, setLoadingEmail] = useState(false);

  // Accion de correo -> consulta el CV compartido bajo demanda -> enlace o aviso
  const prepareEmail = async () => {
    setLoadingEmail(true);
    setEmailFeedback('');
    try {
      const { data } = await client.query({
        query: APPLICATION_CV, variables: { applicationId: application.id }, fetchPolicy: 'no-cache',
      });
      const email = data?.applicationCv?.email?.trim();
      if (!email || !/^[^\s@]+@[^\s@]+$/u.test(email)) {
        setEmailFeedback('El postulante no compartió un correo en su CV.');
        return;
      }
      const subject = encodeURIComponent(`Entrevista para ${offer.title}`);
      const greeting = applicant.firstName ? `Hola, ${applicant.firstName}:` : 'Hola:';
      const body = encodeURIComponent([
        greeting,
        `Gracias por postularte a ${offer.title} en ${offer.company}. Nos gustaría coordinar una entrevista. ¿Podrías enviarnos tu disponibilidad?`,
        `Saludos,\r\n${offer.company}`,
      ].join('\r\n\r\n'));
      const href = `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${subject}&body=${body}`;
      setEmailHref(href);
      const link = document.createElement('a');
      link.href = href;
      link.click();
    } catch {
      setEmailFeedback('No se pudo consultar el correo. Volvé a intentarlo.');
    } finally {
      setLoadingEmail(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900/70">
      <button
        type="button"
        onClick={() => onOpen(application)}
        className="flex w-full items-center justify-between gap-4 rounded-lg text-left hover:text-blue-700 dark:hover:text-blue-300"
      >
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar user={applicant} size="sm" />
          <div className="min-w-0">
            <p className="break-words font-bold text-slate-950 dark:text-white">{applicant.fullName || 'Postulante'}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {formatDate(application.appliedAt)}
            </p>
          </div>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-bold ${config.className}`}>
          {config.label}
        </span>
      </button>
      <div className="mt-3 flex flex-wrap gap-2">
        {applicantId && <>
          <Link className={actionClass} to={`/profile/${encodeURIComponent(applicantId)}`}>Ver perfil</Link>
          <Link className={actionClass} to={`/mensajes?userId=${encodeURIComponent(applicantId)}`}>Enviar mensaje</Link>
        </>}
        {emailHref ? <a className={actionClass} href={emailHref}>Abrir correo de convocatoria</a> : (
          <button className={actionClass} type="button" onClick={prepareEmail} disabled={loadingEmail}>
            {loadingEmail ? 'Consultando correo…' : 'Convocar por correo'}
          </button>
        )}
        <button className={actionClass} type="button" disabled={updatingStatus}
          aria-pressed={config === statusConfig.REVIEWED} onClick={() => onUpdateStatus(application, 'REVIEWED')}>
          {config === statusConfig.REVIEWED ? 'Revisado' : 'Marcar revisado'}
        </button>
        <button className={actionClass} type="button" disabled={updatingStatus}
          aria-pressed={config === statusConfig.REJECTED} onClick={() => onUpdateStatus(application, 'REJECTED')}>
          {config === statusConfig.REJECTED ? 'Rechazado' : 'Rechazar'}
        </button>
      </div>
      {emailFeedback && <p role="status" className="mt-2 text-sm">{emailFeedback}</p>}
    </div>
  );
};

// Carga inicial -> renderiza placeholder animado de ofertas -> grilla ATS
const AtsSkeleton = () => (
  <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900/60">
    <div className="animate-pulse space-y-4">
      <div className="h-6 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-20 rounded-2xl bg-slate-200 dark:bg-slate-800" />
    </div>
  </div>
);

// Oferta activa -> reúne cambios o pide confirmar el cierre -> mutación de gestión
const ManageOfferDialog = ({ offer, mode, busy, error, onClose, onSave }) => {
  const isEditing = mode === 'edit';
  const [form, setForm] = useState(() => Object.fromEntries(
    offerFields.map(({ name }) => [name, offer[name] ?? '']),
  ));

  const [selectedCareers, setSelectedCareers] = useState(() =>
    (offer.targetCareers ?? []).flatMap(({ career }) => career ? [career.id] : []),
  );
  const catalog = useQuery(GET_CAREERS, { skip: !isEditing });
  const careerIds = selectedCareers.filter((id) => catalog.data?.careers.some((career) => career.id === id));

  const cannotSave = busy || (isEditing && (catalog.loading || Boolean(catalog.error) || careerIds.length === 0));

  return (
    <JobDialog title={isEditing ? 'Editar oferta' : 'Cerrar oferta'} busy={busy} onClose={onClose}>
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (cannotSave) return;
        if (!isEditing) {
          onSave();
          return;
        }
        onSave({ ...Object.fromEntries(offerFields.map(({ name }) => [name, form[name].trim()])), careerIds });
      }}>
        {isEditing ? offerFields.map(({ name, label, maxLength }) => {
          const Field = name === 'description' ? 'textarea' : 'input';
          return (
            <label key={name} className="block text-sm font-semibold">
              {label}
              <Field
                className={fieldClass}
                value={form[name]}
                maxLength={maxLength}
                required
                onChange={(event) => setForm({ ...form, [name]: event.target.value })}
              />
            </label>
          );
        }) : <p>La oferta «{offer.title}» dejará de recibir postulaciones. Podrás seguir revisando las que ya recibiste.</p>}
        {isEditing && <OfferCareerFields catalog={catalog} selected={careerIds} onChange={setSelectedCareers} disabled={busy} />}
        {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
        <button type="submit" className={actionClass} disabled={cannotSave}>
          {isEditing ? 'Guardar cambios' : 'Confirmar cierre'}
        </button>
      </form>
    </JobDialog>
  );
};

// Ruta /empleos/mis-ofertas -> filtra candidatos, deep-link y estados -> ATS
export const EmployerJobOffers = () => {
  const { auth } = useAuth();
  const isAuthorized = auth?.role === 'Empleador' || auth?.role === 'Administrador';
  const [offerFilter, setOfferFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [statusRevert, setStatusRevert] = useState(null);
  const statusRevertDescriptionId = React.useId();
  const [offerAction, setOfferAction] = useState(null);
  const [offerError, setOfferError] = useState('');
  const [searchParams] = useSearchParams();
  const targetApplicationId = searchParams.get('applicationId')?.toLowerCase() ?? null;
  const handledTargetRef = React.useRef(null);

  const { data: targetAppData, loading: targetAppLoading } = useQuery(GET_EMPLOYMENT_APPLICATION, {
    variables: { applicationId: targetApplicationId },
    skip: !isAuthorized || !targetApplicationId,
    fetchPolicy: 'cache-and-network',
  });
  const [feedback, setFeedback] = useState(null);

  const { data, loading, error } = useQuery(GET_MY_JOB_OFFERS, {
    variables: { first: 50 },
    skip: !isAuthorized,
    fetchPolicy: 'cache-and-network',
  });
  const [updateApplicationStatus, { loading: updatingStatus }] = useMutation(UPDATE_APPLICATION_STATUS);
  const [updateJobOffer, { loading: updatingOffer }] = useMutation(UPDATE_JOB_OFFER);
  const [closeJobOffer, { loading: closingOffer }] = useMutation(CLOSE_JOB_OFFER);

  const offers = useMemo(
    () => (data?.myJobOffers?.nodes ?? EMPTY_OFFERS).filter((offer) => offer.employer?.id === auth?.id),
    [auth?.id, data],
  );
  const visibleOffers = offers.filter((offer) => offerFilter === 'all' || offer.isActive === (offerFilter === 'open'));
  const listedTarget = targetApplicationId
    ? offers.flatMap((offer) => offer.applications || []).find((application) => application.id.toLowerCase() === targetApplicationId)
    : null;
  const fallbackTarget = targetAppData?.employmentApplication;
  const targetApplication = listedTarget || (fallbackTarget?.id.toLowerCase() === targetApplicationId ? fallbackTarget : null);
  React.useEffect(() => {
    if (!targetApplicationId) {
      handledTargetRef.current = null;
      return;
    }
    if (handledTargetRef.current === targetApplicationId) return;
    handledTargetRef.current = targetApplication ? targetApplicationId : null;
    setSelectedApplication(targetApplication);
  }, [targetApplicationId, targetApplication]);

  const totalApplications = useMemo(
    () => offers.reduce((total, offer) => total + (offer.applications?.length || 0), 0),
    [offers]
  );

  // Oferta y acción -> abre confirmación o edición con errores limpios -> diálogo
  const manageOffer = (offer, mode) => {
    setOfferError('');
    setFeedback(null);
    setOfferAction({ offer, mode });
  };

  // Confirmación -> actualiza oferta y renueva la cartelera si se cierra -> feedback
  const saveOffer = async (fields) => {
    const { offer, mode } = offerAction;
    const jobOfferId = offer.id;
    setOfferError('');
    try {
      if (mode === 'edit') {
        await updateJobOffer({ variables: { jobOfferId, ...fields } });
      } else {
        await closeJobOffer({
          variables: { jobOfferId },
          update: (cache) => {
            cache.evict({ id: 'ROOT_QUERY', fieldName: 'jobOffers', args: { onlyActive: true } });
          },
        });
      }
      setOfferAction(null);
      setFeedback({ type: 'success', message: mode === 'edit' ? 'Oferta actualizada.' : 'Oferta cerrada.' });
    } catch (error) {
      setOfferError(error?.message || 'No se pudo guardar la oferta.');
    }
  };

  // Estado autorizado -> actualiza la postulación seleccionada y el listado -> resultado de guardado
  const saveApplicationStatus = async (applicationId, status) => {
    if (updatingStatus) return false;
    setFeedback(null);

    try {
      const { data: result } = await updateApplicationStatus({ variables: { applicationId, status } });
      const updated = result?.updateApplicationStatus;
      if (updated) {
        setSelectedApplication((current) => current?.id === updated.id ? updated : current);
        setFeedback({ type: 'success', message: 'Estado de postulacion actualizado.' });
      }
      return true;
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'No se pudo actualizar el estado.' });
      return false;
    }
  };

  // Botón de estado -> pide confirmación al pulsar el estado vigente -> diálogo o mutación
  const handleUpdateStatus = (application, requestedStatus) => {
    if (updatingStatus) return;
    if (normalizeStatus(application.status) === requestedStatus) {
      setFeedback(null);
      setStatusRevert({ id: application.id, label: statusConfig[requestedStatus].label });
      return;
    }
    void saveApplicationStatus(application.id, requestedStatus);
  };

  // Aceptar reversión -> persiste Pendiente y cierra si se confirma el cambio -> diálogo ATS
  const confirmStatusRevert = async () => {
    if (await saveApplicationStatus(statusRevert.id, 'PENDING')) setStatusRevert(null);
  };

  if (!isAuthorized) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 dark:bg-slate-950 dark:text-white">
        <section className="mx-auto max-w-6xl">
          <div className="flex h-[calc(100vh-8rem)] items-center justify-center p-4">
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-400/20 dark:bg-red-500/10">
              <h1 className="text-lg font-bold text-red-700 dark:text-red-300">Acceso restringido</h1>
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                No tienes permisos para acceder a la gestión de ofertas laborales.
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950 dark:bg-slate-950 dark:text-white">
      <section className="mx-auto max-w-6xl">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
        {targetApplicationId && !targetAppLoading && !loading && !targetApplication && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <i className="fa-solid fa-triangle-exclamation text-base" />
              <span>La postulación solicitada no está disponible o no tienes permisos para acceder a ella.</span>
            </div>
            <Link
              to="/empleos/mis-ofertas"
              replace
              className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 dark:bg-red-500/30 dark:hover:bg-red-500/50"
            >
              Volver
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600 dark:text-blue-300">
                Gestor de Postulaciones
              </p>
              <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950 dark:text-white">
                Mis ofertas y postulantes
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                Revisa candidatos, consulta el CV enviado y actualiza el estado de cada postulacion desde un flujo simple y trazable.
              </p>
            </div>
            <Link
              to="/empleos"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
            >
              <i className="fa-solid fa-arrow-left text-xs" />
              Volver a empleos
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 dark:bg-white/10 dark:text-slate-200">
              {offers.length} ofertas
            </span>
            <span className="rounded-2xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 dark:bg-blue-400/10 dark:text-blue-200">
              {totalApplications} postulaciones
            </span>
          </div>
        </div>

        {feedback && (
          <div role={feedback.type === 'success' ? 'status' : 'alert'} className={`mt-5 rounded-2xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-700 dark:border-red-300/20 dark:bg-red-400/10 dark:text-red-200'
          }`}>
            {feedback.message}
          </div>
        )}

        <label className="mt-6 block max-w-64 text-sm font-semibold">
          Estado de la oferta
          <select className={fieldClass} value={offerFilter} onChange={(event) => setOfferFilter(event.target.value)}>
            <option value="all">Todas</option>
            <option value="open">Abiertas</option>
            <option value="closed">Cerradas</option>
          </select>
        </label>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Estado de la postulación">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={statusFilter === option.value}
              onClick={() => setStatusFilter(option.value)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition ${
                statusFilter === option.value
                  ? 'border-blue-500 bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'border-slate-200 bg-white text-slate-600 hover:-translate-y-0.5 hover:border-blue-200 hover:text-blue-700 active:translate-y-0 active:scale-[0.98] dark:border-white/10 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-300/30 dark:hover:text-blue-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-300/20 dark:bg-red-400/10 dark:text-red-200">
            No se pudieron cargar tus ofertas.
          </div>
        )}

        <div className="mt-8 grid gap-5">
          {loading && offers.length === 0 && (
            <>
              <AtsSkeleton />
              <AtsSkeleton />
            </>
          )}

          {!loading && offers.length === 0 && !error && (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-slate-900/60">
              <i className="fa-solid fa-briefcase text-3xl text-blue-600 dark:text-blue-300" />
              <h2 className="mt-4 text-2xl font-black tracking-tight">Todavia no publicaste ofertas</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
                Publica una oferta desde el tablero laboral para empezar a recibir postulantes.
              </p>
            </div>
          )}

          {!loading && offers.length > 0 && visibleOffers.length === 0 && (
            <p role="status" className="text-sm">No hay ofertas para este filtro.</p>
          )}

          {visibleOffers.map((offer) => {
            const applications = (offer.applications || []).filter((application) => (
              statusFilter === 'ALL' || normalizeStatus(application.status) === statusFilter
            ));

            return (
              <article key={offer.id} className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600 dark:text-blue-300">
                      {offer.company}
                    </p>
                    <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950 dark:text-white">
                      {offer.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                      {offer.location} - publicada el {formatDate(offer.createdAt)}
                    </p>
                    <OfferBadges offer={offer} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600 dark:border-white/10 dark:text-slate-300">
                      {offer.applications?.length || 0} postulantes
                    </span>
                    {offer.isActive ? (
                      <>
                        <button type="button" className={actionClass} onClick={() => manageOffer(offer, 'edit')}>Editar</button>
                        <button type="button" className={actionClass} onClick={() => manageOffer(offer, 'close')}>Cerrar oferta</button>
                      </>
                    ) : <span className="text-sm font-semibold">Oferta cerrada</span>}
                  </div>
                </div>

                <div className="mt-5 grid gap-3">
                  {applications.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                      No hay postulantes para este filtro.
                    </div>
                  ) : (
                    applications.map((application) => (
                      <ApplicationRow
                        key={application.id}
                        application={application}
                        offer={offer}
                        onOpen={setSelectedApplication}
                        onUpdateStatus={handleUpdateStatus}
                        updatingStatus={updatingStatus}
                      />
                    ))
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {offerAction && <ManageOfferDialog
        offer={offerAction.offer}
        mode={offerAction.mode}
        busy={updatingOffer || closingOffer}
        error={offerError}
        onClose={() => setOfferAction(null)}
        onSave={saveOffer}
      />}
      {selectedApplication && <CandidateCvDialog key={selectedApplication.id}
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
        onUpdateStatus={handleUpdateStatus}
        updatingStatus={updatingStatus}
      />}
      {statusRevert && (
        <JobDialog title="Revertir estado" compact descriptionId={statusRevertDescriptionId}
          busy={updatingStatus} onClose={() => setStatusRevert(null)}>
          <p id={statusRevertDescriptionId} className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            ¿Estás seguro de que querés revertir el estado de «{statusRevert.label}» a «Pendiente»?
          </p>
          {feedback?.type === 'error' && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{feedback.message}</p>}
          <footer className="mt-5 flex flex-wrap justify-end gap-2">
            <button type="button" disabled={updatingStatus} onClick={() => setStatusRevert(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800">
              Cancelar
            </button>
            <button type="button" disabled={updatingStatus} onClick={confirmStatusRevert}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 dark:bg-blue-300 dark:text-slate-950 dark:hover:bg-blue-200">
              {updatingStatus ? 'Guardando…' : 'Aceptar'}
            </button>
          </footer>
        </JobDialog>
      )}
    </main>
  );
};
