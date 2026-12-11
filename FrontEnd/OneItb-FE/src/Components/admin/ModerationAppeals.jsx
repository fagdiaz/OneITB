import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import {
  appealStatusLabels, MODERATION_APPEALS, MODERATION_COMMENT_APPEALS,
  RESPOND_TO_COMMENT_APPEAL, RESPOND_TO_INQUIRY_APPEAL,
} from '../../data/graphql/appeals';

const buttonClass = 'rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50 dark:border-white/20';
const openStatuses = ['Pending', 'EditEnabled', 'Resubmitted'];
const actions = [
  ['EnableEdit', 'Habilitar edición'],
  ['Reactivate', 'Reactivar'],
  ['KeepDeactivated', 'Mantener desactivado'],
];

// Apelación abierta -> envía la decisión y el mensaje -> estado actualizado en Apollo
const AppealActions = ({ appeal, isComment }) => {
  const [message, setMessage] = useState('');
  const [respond, { loading, error }] = useMutation(isComment ? RESPOND_TO_COMMENT_APPEAL : RESPOND_TO_INQUIRY_APPEAL);

  // Decisión de moderación -> aplica el cambio y conserva el borrador si falla -> tarjeta
  const submit = async (action) => {
    try {
      const idField = isComment ? 'commentId' : 'inquiryId';
      await respond({ variables: { [idField]: appeal.id, action, moderatorMessage: message.trim() || null } });
      setMessage('');
    } catch {
      // Apollo muestra el error junto a las acciones.
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold">
        Mensaje de moderación (opcional)
        <textarea maxLength={1000} value={message} onChange={(event) => setMessage(event.target.value)}
          className="mt-1 block w-full rounded-lg border border-slate-300 p-2 dark:border-slate-600 dark:bg-slate-950" />
      </label>
      <div className="flex flex-wrap gap-2">
        {actions.map(([action, label]) => (
          <button key={action} type="button" className={buttonClass}
            disabled={loading || (action === 'EnableEdit' && appeal.appealStatus === 'EditEnabled')}
            onClick={() => submit(action)}>{label}</button>
        ))}
      </div>
      {error && <p role="alert" className="text-red-700 dark:text-red-300">{error.message}</p>}
    </div>
  );
};

// Consulta de apelaciones -> presenta estados y acciones por tipo -> sección de moderación
const AppealsSection = ({ query, field, heading, isComment = false }) => {
  const { data, loading, error } = useQuery(query, { fetchPolicy: 'network-only' });
  const appeals = data?.[field] ?? [];

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-bold">{heading}</h2>
      {loading && <p role="status">Cargando apelaciones…</p>}
      {error && <p role="alert">{error.message}</p>}
      {!loading && !error && appeals.length === 0 && <p>Todavía no hay apelaciones.</p>}
      {appeals.map((appeal) => (
        <article key={appeal.id} className="space-y-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900">
          {isComment
            ? <p className="whitespace-pre-wrap break-words font-semibold">{appeal.content}</p>
            : <h3 className="break-words font-semibold">{appeal.title}</h3>}
          <p className="text-sm"><span className="break-all font-mono text-xs">ID {appeal.id}</span> {appeal.user?.fullName}</p>
          <p className="text-sm font-semibold">{appealStatusLabels[appeal.appealStatus] ?? appeal.appealStatus}</p>
          <p className="whitespace-pre-wrap break-words text-sm">{appeal.appealReason}</p>
          {appeal.moderatorAppealMessage && <p className="whitespace-pre-wrap break-words text-sm">{appeal.moderatorAppealMessage}</p>}
          {openStatuses.includes(appeal.appealStatus) && <AppealActions appeal={appeal} isComment={isComment} />}
        </article>
      ))}
    </section>
  );
};

export const ModerationAppeals = () => (
  <div className="space-y-6">
    <AppealsSection query={MODERATION_APPEALS} field="moderationAppeals" heading="Apelaciones de publicaciones" />
    <AppealsSection query={MODERATION_COMMENT_APPEALS} field="moderationCommentAppeals" heading="Apelaciones de comentarios" isComment />
  </div>
);
