import { ModerationAppeals } from './ModerationAppeals';
import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_MODERATION_AUDITS, GET_MODERATION_CONTENT, reportStatusLabels } from '../../data/graphql/queries/admin';
import MediaComponent from '../publication/MediaComponent';
import { RichPublicationText } from '../publication/RichPublicationText';

import {
  AdminIdBadge, adminPersonName, AdminSearchInput, isModerationItemVisible, matchesAdminSearch,
  ModerationDetailModal, ModerationFeedback, normalizeAdminSearch,
} from './PublicationManagement';

// Actor de auditoría -> prioriza su nombre y conserva una identificación alternativa -> tabla
const formatActor = (actor) => adminPersonName(actor) || actor?.id || actor?.role || 'Sin actor registrado';

// Registro de auditoria -> resume entidad afectada -> texto de tabla
const formatTarget = (audit) => {
  if (audit.targetComment) return audit.targetComment.content;
  if (audit.targetReport) return `Reporte · ${reportStatusLabels.get(audit.targetReport.status) ?? 'Procesado'}`;
  if (audit.targetInquiry) return audit.targetInquiry.title;
  if (audit.targetUser) {
    return `${audit.targetUser.firstName} ${audit.targetUser.lastName} (${audit.targetUser.role})`;
  }
  return 'Sin objetivo';
};

// Registro seleccionado -> carga el objetivo exacto y conserva los datos del evento -> diálogo de auditoría
function AuditInspection({ audit, onClose }) {
  const commentId = audit.targetComment?.id ?? audit.targetReport?.commentId;
  const inquiryId = audit.targetReport?.inquiryId ?? audit.targetInquiry?.id;
  const hasContent = Boolean(commentId || inquiryId);
  const { data, loading, error, refetch } = useQuery(GET_MODERATION_CONTENT, {
    variables: commentId ? { commentId } : { inquiryId },
    skip: !hasContent,
    fetchPolicy: 'network-only',
  });
  const content = data?.moderationContent;
  const status = commentId
    ? (isModerationItemVisible(content ?? {}) ? 'Activo' : 'Desactivado')
    : (isModerationItemVisible(content ?? {}) ? 'Activa' : 'Desactivada');

  return (
    <ModerationDetailModal isOpen title="Detalle de auditoría" onClose={onClose}>
      <div className="space-y-4 text-sm">
        <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50 sm:grid-cols-2">
          <div>
            <dt className="font-semibold">Registro</dt>
            <dd className="break-all font-mono text-xs">{audit.id}</dd>
          </div>
          <div>
            <dt className="font-semibold">Actor</dt>
            <dd>{formatActor(audit.actorUser)} {audit.actorUser?.role && `· ${audit.actorUser.role}`}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-semibold">{audit.action}</dt>
            <dd className="whitespace-pre-wrap break-words">{audit.summary}</dd>
          </div>
          {audit.targetReport && (
            <div className="sm:col-span-2">
              <dt className="font-semibold">Reporte</dt>
              <dd className="break-all font-mono text-xs">{audit.targetReport.id}</dd>
              <dd className="whitespace-pre-wrap break-words">{audit.targetReport.reason}</dd>
            </div>
          )}
        </dl>
        {hasContent && (
          <ModerationFeedback loading={loading} loadingText="Cargando contenido…"
            error={error} errorText="No se pudo cargar el contenido." refetch={refetch} />
        )}
        {hasContent && !loading && !error && !content && <p>El contenido ya no está disponible.</p>}
        {content && (
          <article className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-white/15">
            <header className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="font-semibold">{content.title ?? 'Comentario'}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {content.authorName} · {new Date(content.createdAt).toLocaleString('es-AR')}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold dark:bg-slate-800">{status}</span>
            </header>
            <div className="whitespace-pre-wrap break-words"><RichPublicationText text={content.content} /></div>
            <MediaComponent fileUrl={content.fileUrl} attachments={content.attachments} compact />
            <p className="break-all font-mono text-xs">ID {content.id}</p>
          </article>
        )}
        {!hasContent && !audit.targetReport && <p>{formatTarget(audit)}</p>}
      </div>
    </ModerationDetailModal>
  );
}

