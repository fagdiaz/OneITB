import React, { useId } from 'react';

export const CAREERS_REQUIRED = 'Debés seleccionar al menos una carrera.';

// Catálogo activo -> valida y presenta las opciones seleccionadas -> IDs de la oferta
export const OfferCareerFields = ({ catalog, selected, onChange, disabled }) => {
  const { data, loading, error } = catalog;
  const messageId = useId();
  const careers = data?.careers ?? [];
  const invalid = !selected.some((id) => careers.some((career) => career.id === id));

  return (
    <fieldset disabled={disabled || loading || Boolean(error)} aria-describedby={invalid ? messageId : undefined}
      className="space-y-2 rounded-xl border border-slate-200 p-3 dark:border-white/10">
      <legend className="px-1 text-sm font-semibold">Carreras destinatarias</legend>
      {loading && <p role="status">Cargando carreras…</p>}
      {error && <p role="alert">No se pudieron cargar las carreras.</p>}
      {careers.map(({ id, name }) => (
        <label key={id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={selected.includes(id)} onChange={(event) => {
            const activeSelection = selected.filter((value) => careers.some((career) => career.id === value));
            onChange(event.target.checked ? [...activeSelection, id] : activeSelection.filter((value) => value !== id));
          }} />
          {name}
        </label>
      ))}
      {invalid && <p id={messageId} className="text-sm text-red-700 dark:text-red-300">{CAREERS_REQUIRED}</p>}
    </fieldset>
  );
};

// Oferta -> presenta prioridad y carreras destinatarias -> etiquetas de la tarjeta
export const OfferBadges = ({ offer }) => (
  <div className="flex flex-wrap gap-2">
    {offer.isHighPriority === true && (
      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-900 dark:text-amber-100">Destacada</span>
    )}
    {offer.targetCareers?.map(({ career }) => career && (
      <span key={career.id} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">
        {career.name}
      </span>
    ))}
  </div>
);
