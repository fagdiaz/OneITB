import React, { useState } from 'react';
import { GET_MODERATION_COMMENTS } from '../../data/graphql/queries/admin';
import {
  AdminSearchInput,
  adminPersonName,
  isModerationItemVisible,
  ModerationArticleCard,
  ModerationFeedback,
  ModerationLoadMoreButton,
  ModerationVisibilityFilters,
  ReportedPublicationModal,
  useModerationPage,
  useModerationVisibility,
} from './PublicationManagement';

// Visibilidad y búsqueda -> muestra respuestas con su estado real -> panel administrativo
export const CommentManagement = () => {
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(null);
  const [selected, setSelected] = useState(null);
  const [refreshError, setRefreshError] = useState(null);
  const page = useModerationPage(GET_MODERATION_COMMENTS, visible, search);
  const action = useModerationVisibility('comment', 'Revisión desde el panel de moderación.');

  // Acción administrativa -> aplica la visibilidad y actualiza los conteos -> lista
  const toggleStatus = async (comment) => {
    setRefreshError(null);
    try {
      await action.toggle(comment);
      await page.refetch();
    } catch (failure) {
      setRefreshError(failure);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Comentarios</h2>
      <AdminSearchInput label="Buscar comentarios" placeholder="ID, contenido, publicación o autor" value={search} onChange={setSearch} />
      <ModerationVisibilityFilters value={visible} onChange={setVisible} total={page.total} active={page.active} />
      <ModerationFeedback {...page} loadingText="Cargando comentarios…" errorText="No se pudieron cargar los comentarios." />
      {refreshError && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-300">No se pudo actualizar el estado del comentario.</p>}
      <div className="space-y-3">
        {!page.loading && !page.error && page.items.length === 0 && (
          <p className="text-sm text-slate-500">No hay comentarios que coincidan.</p>
        )}
        {page.items.map((comment) => (
          <ModerationArticleCard key={comment.id} id={comment.id} reportCount={comment.reportCount}
            onClick={() => setSelected(comment)}
            updating={action.loading || page.loading || page.loadingMore}
            isVisible={isModerationItemVisible(comment)}
            onToggle={() => toggleStatus(comment)}
            meta={`${adminPersonName(comment.user)} · ${new Date(comment.createdAt).toLocaleDateString('es-AR')}`}>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">{comment.inquiry?.title}</span>
            <span className="mt-1 block text-sm text-slate-700 dark:text-slate-300">{comment.content}</span>
          </ModerationArticleCard>
        ))}
      </div>
      <ModerationLoadMoreButton {...page} label="Cargar más comentarios" />
      {selected?.inquiry && <ReportedPublicationModal inquiry={selected.inquiry} focusedCommentId={selected.id}
        onVisibilityChange={() => page.refetch()} onClose={() => setSelected(null)} />}
    </section>
  );
};
