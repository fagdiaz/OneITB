import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { appealStatusLabels, SUBMIT_INQUIRY_APPEAL, UPDATE_APPEALED_INQUIRY } from '../../data/graphql/appeals';

const fieldClass = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-600 dark:bg-slate-950';
const buttonClass = 'rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50';

// Publicación propia desactivada -> registra la apelación o reenvía cambios -> estado para el autor
export const InquiryAppeal = ({ post }) => {
  const [showForm, setShowForm] = useState(false);
  const [reason, setReason] = useState('');
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);
  const [submitAppeal, appeal] = useMutation(SUBMIT_INQUIRY_APPEAL);
  const [updateInquiry, update] = useMutation(UPDATE_APPEALED_INQUIRY);
  const canEdit = post.canAuthorEdit === true;
  const canAppeal = post.appealCount === 0;
  const mutation = canEdit ? update : appeal;
  const ready = canEdit ? Boolean(title.trim() && content.trim()) : Boolean(reason.trim());

  // Formulario del autor -> persiste el motivo o el texto corregido -> publicación en Apollo
  const submit = async (event) => {
    event.preventDefault();
    if (mutation.loading || !ready || (!canEdit && !canAppeal)) return;
    const inquiryId = post.id;
    try {
      if (canEdit) {
        await updateInquiry({ variables: { inquiryId, title: title.trim(), content: content.trim() } });
      } else {
        await submitAppeal({ variables: { inquiryId, reason: reason.trim() } });
        setShowForm(false);
      }
    } catch {
      // Apollo muestra el error junto al formulario.
    }
  };

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 p-4 dark:border-white/10">
      <h2 className="font-semibold">Publicación desactivada</h2>
      {post.appealStatus && <p role="status">Apelación · {appealStatusLabels[post.appealStatus] ?? post.appealStatus}</p>}
      {post.moderatorAppealMessage && <p className="whitespace-pre-wrap break-words">{post.moderatorAppealMessage}</p>}
      {canAppeal && !canEdit && (
        <button type="button" className={buttonClass} aria-expanded={showForm} onClick={() => setShowForm((current) => !current)}>
          Apelar desactivación
        </button>
      )}
      {(canEdit || (canAppeal && showForm)) && (
        <form className="space-y-3" onSubmit={submit}>
          {canEdit ? (
            <>
              <label className="block">
                Título
                <input className={fieldClass} required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
              </label>
              <label className="block">
                Contenido
                <textarea className={fieldClass} required rows={6} maxLength={10000} value={content}
                  onChange={(event) => setContent(event.target.value)} />
              </label>
            </>
          ) : (
            <label className="block">
              Motivo de la apelación
              <textarea className={fieldClass} required maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} />
            </label>
          )}
          <button type="submit" className={buttonClass} disabled={!ready || mutation.loading}>
            {canEdit ? 'Enviar cambios a moderación' : 'Enviar apelación'}
          </button>
          {mutation.error && <p role="alert" className="text-red-700 dark:text-red-300">{mutation.error.message}</p>}
        </form>
      )}
    </section>
  );
};