// Tab auditoria -> consulta historial reciente de moderacion -> tabla admin
export const ModerationAuditManagement = () => {
  const [view, setView] = useState('audit');
  return (
    <div className="space-y-4">
      <div role="group" aria-label="Vistas de moderación" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={view === 'audit'} onClick={() => setView('audit')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white dark:border-white/20 dark:aria-pressed:bg-blue-600">Auditoría</button>
        <button type="button" aria-pressed={view === 'appeals'} onClick={() => setView('appeals')}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white dark:border-white/20 dark:aria-pressed:bg-blue-600">Apelaciones</button>
      </div>
      {view === 'audit' ? <ModerationAuditHistory /> : <ModerationAppeals />}
    </div>
  );
};

// Vista Auditoría -> consulta historial reciente de moderación -> tabla
const ModerationAuditHistory = () => {
  const [search, setSearch] = useState('');
  const [selectedAuditId, setSelectedAuditId] = useState(null);
  const { data, loading, error, refetch } = useQuery(GET_MODERATION_AUDITS, {
    variables: { first: 50 },
    fetchPolicy: 'cache-and-network',
  });

  const audits = data?.moderationAudits ?? [];
  const selectedAudit = audits.find((audit) => audit.id === selectedAuditId);

  const searchTerm = normalizeAdminSearch(search);
  const visibleAudits = audits.filter((audit) => matchesAdminSearch(searchTerm,
    audit.id, audit.action, formatActor(audit.actorUser), audit.actorUser?.id, audit.actorUser?.role,
    audit.targetInquiry?.id, audit.targetComment?.id, audit.targetReport?.id,
    audit.targetReport?.inquiryId, audit.targetReport?.commentId, audit.targetUser?.id,
    formatTarget(audit), audit.summary, new Date(audit.createdAt).toLocaleDateString('es-AR'),
    new Date(audit.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
  ));

  if (loading && audits.length === 0) {
    return <p className="p-8 text-center text-sm text-slate-500">Cargando auditoría...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-sm text-red-600">Error: {error.message}</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Auditoría de moderación</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Últimas acciones administrativas y de moderación.</p>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/15"
        >
          Actualizar
        </button>
      </div>

      <AdminSearchInput label="Buscar en la auditoría" value={search} onChange={setSearch} />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/70">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Fecha</th>
                <th className="px-5 py-3">Acción</th>
                <th className="px-5 py-3">Moderador / actor</th>
                <th className="px-5 py-3">Objetivo</th>
                <th className="px-5 py-3">Resumen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {visibleAudits.map((audit) => (
                <tr key={audit.id} onClick={() => setSelectedAuditId(audit.id)}
                  className="cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="px-5 py-4 text-xs text-slate-500">
                    <p>{new Date(audit.createdAt).toLocaleDateString('es-AR')}</p>
                    <p>{new Date(audit.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}</p>
                    <p className="mt-1"><AdminIdBadge id={audit.id} /></p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {audit.action}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {formatActor(audit.actorUser)}
                    </p>
                    <p className="text-xs text-slate-400">{audit.actorUser?.role}</p>
                  </td>
                  <td className="max-w-xs px-5 py-4 text-sm text-slate-700 dark:text-slate-300">
                    <button type="button" onClick={(event) => {
                      event.stopPropagation();
                      setSelectedAuditId(audit.id);
                    }} className="block max-w-full truncate text-left font-semibold text-blue-700 hover:underline dark:text-blue-300">
                      {formatTarget(audit)}
                      <span className="sr-only"> · Inspeccionar registro {audit.id}</span>
                    </button>
                  </td>
                  <td className="max-w-sm px-5 py-4 text-sm text-slate-600 dark:text-slate-300">
                    <p className="line-clamp-2">{audit.summary}</p>
                  </td>
                </tr>
              ))}
              {visibleAudits.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-500">
                    {searchTerm ? 'No hay eventos que coincidan.' : 'Todavía no hay eventos de auditoría.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selectedAudit && <AuditInspection key={selectedAudit.id} audit={selectedAudit} onClose={() => setSelectedAuditId(null)} />}
    </section>
  );
};
