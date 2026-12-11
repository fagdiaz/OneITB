import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ModerationManagement } from '../admin/ModerationManagement';
import { ModerationAuditManagement } from '../admin/ModerationAuditManagement';
import { ModerationAppeals } from '../admin/ModerationAppeals';
import { UserManagement } from '../admin/UserManagement';
import { PublicationManagement } from '../admin/PublicationManagement';
import { CommentManagement } from '../admin/CommentManagement';
import { EmployerOfferManagement } from '../admin/EmployerOfferManagement';

const tabs = [
  { id: 'reports', label: 'Reportes', icon: 'fa-shield-halved', component: ModerationManagement },
  { id: 'appeals', label: 'Apelaciones', icon: 'fa-scale-balanced', component: ModerationAppeals },
  { id: 'audit', label: 'Auditoría', icon: 'fa-clipboard-list', component: ModerationAuditManagement },
  { id: 'users', label: 'Usuarios', icon: 'fa-users', component: UserManagement },
  { id: 'publications', label: 'Publicaciones', icon: 'fa-newspaper', component: PublicationManagement },
  { id: 'comments', label: 'Comentarios', icon: 'fa-comments', component: CommentManagement },
  { id: 'job-offers', label: 'Ofertas laborales', icon: 'fa-briefcase', component: EmployerOfferManagement },
];

// Ruta /moderacion -> valida el rol y alterna las secciones -> panel de moderación
export const ModerationDashboard = () => {
  const { auth } = useAuth();
  const [selectedTab, setActiveTab] = useState('reports');
  const [searchParams, setSearchParams] = useSearchParams();
  const reportId = searchParams.get('reportId');
  const activeTab = reportId ? 'reports' : selectedTab;
  const ActiveComponent = tabs.find((tab) => tab.id === activeTab)?.component ?? ModerationManagement;

  const isAuthorized = auth?.role === 'Moderador' || auth?.role === 'Administrador';

  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-xl p-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-500/20 dark:bg-red-500/10">
          <h1 className="text-lg font-bold text-red-700 dark:text-red-400">Acceso restringido</h1>
          <p className="mt-2 text-sm text-red-600 dark:text-red-300">
            Esta sección requiere el rol Moderador o Administrador.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-slate-900 dark:text-slate-100">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Panel de Moderación
        </h1>
      </header>

      <nav
        className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-slate-900/70"
        aria-label="Secciones de moderación"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={activeTab === tab.id ? 'true' : undefined}
            onClick={() => {
              setActiveTab(tab.id);
              if (reportId) {
                const next = new URLSearchParams(searchParams);
                next.delete('reportId');
                setSearchParams(next, { replace: true });
              }
            }}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-amber-600 text-white shadow-sm dark:bg-amber-500 dark:text-slate-950 dark:shadow-md'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100'
            }`}
          >
            <i aria-hidden="true" className={`fa-solid ${tab.icon}`} />
            {tab.label}
          </button>
        ))}
      </nav>

      <ActiveComponent key={`${auth.role}:${activeTab}:${reportId ?? ''}`}
        initialReportId={reportId} sortByReports={activeTab === 'users'} />
    </div>
  );
};
