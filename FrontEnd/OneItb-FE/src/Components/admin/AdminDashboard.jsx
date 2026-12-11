import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { UserManagement } from './UserManagement';
import { SubjectManagement } from './SubjectManagement';
import { CareerManagement } from './CareerManagement';
import { ModerationManagement } from './ModerationManagement';
import { PublicationManagement } from './PublicationManagement';
import { CommentManagement } from './CommentManagement';
import { ModerationAuditManagement } from './ModerationAuditManagement';
import { EmployerRequestManagement } from './EmployerRequestManagement';
import { EmployerOfferManagement } from './EmployerOfferManagement';

import { TicketManagement } from './TicketManagement';

const tabs = [
  { id: 'users', label: 'Usuarios', icon: 'fa-users', component: UserManagement },
  { id: 'careers', label: 'Carreras', icon: 'fa-graduation-cap', component: CareerManagement },
  { id: 'subjects', label: 'Materias', icon: 'fa-book-open', component: SubjectManagement },
  { id: 'publications', label: 'Publicaciones', icon: 'fa-newspaper', component: PublicationManagement },
  { id: 'comments', label: 'Comentarios', icon: 'fa-comments', component: CommentManagement },
  { id: 'moderation', label: 'Moderacion / Reportes', icon: 'fa-shield-halved', component: ModerationManagement },
  { id: 'audit', label: 'Auditoria', icon: 'fa-clipboard-list', component: ModerationAuditManagement },
  { id: 'employer-requests', label: 'Solicitudes de Empleadores', icon: 'fa-building-circle-check', component: EmployerRequestManagement },
  { id: 'job-offers', label: 'Ofertas laborales', icon: 'fa-briefcase', component: EmployerOfferManagement },
  { id: 'tickets', label: 'Tickets', icon: 'fa-ticket', component: TicketManagement },
];

// Ruta /admin -> elige las pestañas disponibles por rol -> panel operativo
export const AdminDashboard = () => {
  const { auth } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const isAdministrator = auth?.role === 'Administrador';
  const isModerator = auth?.role === 'Moderador';
  const visibleTabs = isAdministrator ? tabs : tabs.filter(({ id }) => ['users', 'publications', 'comments'].includes(id));
  const currentTab = visibleTabs.find((tab) => tab.id === activeTab) ?? visibleTabs[0];
  const ActiveComponent = currentTab.component;

  if (!isAdministrator && !isModerator) {
    return (
      <div className="mx-auto max-w-xl p-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <h1 className="text-lg font-bold text-red-700">Acceso restringido</h1>
          <p className="mt-2 text-sm text-red-600">Esta sección requiere el rol Administrador o Moderador.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-slate-900 dark:text-slate-100">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {isAdministrator ? 'Panel de administración' : 'Gestión de usuarios y publicaciones'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Gestión operativa de la comunidad OneITB.</p>
      </header>

      <nav className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 dark:border-white/10 dark:bg-slate-900/70" aria-label="Secciones administrativas">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={currentTab.id === tab.id ? 'true' : undefined}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              currentTab.id === tab.id
                ? 'bg-slate-900 text-white shadow-sm dark:bg-blue-600 dark:text-white dark:shadow-md dark:shadow-blue-600/30'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100'
            }`}
          >
            <i className={`fa-solid ${tab.icon}`} />
            {tab.label}
          </button>
        ))}
      </nav>

      <ActiveComponent key={`${auth.role}:${currentTab.id}`} />
    </div>
  );
};
