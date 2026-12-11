import React, { useMemo, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_COMMUNITY_REPORTS } from '../../data/graphql/queries/admin';
import { UPDATE_REPORT_STATUS } from '../../data/graphql/mutations/moderation';

// Tab moderacion -> separa reportes pendientes/historial y resuelve -> tabla
export const ModerationManagement = () => {
  const { data, loading, error, refetch } = useQuery(GET_COMMUNITY_REPORTS, {
    fetchPolicy: 'cache-and-network'
  });
  const reports = data?.communityReports ?? [];
  const [view, setView] = useState('pending'); // 'pending' | 'history'
  const [statusError, setStatusError] = useState(false);

  const pendingReports = useMemo(
    () => reports.filter((report) => report.status === 'Pending'),
    [reports]
  );
  
  const historyReports = useMemo(
    () => reports.filter((report) => report.status !== 'Pending'),
    [reports]
  );
  
  const [updateStatus, { loading: updating }] = useMutation(UPDATE_REPORT_STATUS, {
    refetchQueries: [{ query: GET_COMMUNITY_REPORTS }],
    awaitRefetchQueries: true
  });

  // Acción sobre el reporte -> guarda el estado y recarga la cola -> muestra fallos recuperables
  const handleStatusChange = async (reportId, status) => {
    setStatusError(false);
    try {
      await updateStatus({ variables: { reportId, status } });
    } catch {
      setStatusError(true);
    }
  };

  if (loading && reports.length === 0) {
    return <p className="p-8 text-center text-sm text-slate-500">Cargando reportes...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-sm text-red-600">Error: {error.message}</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Moderacion y reportes</h2>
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
          <button type="button" onClick={() => refetch()} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/15">
            Actualizar
          </button>
        </div>
      </div>

      {statusError && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          No se pudo confirmar el cambio de estado. Actualizá la cola y volvé a intentarlo.
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/70">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Publicacion</th>
                <th className="px-5 py-3">Razon</th>
                <th className="px-5 py-3">Reportado por</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {(view === 'pending' ? pendingReports : historyReports).map((report) => (
                <tr key={report.id}>
                  <td className="px-5 py-4">
                    {report.comment ? (
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                          Comentario
                        </span>
                        <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">
                          &ldquo;{report.comment.content}&rdquo;
                        </p>
                        <p className="text-xs text-slate-400">
                          en: {report.inquiry?.title || 'Publicación'} · autor: {report.comment.user?.firstName} {report.comment.user?.lastName}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:bg-white/10 dark:text-slate-300">
                          Publicación
                        </span>
                        <p className="mt-1 font-semibold text-slate-800 dark:text-slate-200">{report.inquiry?.title}</p>
                      </div>
                    )}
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
                      {report.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {view === 'pending' ? (
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusChange(report.id, 'Resolved')}
                          disabled={updating}
                          className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-100 disabled:opacity-50"
                        >
                          Resolver
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusChange(report.id, 'Rejected')}
                          disabled={updating}
                          className="rounded-lg bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                        >
                          Rechazar
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Procesado</span>
                    )}
                  </td>
                </tr>
              ))}
              {(view === 'pending' ? pendingReports : historyReports).length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-500">
                    No hay reportes en esta vista.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
