import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Link } from 'react-router-dom';
import { GET_ADMIN_USERS, reportStatusLabels } from '../../data/graphql/queries/admin';
import { GET_CAREERS } from '../../data/graphql/queries/careers';
import { CREATE_STAFF_USER, SILENCE_USER, UNSILENCE_USER } from '../../data/graphql/mutations/admin';
import useAuth from '../../hooks/useAuth';
import { EditUserModal } from './EditUserModal';

import { AdminIdBadge, adminPersonName, AdminSearchInput, matchesAdminSearch, ModerationDetailModal, normalizeAdminSearch } from './PublicationManagement';

// Objeto usuario -> verifica rol Administrador protegido -> booleano
const isAdmin = (user) => user?.role === 'Administrador';

// Campo mutedUntil -> comprueba si silencio sigue vigente -> booleano
const isMuted = (user) => Boolean(user?.mutedUntil && new Date(user.mutedUntil) > new Date());

// Fecha fin silencio -> formatea dia y hora es-AR -> texto de badge
const formatMutedUntil = (value) => {
  if (!value) return 'Sin silencio';
  return new Date(value).toLocaleString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const staffField = 'mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-950';
const userNameCollator = new Intl.Collator('es-AR', { sensitivity: 'base' });
const reportTargetLabels = { Comment: 'Comentario', Publication: 'Publicación', User: 'Usuario' };

// Reportes del usuario -> muestra IDs y enlaza cada revisión -> detalle expandido de la fila
function ReceivedReportList({ reports }) {
  if (!reports.length) return <p className="text-sm text-slate-600 dark:text-slate-400">Sin reportes recibidos.</p>;

  return (
    <ul className="divide-y divide-slate-200 dark:divide-white/10">
      {reports.map((report) => (
        <li key={report.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
          <div className="min-w-0">
            <p className="break-all font-mono text-xs">ID {report.id}</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {reportTargetLabels[report.targetType] ?? 'Reporte'} · {reportStatusLabels.get(report.status) ?? 'Procesado'} ·{' '}
              {new Date(report.createdAt).toLocaleString('es-AR')}
            </p>
          </div>
          <Link to={`/moderacion?reportId=${encodeURIComponent(report.id)}`}
            aria-label={`Inspeccionar reporte ${report.id}`}
            className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:bg-blue-400/15 dark:text-blue-200">
            Inspeccionar
          </Link>
        </li>
      ))}
    </ul>
  );
}

// Formulario de alta -> recoge identidad, contraseña y carreras -> solicita la cuenta de personal
function CreateStaffDialog({ onClose, onCreated }) {
  const [roleName, setRoleName] = useState('Profesor');
  const [failure, setFailure] = useState('');
  const { data, loading: loadingCareers, error: careerError } = useQuery(GET_CAREERS, { skip: roleName !== 'Profesor' });
  const [createStaffUser, { loading: creating }] = useMutation(CREATE_STAFF_USER);

  // Datos del formulario -> ejecuta el alta y conserva el formulario si falla -> confirmación
  const createStaff = async (event) => {
    event.preventDefault();
    setFailure('');
    const fields = new FormData(event.currentTarget);
    const input = {
      name: fields.get('name'),
      lastName: fields.get('lastName'),
      email: fields.get('email'),
      password: fields.get('password'),
      roleName,
      careerIds: roleName === 'Profesor' ? fields.getAll('careerIds').map(Number) : null,
    };

    try {
      const { data: result } = await createStaffUser({ variables: { input } });
      if (result.createStaffUser.success) {
        onCreated(result.createStaffUser.message);
      } else {
        setFailure(result.createStaffUser.message);
      }
    } catch (error) {
      setFailure(error.message);
    }
  };

  return (
    <ModerationDetailModal isOpen title="Alta Profesor / Moderador" onClose={onClose} busy={creating}>
      <form onSubmit={createStaff} className="space-y-4 text-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Nombre<input className={staffField} name="name" autoComplete="off" required maxLength={100} /></label>
          <label>Apellido<input className={staffField} name="lastName" autoComplete="off" required maxLength={100} /></label>
          <label>Correo electrónico<input className={staffField} name="email" type="email" autoComplete="off" required maxLength={100} /></label>
          <label>Contraseña<input className={staffField} name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={64} /></label>
        </div>
        <label className="block">Rol
          <select className={staffField} value={roleName} onChange={(event) => setRoleName(event.target.value)}>
            <option>Profesor</option>
            <option>Moderador</option>
          </select>
        </label>
        {roleName === 'Profesor' && (
          <fieldset className="rounded-lg border border-slate-300 p-3 dark:border-slate-600">
            <legend className="px-1 font-medium">Carreras (opcional)</legend>
            {loadingCareers && <p role="status">Cargando carreras…</p>}
            {careerError && <p role="alert">No se pudieron cargar las carreras.</p>}
            <div className="grid gap-2 sm:grid-cols-2">
              {data?.careers?.map((career) => (
                <label key={career.id} className="flex items-start gap-2">
                  <input type="checkbox" name="careerIds" value={career.id} className="mt-1" />
                  {career.name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {failure && <p role="alert" className="text-red-600 dark:text-red-300">{failure}</p>}
        <button type="submit" disabled={creating}
          className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:opacity-50">
          {creating ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
    </ModerationDetailModal>
  );
}

// Tab usuarios -> lista cuentas y habilita las acciones por rol -> gestión de usuarios
export const UserManagement = ({ sortByReports = false }) => {
  const role = useAuth()?.auth?.role;
  const isAdministrator = role === 'Administrador';
  const isModerator = role === 'Moderador';
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [editingUserId, setEditingUserId] = useState(null);
  const [creatingStaff, setCreatingStaff] = useState(false);
  const [expandedUsers, setExpandedUsers] = useState(() => new Set());

  // Fila seleccionada -> alterna la apertura sin afectar las demás -> reportes visibles
  const toggleReports = (userId) => {
    setExpandedUsers((current) => {
      const next = new Set(current);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };
  
  const { data, loading, error, refetch } = useQuery(GET_ADMIN_USERS, {
    fetchPolicy: 'cache-and-network',
  });
  
  const [silenceUser, { loading: silencing }] = useMutation(SILENCE_USER);
  const [unsilenceUser, { loading: unsilencing }] = useMutation(UNSILENCE_USER);

  // Usuario seleccionado -> aplica 24 horas de silencio o quita el vigente -> recarga la tabla
  const toggleSilence = async (user) => {
    setFeedback(null);
    try {
      const userId = user.id;
      const muted = isMuted(user);
      const { data: result } = muted
        ? await unsilenceUser({ variables: { userId } })
        : await silenceUser({ variables: { userId, hours: 24 } });
      const outcome = muted ? result.unsilenceUser : result.silenceUser;
      setFeedback({ type: outcome.success ? 'success' : 'error', message: outcome.message });
      if (outcome.success) await refetch();
    } catch (failure) {
      setFeedback({ type: 'error', message: failure.message });
    }
  };

  // Alta confirmada -> cierra el formulario y recarga las cuentas -> resultado visible
  const handleStaffCreated = async (message) => {
    setCreatingStaff(false);
    setFeedback({ type: 'success', message });
    try {
      await refetch();
    } catch {
      setFeedback({ type: 'error', message: 'La cuenta se creó. Actualizá la lista para verla.' });
    }
  };

  const users = data?.users ?? [];
  const searchTerm = normalizeAdminSearch(search);
  const visibleUsers = users.filter((user) => matchesAdminSearch(searchTerm,
    user.id, adminPersonName(user), user.account?.email, user.role,
    isAdmin(user) ? 'Cuenta protegida' : null, user.isActive ? 'Activo' : 'Suspendido',
    `${user.totalPosts ?? 0} posts`, `${user.totalComments ?? 0} com.`,
    `${user.totalLikesReceived ?? 0} likes`, `${user.receivedReportsCount ?? 0} reportes`,
    isMuted(user) ? `Hasta ${formatMutedUntil(user.mutedUntil)}` : null,
  ) || user.receivedReportIds?.some((report) => matchesAdminSearch(searchTerm, report.id)));
  if (sortByReports || isModerator) {
    visibleUsers.sort((left, right) =>
      (right.receivedReportsCount ?? 0) - (left.receivedReportsCount ?? 0)
      || userNameCollator.compare(left.lastName ?? '', right.lastName ?? '')
      || userNameCollator.compare(left.firstName ?? '', right.firstName ?? ''),
    );
  }
  const editingUser = users.find((user) => user.id === editingUserId);

  if (loading && users.length === 0) {
    return <p className="p-8 text-center text-sm text-slate-500">Cargando usuarios...</p>;
  }

  if (error) {
    return <p className="p-8 text-center text-sm text-red-600">Error: {error.message}</p>;
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Usuarios</h2>
          <p className="text-sm text-slate-500">{isModerator ? 'Consulta de cuentas y silenciamientos.' : 'Gestión de cuentas, roles y silenciamientos.'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdministrator && (
            <button type="button" onClick={() => setCreatingStaff(true)}
              className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800">
              + Alta Profesor / Moderador
            </button>
          )}
          <button type="button" onClick={() => refetch()} className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/15">
            Actualizar
          </button>
        </div>
      </div>

      <AdminSearchInput label="Buscar usuarios" value={search} onChange={setSearch} />

      {feedback && (
        <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-4 py-3 text-sm ${
          feedback.type === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
            : 'border-red-200 bg-red-50 text-red-700'
        }`}>
          {feedback.message}
        </p>
      )}

      {isAdministrator && creatingStaff && (
        <CreateStaffDialog onClose={() => setCreatingStaff(false)} onCreated={handleStaffCreated} />
      )}

      {isAdministrator && editingUser && (
        <EditUserModal 
          user={editingUser} 
          onClose={() => setEditingUserId(null)}
          onFeedback={setFeedback} 
          onRefetch={refetch} 
        />
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/70">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Usuario</th>
                <th className="px-5 py-3">Rol</th>
                <th className="px-5 py-3">Estado</th>
                <th className="px-5 py-3">Actividad</th>
                <th className="px-5 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {visibleUsers.map((user) => {
                const protectedAdmin = isAdmin(user);
                const muted = isMuted(user);
                const reportsExpanded = expandedUsers.has(user.id);
                const reportsRowId = `received-reports-${user.id}`;
                const reportCount = user.receivedReportsCount ?? 0;
                return (
                  <React.Fragment key={user.id}>
                  <tr className={`transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04] ${protectedAdmin ? 'bg-blue-50/40 dark:bg-blue-500/10' : ''}`}>
                    <td className="px-5 py-4">
                      <Link to={`/profile/${user.id}`} className={`font-semibold hover:underline ${protectedAdmin ? 'text-blue-800 hover:text-blue-600 dark:text-blue-200' : 'text-slate-800 hover:text-blue-600 dark:text-slate-200 dark:hover:text-blue-300'}`}>
                        {user.firstName} {user.lastName}
                        {protectedAdmin && <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold uppercase text-blue-600 no-underline">admin</span>}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{user.account?.email}</p>
                      <p className="mt-1"><AdminIdBadge id={user.id} /></p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {user.role}
                      </span>
                      {protectedAdmin && <p className="mt-1 text-[11px] font-medium text-blue-600">Cuenta protegida</p>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        user.isActive ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border dark:border-emerald-500/30' : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300 dark:border dark:border-red-500/30'
                      }`}>
                        {user.isActive ? 'Activo' : 'Suspendido'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="grid grid-cols-2 gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>{user.totalPosts ?? 0} posts</span>
                        <span>{user.totalComments ?? 0} com.</span>
                        <span>{user.totalLikesReceived ?? 0} likes</span>
                        <button type="button" aria-expanded={reportsExpanded}
                          aria-controls={reportsExpanded ? reportsRowId : undefined}
                          onClick={() => toggleReports(user.id)}
                          className={`justify-self-start text-left font-semibold hover:underline ${reportCount > 0 ? 'text-red-700 dark:text-red-300' : 'text-slate-600 dark:text-slate-300'}`}>
                          {reportCount} {reportCount === 1 ? 'reporte' : 'reportes'}
                          <i aria-hidden="true" className={`ml-1 fa-solid ${reportsExpanded ? 'fa-chevron-up' : 'fa-chevron-down'}`} />
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col items-start gap-2">
                        {muted && (
                          <span className="text-[11px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            <i className="fa-solid fa-volume-xmark mr-1" />
                            Hasta {formatMutedUntil(user.mutedUntil)}
                          </span>
                        )}
                        {!protectedAdmin && (isModerator || (isAdministrator && muted)) && (
                          <button type="button" onClick={() => toggleSilence(user)} disabled={silencing || unsilencing}
                            className="rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 disabled:opacity-50">
                            {muted ? 'Quitar silencio' : 'Silenciar (24 h)'}
                          </button>
                        )}
                        {isAdministrator && (
                          <button
                            type="button"
                            onClick={() => setEditingUserId(user.id)}
                            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-blue-600 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-blue-300"
                          >
                            <i className="fa-solid fa-pen-to-square" />
                            Editar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {reportsExpanded && (
                    <tr id={reportsRowId} className="bg-slate-50 dark:bg-slate-950/50">
                      <td colSpan="5" className="px-5 py-3">
                        <p className="text-sm font-semibold">Reportes recibidos por {adminPersonName(user)}</p>
                        <ReceivedReportList reports={user.receivedReportIds ?? []} />
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                );
              })}
              {searchTerm && visibleUsers.length === 0 && (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-500">No hay resultados para esta búsqueda.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
