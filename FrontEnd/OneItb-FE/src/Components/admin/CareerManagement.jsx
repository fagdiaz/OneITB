import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { GET_ADMIN_CAREERS, GET_CAREERS } from '../../data/graphql/queries/careers';
import { SAVE_CAREER, SET_CAREER_STATUS } from '../../data/graphql/mutations/careers';

import { AdminIdBadge, AdminSearchInput, matchesAdminSearch, normalizeAdminSearch } from './PublicationManagement';

const emptyForm = { id: null, name: '', code: '' };
const refreshCatalogs = { refetchQueries: [GET_ADMIN_CAREERS, GET_CAREERS], awaitRefetchQueries: true };

// Pestaña Carreras -> carga el catálogo y permite alta, edición y cambio de estado -> panel administrativo
export const CareerManagement = () => {
  const { data, loading, error, refetch } = useQuery(GET_ADMIN_CAREERS, { fetchPolicy: 'cache-and-network' });
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saveCareer, { loading: saving }] = useMutation(SAVE_CAREER, refreshCatalogs);
  const [setCareerStatus, { loading: changingStatus }] = useMutation(SET_CAREER_STATUS, refreshCatalogs);
  const busy = saving || changingStatus;
  const careers = data?.adminCareers ?? [];

  const searchTerm = normalizeAdminSearch(search);
  const visibleCareers = careers.filter((career) => matchesAdminSearch(searchTerm,
    career.id, career.name, career.code || '—', career.isActive ? 'Activa' : 'Inactiva',
  ));

  // Formulario de carrera -> guarda nombre y código y actualiza el catálogo -> confirmación o error
  const submitCareer = async (event) => {
    event.preventDefault();
    setFeedback(null);
    try {
      await saveCareer({ variables: { id: form.id, name: form.name.trim(), code: form.code.trim() } });
      setForm(null);
      setFeedback({ message: 'Carrera guardada.', error: false });
    } catch (saveError) {
      setFeedback({ message: saveError.message, error: true });
    }
  };

  // Fila de carrera -> solicita el estado opuesto al actual -> catálogo actualizado o error
  const changeStatus = async (career) => {
    setFeedback(null);
    try {
      await setCareerStatus({ variables: { id: career.id, isActive: !career.isActive } });
      setFeedback({ message: career.isActive ? 'Carrera desactivada.' : 'Carrera activada.', error: false });
    } catch (statusError) {
      setFeedback({ message: statusError.message, error: true });
    }
  };

  // Nueva carrera o edición -> prepara campos e invalida feedback anterior -> formulario
  const openForm = (career) => {
    setFeedback(null);
    setForm({ id: career.id, name: career.name, code: career.code });
  };

  if (loading && !data) return <p role="status">Cargando carreras...</p>;
  if (error) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-red-700 dark:text-red-300">No se pudo cargar el catálogo de carreras.</p>
        <button type="button" onClick={() => void refetch().catch(() => {})} className="font-semibold underline">
          Volver a intentar
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Carreras</h2>
        <button
          type="button"
          onClick={() => openForm(emptyForm)}
          disabled={busy}
          className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          Nueva carrera
        </button>
      </div>

      <AdminSearchInput label="Buscar carreras" value={search} onChange={setSearch} />

      {feedback && (
        <p role={feedback.error ? 'alert' : 'status'} className={feedback.error ? 'text-red-700 dark:text-red-300' : 'text-emerald-700 dark:text-emerald-300'}>
          {feedback.message}
        </p>
      )}

      {form && (
        <form
          aria-label={form.id ? 'Editar carrera' : 'Crear carrera'}
          onSubmit={submitCareer}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900/70"
        >
          <label className="block flex-1 space-y-1 text-sm font-medium">
            Nombre
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              maxLength={150}
              required
              disabled={busy}
              className="w-full rounded-lg border border-slate-400 px-3 py-2 dark:border-slate-500 dark:bg-slate-950"
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            Código
            <input
              value={form.code}
              onChange={(event) => setForm({ ...form, code: event.target.value })}
              maxLength={20}
              required
              disabled={busy}
              className="block rounded-lg border border-slate-400 px-3 py-2 uppercase dark:border-slate-500 dark:bg-slate-950"
            />
          </label>
          <button type="button" onClick={() => setForm(null)} disabled={busy} className="rounded-lg px-3 py-2 text-sm font-semibold">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={busy || !form.name.trim() || !form.code.trim()}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar carrera'}
          </button>
        </form>
      )}

      {careers.length === 0 ? <p>No hay carreras registradas.</p> : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/70">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-950/70">
              <tr>
                <th scope="col" className="px-4 py-3">ID</th>
                <th scope="col" className="px-4 py-3">Código</th>
                <th scope="col" className="px-4 py-3">Nombre</th>
                <th scope="col" className="px-4 py-3">Estado</th>
                <th scope="col" className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
              {visibleCareers.map((career) => (
                <tr key={career.id}>
                  <td className="px-4 py-3"><AdminIdBadge id={career.id} /></td>
                  <td className="px-4 py-3 font-semibold">{career.code || '—'}</td>
                  <td className="px-4 py-3">{career.name}</td>
                  <td className="px-4 py-3">{career.isActive ? 'Activa' : 'Inactiva'}</td>
                  <td className="space-x-2 whitespace-nowrap px-4 py-3 text-right">
                    <button type="button" onClick={() => openForm(career)} disabled={busy} className="px-1 py-1 font-semibold underline">
                      Editar
                    </button>
                    <button type="button" onClick={() => changeStatus(career)} disabled={busy} className="px-1 py-1 font-semibold underline">
                      {career.isActive ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
              {searchTerm && visibleCareers.length === 0 && (
                <tr><td colSpan="5" className="px-5 py-8 text-center text-sm text-slate-500">No hay resultados para esta búsqueda.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
