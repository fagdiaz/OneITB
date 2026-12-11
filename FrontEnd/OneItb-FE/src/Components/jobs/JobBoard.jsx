import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useSubscription } from '@apollo/client';
import useAuth from '../../hooks/useAuth';
import { ApplyCvDialog } from './ApplicationCvDialog';
import { APPLY_WITH_CV, CREATE_JOB_OFFER, GET_JOB_OFFERS, JOB_OFFER_CREATED } from '../../data/graphql/jobs';

import { GET_CAREERS } from '../../data/graphql/queries/careers';
import { OfferBadges, OfferCareerFields } from './OfferCareers';

const initialForm = {
  careerIds: [],
  title: '',
  company: '',
  description: '',
  location: '',
};

const offerFilters = [
  { value: 'all', label: 'Todas' },
  { value: 'available', label: 'Disponibles' },
  { value: 'applied', label: 'Mis postulaciones' },
];

// Rol actual -> comprueba permiso Empleador o Administrador -> booleano
const canPublishJobOffer = (role) => role === 'Empleador' || role === 'Administrador';
// Rol actual -> comprueba permiso Estudiante o Egresado -> booleano
const canApplyToJob = (role) => ['Estudiante', 'Egresado', 'Moderador'].includes(role);

// Timestamp ISO -> formatea fecha corta es-AR -> texto o fallback
const formatDate = (value) => {
  if (!value) return 'Fecha no disponible';

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
};

// Estado de postulacion -> traduce codigo a etiqueta en espanol -> badge
const statusLabel = (status) => {
  const normalized = String(status || '').toUpperCase();
  if (normalized === 'REVIEWED') return 'Revisado';
  if (normalized === 'REJECTED') return 'Rechazado';
  return 'Pendiente';
};

// Carga inicial -> renderiza placeholder animado de oferta -> tablero laboral
const JobSkeleton = () => (
  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/60">
    <div className="animate-pulse space-y-4">
      <div className="h-4 w-24 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-7 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
      <div className="space-y-2">
        <div className="h-3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  </div>
);

