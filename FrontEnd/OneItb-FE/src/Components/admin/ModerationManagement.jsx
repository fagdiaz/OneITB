import React, { useMemo, useState } from 'react';
import { useApolloClient, useQuery, useMutation } from '@apollo/client';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { GET_COMMUNITY_REPORTS, reportStatusLabels } from '../../data/graphql/queries/admin';
import { UPDATE_REPORT_STATUS } from '../../data/graphql/mutations/moderation';

import {
  AdminIdBadge, adminPersonName, AdminSearchInput, matchesAdminSearch, moderationActionClass,
  ModerationDetailModal, normalizeAdminSearch, ReportedPublicationModal,
} from './PublicationManagement';

// Reporte en revisión -> muestra las dos decisiones posibles -> estado de la cola
function ReportActions({ report, onChange, disabled }) {
  return (
    <div className="flex justify-end gap-2">
      <button type="button" onClick={() => onChange(report.id, 'Resolved')} disabled={disabled}
        className={`${moderationActionClass} bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-400/15 dark:text-emerald-200 dark:hover:bg-emerald-400/25`}>
        Resolver
      </button>
      <button type="button" onClick={() => onChange(report.id, 'Rejected')} disabled={disabled}
        className={`${moderationActionClass} bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-400/15 dark:text-red-200 dark:hover:bg-red-400/25`}>
        Rechazar
      </button>
    </div>
  );
}

const statusErrorMessage = 'No se pudo confirmar el cambio de estado. Actualizá la cola y volvé a intentarlo.';

// Reporte seleccionado -> muestra la evidencia y permite guardar otra decisión -> diálogo de revisión
function ReportReview({ report, updating, statusError, onChange, onResolved, onClose }) {
  const details = (
    <div className="mb-4 space-y-1 text-sm">
      <p><AdminIdBadge id={report.id} /> · {reportStatusLabels.get(report.status) ?? 'Procesado'}</p>
      <p className="whitespace-pre-wrap break-words"><strong>Motivo del reporte</strong> · {report.reason}</p>
    </div>
  );

  if (!report.inquiry) {
    return (
      <ModerationDetailModal isOpen title="Revisión del reporte" busy={updating} onClose={onClose}>
        {details}
        <p className="mb-4 text-sm">El contenido reportado no está disponible.</p>
        <ReportActions report={report} onChange={onChange} disabled={updating} />
        {statusError && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{statusErrorMessage}</p>}
      </ModerationDetailModal>
    );
  }

  return (
    <ReportedPublicationModal inquiry={report.inquiry} reportId={report.id} reportedCommentId={report.commentId}
      reportDetails={details} busy={updating} onClose={onClose} onReportResolved={onResolved}>
      {(saving) => (
        <>
          <ReportActions report={report} onChange={onChange} disabled={updating || saving} />
          {statusError && <p role="alert" className="w-full text-sm text-red-700 dark:text-red-300">{statusErrorMessage}</p>}
        </>
      )}
    </ReportedPublicationModal>
  );
}

