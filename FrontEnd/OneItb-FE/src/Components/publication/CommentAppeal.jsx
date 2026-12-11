import React, { useEffect, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { appealStatusLabels, SUBMIT_COMMENT_APPEAL, UPDATE_APPEALED_COMMENT } from '../../data/graphql/appeals';

// Comentario desactivado propio -> apela o reenvía texto según su estado -> seguimiento del autor
export const CommentAppeal = ({ comment, focused }) => {
  const cardRef = useRef(null);
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState('');
  const [content, setContent] = useState(comment.content);
  const [submitAppeal, appeal] = useMutation(SUBMIT_COMMENT_APPEAL);
  const [updateComment, update] = useMutation(UPDATE_APPEALED_COMMENT);
  const canEdit = comment.canAuthorEdit === true;
  const canAppeal = comment.appealCount === 0;
  const mutation = canEdit ? update : appeal;
  const value = canEdit ? content : reason;

  useEffect(() => {
    if (!focused) return;
    cardRef.current?.scrollIntoView({ block: 'center' });
    cardRef.current?.focus({ preventScroll: true });
  }, [focused]);

  // Motivo o texto -> persiste el cambio y conserva el borrador si falla -> tarjeta
  const submit = async (event) => {
    event.preventDefault();
    if (mutation.loading || !value.trim()) return;
    const commentId = comment.id;
    try {
      if (canEdit) {
        await updateComment({ variables: { commentId, content: value.trim() } });
      } else {
        await submitAppeal({ variables: { commentId, reason: value.trim() } });
        setShowReason(false);
      }
    } catch {
      // Apollo muestra el error junto al formulario.
    }
  };

  return (
    <article ref={cardRef} tabIndex={-1} className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-white/10">
      {!canEdit && <p className="whitespace-pre-wrap break-words text-sm">{comment.content}</p>}
      {comment.appealStatus && <p role="status">Apelación · {appealStatusLabels[comment.appealStatus] ?? comment.appealStatus}</p>}
      {comment.moderatorAppealMessage && <p className="whitespace-pre-wrap break-words text-sm">{comment.moderatorAppealMessage}</p>}
      {canAppeal && (
        <button type="button" aria-expanded={showReason} className="text-sm font-semibold underline"
          onClick={() => setShowReason((current) => !current)}>Apelar desactivación del comentario</button>
      )}
      {(canEdit || (canAppeal && showReason)) && (
        <form className="space-y-2" onSubmit={submit}>
          <label className="block text-sm font-semibold">
            {canEdit ? 'Contenido del comentario' : 'Motivo de la apelación'}
            <textarea required maxLength={1000} value={value}
              onChange={(event) => (canEdit ? setContent : setReason)(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 p-2 dark:border-slate-600 dark:bg-slate-950" />
          </label>
          <button type="submit" disabled={mutation.loading || !value.trim()}
            className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {canEdit ? 'Enviar cambios a moderación' : 'Enviar apelación'}
          </button>
          {mutation.error && <p role="alert" className="text-red-700 dark:text-red-300">{mutation.error.message}</p>}
        </form>
      )}
    </article>
  );
};