// Oferta y permisos -> muestra tarjeta con estado o accion postularse -> lista
const JobCard = ({ offer, canApply, applyingOfferId, onApply, isTarget, targetRef }) => {
  const myApplication = canApply ? offer.applications?.[0] : null;
  const isApplying = applyingOfferId === offer.id;
  const cardSurface = myApplication
    ? 'border-l-4 bg-emerald-50 dark:bg-emerald-950'
    : 'bg-white hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-500/10 dark:bg-slate-700/65 dark:hover:border-blue-300/30';
  const cardBorder = myApplication ? 'border-emerald-600 dark:border-emerald-400' : 'border-slate-200 dark:border-white/10';

  return (
    <article
      id={`job-offer-${offer.id}`}
      ref={isTarget ? targetRef : undefined}
      tabIndex={isTarget ? -1 : undefined}
      aria-labelledby={`job-offer-title-${offer.id}`}
      className={`scroll-mt-24 rounded-3xl border p-6 shadow-sm outline-none transition duration-700 ${cardSurface} ${isTarget ? 'border-cyan-400 ring-2 ring-cyan-400/70 shadow-xl shadow-cyan-500/15 dark:border-cyan-300 dark:ring-cyan-300/55' : cardBorder}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-700 dark:text-blue-300">
            {offer.company}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h2 id={`job-offer-title-${offer.id}`} className="text-2xl font-black tracking-tight text-slate-950 dark:text-slate-100">
              {offer.title}
            </h2>
            <OfferBadges offer={offer} />
            {myApplication && (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">
                <i aria-hidden="true" className="fa-solid fa-clipboard-check" />
                Ya postulado · {statusLabel(myApplication.status)}
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-2">
              <i className="fa-solid fa-location-dot text-blue-500" />
              {offer.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="fa-regular fa-calendar text-blue-500" />
              {formatDate(offer.createdAt)}
            </span>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-200">
          Activa
        </span>
      </div>

      <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600 dark:text-slate-300">
        {offer.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 dark:border-white/10">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          Publicado por{' '}
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {offer.employer?.fullName || 'OneITB'}
          </span>
        </div>

        {canApply && !myApplication && (
          <button
            type="button"
            onClick={onApply}
            disabled={isApplying}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-600/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isApplying ? (
              <>
                <i aria-hidden="true" className="fa-solid fa-circle-notch animate-spin text-xs" />
                Postulando...
              </>
            ) : (
              <>
                <i aria-hidden="true" className="fa-solid fa-paper-plane text-xs" />
                Postularse
              </>
            )}
          </button>
        )}
        {myApplication && (
          <span className="inline-flex items-center gap-2 py-2.5 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
            <i aria-hidden="true" className="fa-solid fa-circle-check text-xs" />
            Postulación registrada
          </span>
        )}
        {!canApply && (
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            Postulación disponible para estudiantes y egresados
          </span>
        )}
      </div>
    </article>
  );
};

// Oferta activa nueva -> inserta una sola vez en la primera página de Apollo -> lista actualizable
const prependOffer = (current, offer) => {
  const page = current?.jobOffers;
  if (!page || offer.isActive === false || page.nodes.some((item) => item.id === offer.id)) return current;

  return {
    jobOffers: {
      ...page,
      nodes: [offer, ...page.nodes].slice(0, 50),
      totalCount: (page.totalCount ?? page.nodes.length) + 1,
    },
  };
};

// Ruta /empleos -> integra ofertas, suscripcion WS, deep-link y postulacion CV -> tablero
export const JobBoard = () => {
  const { auth } = useAuth();
  const [searchParams] = useSearchParams();
  const targetOfferId = searchParams.get('jobOfferId');
  const targetOfferRef = useRef(null);
  const handledTargetRef = useRef(null);
  const canPublish = canPublishJobOffer(auth?.role);
  const isEmployer = auth?.role === 'Empleador';
  const canApply = canApplyToJob(auth?.role);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const catalog = useQuery(GET_CAREERS, { skip: !isModalOpen });
  const careerIds = form.careerIds.filter((id) => catalog.data?.careers.some((career) => career.id === id));
  const [feedback, setFeedback] = useState(null);
  const [applyingOfferId, setApplyingOfferId] = useState(null);
  const [highlightedOfferId, setHighlightedOfferId] = useState(null);
  const [offerFilter, setOfferFilter] = useState('all');

  const { data, loading, error, updateQuery } = useQuery(GET_JOB_OFFERS, {
    variables: { onlyActive: true, first: 50 },
    fetchPolicy: 'cache-and-network',
  });

  const { data: subscriptionData } = useSubscription(JOB_OFFER_CREATED, { skip: isEmployer });
  const [createJobOffer, { loading: saving }] = useMutation(CREATE_JOB_OFFER);
  const [applyWithCv] = useMutation(APPLY_WITH_CV);
  const [previewOffer, setPreviewOffer] = useState(null);

  useEffect(() => {
    const offer = subscriptionData?.jobOfferCreated;
    if (isEmployer || !offer) return;

    updateQuery((current) => prependOffer(current, offer));
  }, [isEmployer, subscriptionData, updateQuery]);

  const offers = useMemo(() => (data?.jobOffers?.nodes ?? [])
    .filter((offer) => offer.isActive !== false && (!isEmployer || offer.employer?.id === auth?.id))
    .sort((a, b) => Number(b.isHighPriority === true) - Number(a.isHighPriority === true) ||
      new Date(b.createdAt) - new Date(a.createdAt)), [auth?.id, data, isEmployer]);

  // Ofertas de Apollo y WebSocket -> separa las disponibles de las postuladas -> conteos y lista
  const offersByFilter = {
    all: offers,
    available: offers.filter((offer) => !offer.applications?.length),
    applied: offers.filter((offer) => offer.applications?.length),
  };
  const visibleOffers = canApply ? offersByFilter[offerFilter] : offers;

  useEffect(() => {
    if (!targetOfferId || handledTargetRef.current === targetOfferId) return undefined;
    if (!offers.some((offer) => offer.id === targetOfferId)) return undefined;
    setOfferFilter('all');
    setHighlightedOfferId(targetOfferId);
    return undefined;
  }, [offers, targetOfferId]);

  useEffect(() => {
    if (!highlightedOfferId || !targetOfferRef.current) return undefined;
    handledTargetRef.current = highlightedOfferId;
    const frame = window.requestAnimationFrame(() => {
      targetOfferRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      targetOfferRef.current?.focus({ preventScroll: true });
    });
    const timeout = window.setTimeout(() => setHighlightedOfferId(null), 4000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [highlightedOfferId]);

  useEffect(() => {
    if (handledTargetRef.current !== targetOfferId) handledTargetRef.current = null;
  }, [targetOfferId]);

  // Input del modal -> sincroniza campos del formulario de nueva oferta -> estado
  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  // Cierre o Escape -> bloquea si guarda y reinicia formulario -> modal cerrado
  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setForm(initialForm);
    setFeedback(null);
  };

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen, saving]);

  // Confirmacion CV -> envia postulacion y actualiza cache -> feedback
  const handleApply = async (jobOfferId, expectedCvVersion) => {
    setFeedback(null);
    setApplyingOfferId(jobOfferId);

    try {
      const { data: result } = await applyWithCv({
        variables: { jobOfferId, expectedCvVersion },
        update: (cache, { data: mutationData }) => {
          const summary = mutationData?.applyWithCv;
          const application = summary && { ...summary, __typename: 'JobApplication' };
          if (!application) return;

          cache.updateQuery(
            { query: GET_JOB_OFFERS, variables: { onlyActive: true, first: 50 } },
            (current) => {
              if (!current?.jobOffers?.nodes) return current;

              return {
                jobOffers: {
                  ...current.jobOffers,
                  nodes: current.jobOffers.nodes.map((offer) => (
                    offer.id === jobOfferId
                      ? { ...offer, applications: [application] }
                      : offer
                  )),
                },
              };
            }
          );
        },
      });

      const summary = result?.applyWithCv;
      const application = summary && { ...summary, __typename: 'JobApplication' };
      if (application) {
        setPreviewOffer(null);
        setFeedback({ type: 'success', message: 'Postulación registrada correctamente.' });
      }
    } finally {
      setApplyingOfferId(null);
    }
  };

  // Formulario oferta -> crea vacante en GraphQL y actualiza cache -> modal cerrado
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || catalog.loading || catalog.error || careerIds.length === 0) return;
    setFeedback(null);

    try {
      await createJobOffer({
        variables: {
          title: form.title.trim(),
          company: form.company.trim(),
          description: form.description.trim(),
          location: form.location.trim(),
          careerIds,
        },
        update: (cache, { data: mutationData }) => {
          const created = mutationData?.createJobOffer;
          if (!created) return;

          cache.updateQuery(
            { query: GET_JOB_OFFERS, variables: { onlyActive: true, first: 50 } },
            (current) => prependOffer(current, created)
          );
        },
      });

      setFeedback({ type: 'success', message: 'Oferta publicada correctamente.' });
      setForm(initialForm);
      setIsModalOpen(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err?.message || 'No se pudo publicar la oferta.' });
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/90 px-4 py-8 text-slate-950 dark:bg-slate-800/90 dark:text-slate-100">
      <section className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-700/65">
          <div className="relative isolate px-6 py-8 sm:px-8">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.14),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.10),transparent_35%)]" />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-600 dark:text-blue-300">
                  Modulo laboral
                </p>
                <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950 dark:text-white">
                  Empleos y oportunidades
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
                  Espacio institucional para conectar estudiantes, egresados y empresas con ofertas alineadas al perfil academico de OneITB.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {canPublish && (
                  <Link
                    to="/empleos/mis-ofertas"
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <i className="fa-solid fa-list-check text-xs" />
                    Mis ofertas
                  </Link>
                )}
                {canPublish && (
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/20 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <i className="fa-solid fa-plus text-xs" />
                    Publicar Oferta
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

{targetOfferId && !loading && !offers.some((offer) => offer.id === targetOfferId) && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-300 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <i className="fa-solid fa-triangle-exclamation text-base" />
              <span>La oferta laboral solicitada no está disponible o ha expirado.</span>
            </div>
            <Link
              to="/empleos"
              replace
              className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 dark:bg-red-500/30 dark:hover:bg-red-500/50"
            >
              Volver
            </Link>
          </div>
        )}

                {feedback && (
          <div className={`mt-5 rounded-2xl border px-4 py-3 text-sm font-semibold ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/20 dark:bg-emerald-400/10 dark:text-emerald-200'
              : 'border-red-200 bg-red-50 text-red-700 dark:border-red-300/20 dark:bg-red-400/10 dark:text-red-200'
          }`}>
            {feedback.message}
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-300/20 dark:bg-red-400/10 dark:text-red-200">
            No se pudieron cargar las ofertas. Intenta nuevamente en unos minutos.
          </div>
        )}

        {canApply && (!loading || offers.length > 0) && (!error || offers.length > 0) && (
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrar ofertas laborales">
            {offerFilters.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={offerFilter === value}
                onClick={() => setOfferFilter(value)}
                className="min-h-10 rounded-full border border-slate-500 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white dark:border-slate-400 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus-visible:outline-blue-300 dark:aria-pressed:border-blue-300 dark:aria-pressed:bg-blue-200 dark:aria-pressed:text-blue-950"
              >
                {label} ({offersByFilter[value].length})
              </button>
            ))}
          </div>
        )}

        <div className="mt-5 grid gap-5">
          {loading && offers.length === 0 && (
            <>
              <JobSkeleton />
              <JobSkeleton />
              <JobSkeleton />
            </>
          )}

          {!loading && offers.length === 0 && !error && (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm dark:border-white/10 dark:bg-slate-900/60">
              <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">
                <i className="fa-solid fa-briefcase text-xl" />
              </span>
              <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-950 dark:text-white">
                Todavia no hay ofertas activas
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
                {isEmployer
                  ? 'Tus ofertas abiertas aparecerán aquí.'
                  : 'Cuando un empleador publique una oportunidad, aparecera aca y tambien se notificara en tiempo real.'}
              </p>
              {canPublish && (
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-600"
                >
                  <i className="fa-solid fa-plus text-xs" />
                  Publicar primera oferta
                </button>
              )}
            </div>
          )}

          {offers.length > 0 && visibleOffers.length === 0 && (
            <p role="status" className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600 dark:border-white/20 dark:bg-slate-900/60 dark:text-slate-300">
              {offerFilter === 'applied'
                ? 'Todavía no te postulaste a ninguna oferta activa.'
                : 'Ya te postulaste a todas las ofertas activas que se muestran.'}
            </p>
          )}

          {visibleOffers.map((offer) => (
            <JobCard
              key={offer.id}
              offer={offer}
              canApply={canApply}
              applyingOfferId={applyingOfferId}
              onApply={() => setPreviewOffer({ offer, actorId: auth.id })}
              isTarget={highlightedOfferId === offer.id}
              targetRef={targetOfferRef}
            />
          ))}
        </div>
      </section>

      {canApply && previewOffer?.actorId === auth.id && previewOffer && (
        <ApplyCvDialog offer={previewOffer.offer} onClose={() => setPreviewOffer(null)}
          onConfirm={handleApply} busy={Boolean(applyingOfferId)} />
      )}

      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-offer-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/65 px-4 py-6 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-950/20 dark:border-white/10 dark:bg-slate-800 dark:text-slate-100"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600 dark:text-blue-300">
                  Nueva oportunidad
                </p>
                <h2 id="modal-offer-title" className="mt-1 text-2xl font-black tracking-tight text-slate-950 dark:text-white">
                  Publicar oferta laboral
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                aria-label="Cerrar modal"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Titulo</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  maxLength={180}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Empresa</span>
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  required
                  maxLength={160}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Ubicacion</span>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  maxLength={160}
                  placeholder="CABA / Hibrido, remoto, etc."
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">Descripcion</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  maxLength={2000}
                  rows={6}
                  className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                />
              </label>
            </div>

            <div className="mt-4">
              <OfferCareerFields catalog={catalog} selected={careerIds} disabled={saving}
                onChange={(careerIds) => setForm((current) => ({ ...current, careerIds }))} />
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving || catalog.loading || Boolean(catalog.error) || careerIds.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <i className="fa-solid fa-circle-notch animate-spin text-xs" />
                    Publicando...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-briefcase text-xs" />
                    Publicar Oferta
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