// Tab moderación -> ordena reportes pendientes e historial y abre el detalle -> cola
export const ModerationManagement = ({ initialReportId = null }) => {
  const client = useApolloClient();
  const isModerator = useAuth()?.auth?.role === 'Moderador';
  const { data, loading, error, refetch } = useQuery(GET_COMMUNITY_REPORTS, {
    fetchPolicy: 'cache-and-network'
  });
  const reports = data?.communityReports ?? [];
  const [search, setSearch] = useState(initialReportId ?? '');
  const [selectedView, setView] = useState(null);
  const [statusError, setStatusError] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(initialReportId);
  const selectedReport = reports.find((report) => report.id === selectedReportId);
  const linkedReport = reports.find((report) => report.id === initialReportId);
  const view = selectedView ?? (linkedReport && linkedReport.status !== 'Pending' ? 'history' : 'pending');

  const pendingReports = useMemo(
    () => reports.filter((report) => report.status === 'Pending'),
    [reports]
  );
  
  const historyReports = useMemo(
    () => reports.filter((report) => report.status !== 'Pending'),
    [reports]
  );
  
  const activeReports = view === 'pending' ? pendingReports : historyReports;
  const reportCounts = new Map();
  for (const report of activeReports) {
    const targetId = report.commentId ?? report.inquiry?.id ?? report.id;
    reportCounts.set(targetId, (reportCounts.get(targetId) ?? 0) + 1);
  }
  const searchTerm = normalizeAdminSearch(search);
  const visibleReports = activeReports.filter((report) =>
    matchesAdminSearch(searchTerm,
      report.id, report.commentId ? 'Comentario' : 'Publicación', report.inquiry?.title || 'Publicación',
      report.comment?.content, adminPersonName(report.comment?.user), report.reason,
      reportStatusLabels.get(report.status), report.status,
      adminPersonName(report.reporter), new Date(report.createdAt).toLocaleDateString('es-AR'),
      new Date(report.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }),
    ),
  ).sort((left, right) =>
    reportCounts.get(right.commentId ?? right.inquiry?.id ?? right.id) -
    reportCounts.get(left.commentId ?? left.inquiry?.id ?? left.id),
  );

  const [updateStatus, { loading: updating }] = useMutation(UPDATE_REPORT_STATUS);

  // Reporte y estado confirmados -> actualiza la cola local y cierra la revisión -> listado
  const applyStatus = (reportId, status) => {
    client.cache.updateQuery({ query: GET_COMMUNITY_REPORTS }, (current) => current && ({
      communityReports: current.communityReports.map((report) =>
        report.id === reportId ? { ...report, status } : report),
    }));
    setSelectedReportId(null);
  };

  // Decisión del moderador -> guarda el estado o informa el fallo -> cola de reportes
  const handleStatusChange = async (reportId, status) => {
    setStatusError(false);
    try {
      const { data: result } = await updateStatus({ variables: { reportId, status } });
      if (result?.updateReportStatus) applyStatus(reportId, result.updateReportStatus.status);
      else setStatusError(true);
    } catch {
      setStatusError(true);
    }
  };

  // ID de la fila -> limpia el error anterior y abre el reporte -> diálogo de revisión
  const openReport = (reportId) => {
    setStatusError(false);
    setSelectedReportId(reportId);
  };

  const managementLink = isModerator && (
    <Link to="/admin" className="inline-block text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300">
      Gestionar usuarios y publicaciones
    </Link>
  );
  if ((loading && reports.length === 0) || error) {
    return (
      <section>
        {managementLink}
        {error
          ? <p role="alert" className="p-8 text-center text-sm text-red-600">Error: {error.message}</p>
          : <p role="status" className="p-8 text-center text-sm text-slate-500">Cargando reportes...</p>}
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Moderación y reportes</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {pendingReports.length} reportes pendientes, {historyReports.length} en historial.
          </p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-950/60">
            <button
              type="button"
              onClick={() => setView('pending')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === 'pending' ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Pendientes
            </button>
            <button
              type="button"
              onClick={() => setView('history')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                view === 'history' ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              Historial
            </button>
          </div>
        <button type="button" onClick={() => refetch()} disabled={updating} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/15 disabled:opacity-50">
            Actualizar
          </button>
        </div>
      </div>

      {managementLink}
      <AdminSearchInput label="Buscar reportes" value={search} onChange={setSearch} />

      {statusError && !selectedReport && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">{statusErrorMessage}</p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/70">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Contenido</th>
                <th className="px-5 py-3">Motivo</th>
                <th className="px-5 py-3">Reportado por</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {visibleReports.map((report) => (
                <tr key={report.id}>
                  <td className="px-5 py-4">
                    {report.commentId ? (
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                          Comentario
                        </span>
                        {report.inquiry ? (
                          <button type="button"
                            className="mt-1 block text-left font-semibold text-blue-700 hover:underline dark:text-blue-300"
                            onClick={() => openReport(report.id)}>
                            {report.comment?.content || 'Ver comentario reportado'}
                          </button>
                        ) : <p className="mt-1">Comentario no disponible</p>}
                        <p className="text-xs text-slate-400">
                          en: {report.inquiry?.title || 'Publicación'} · autor: {adminPersonName(report.comment?.user)}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          Publicación
                        </span>
                        {report.inquiry && (
                          <button type="button"
                            className="mt-1 block text-left font-semibold text-blue-700 hover:underline dark:text-blue-300"
                            onClick={() => openReport(report.id)}>
                            {report.inquiry.title}
                          </button>
                        )}
                      </div>
                    )}
                    <p className="mt-2"><AdminIdBadge id={report.id} /></p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-slate-700 dark:text-slate-300">{report.reason}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-xs text-slate-800 dark:text-slate-200">{report.reporter?.firstName} {report.reporter?.lastName}</p>
                    <p className="text-[11px] text-slate-400">{new Date(report.createdAt).toLocaleDateString('es-AR')} {new Date(report.createdAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      report.status === 'Pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 dark:border dark:border-amber-500/30' :
                      report.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border dark:border-emerald-500/30' :
                      'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300 dark:border dark:border-red-500/30'
                    }`}>
                      {reportStatusLabels.get(report.status) ?? 'Procesado'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {report.status === 'Pending' ? (
                      <ReportActions report={report} onChange={handleStatusChange} disabled={updating} />
                    ) : (
                      <button type="button" disabled={updating} onClick={() => openReport(report.id)}
                        className={`${moderationActionClass} bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-400/15 dark:text-blue-200 dark:hover:bg-blue-400/25`}>
                        Reevaluar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {visibleReports.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-500">
                    {searchTerm ? 'No hay reportes que coincidan.' : 'No hay reportes en esta vista.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selectedReport && (
        <ReportReview key={selectedReport.id} report={selectedReport} updating={updating} statusError={statusError}
          onChange={handleStatusChange} onResolved={() => applyStatus(selectedReport.id, 'Resolved')}
          onClose={() => { setSelectedReportId(null); setStatusError(false); }} />
      )}
    </section>
  );
};
