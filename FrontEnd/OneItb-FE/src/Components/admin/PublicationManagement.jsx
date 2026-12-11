import React, { useEffect, useId, useRef, useState } from 'react';
import { NetworkStatus, useApolloClient, useMutation, useQuery } from '@apollo/client';
import { SET_MODERATION_INQUIRY_VISIBILITY, SET_MODERATION_COMMENT_VISIBILITY } from '../../data/graphql/mutations/admin';
import { GET_MODERATION_INQUIRIES, GET_MODERATION_PUBLICATION } from '../../data/graphql/queries/admin';
import { RichPublicationText } from '../publication/RichPublicationText';
import { UserAvatar } from '../publication/UserAvatar';

// Campo visible -> normaliza acentos y mayúsculas -> texto de búsqueda
export const normalizeAdminSearch = (value) =>
  String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

// Término y campos -> comprueba coincidencias parciales -> visibilidad de la fila
export const matchesAdminSearch = (term, ...fields) =>
  !term || fields.some((field) => normalizeAdminSearch(field).includes(term));

// Etiqueta y búsqueda -> muestra el filtro accesible -> tabla o tarjetas
export const AdminSearchInput = ({ label, value, onChange, placeholder = 'ID o cualquier campo visible' }) => (
  <label className="mb-4 block max-w-md text-sm font-medium text-slate-700 dark:text-slate-200">
    {label}
    <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder}
      className="mt-1 block w-full rounded-lg border border-slate-400 px-3 py-2 dark:border-slate-500 dark:bg-slate-950"
    />
  </label>
);

// ID de la fila -> muestra una etiqueta compacta con el valor completo en title -> tabla o tarjeta
export const AdminIdBadge = ({ id }) => (
  <span title={String(id)} className="inline-block max-w-40 truncate whitespace-nowrap rounded bg-slate-100 px-2 py-0.5 align-middle font-mono text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
    ID {id}
  </span>
);

// Texto ingresado -> espera una pausa y recorta espacios -> término de búsqueda del servidor
export function useDebouncedAdminSearch(search) {
  const [searchTerm, setSearchTerm] = useState(null);
  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(search.trim() || null), 300);
    return () => clearTimeout(timer);
  }, [search]);
  return searchTerm;
}

// Usuario de la consulta -> combina los nombres disponibles -> nombre visible
export const adminPersonName = (person) =>
  [person?.firstName, person?.lastName].map((name) => name?.trim()).filter(Boolean).join(' ');

// UUID de publicacion -> recorta ultimos 6 caracteres -> badge identificador
export const shortId = (id) => `#${String(id ?? '').slice(-6).toUpperCase()}`;

export const moderationActionClass = 'rounded-lg px-3 py-1 text-xs font-semibold disabled:opacity-50';

// Estado de consulta -> renderiza carga o alertas de error -> lista moderacion
export const ModerationFeedback = ({ loading, loadingText, error, errorText, refetch, loadMoreError }) => (
  <>
    {loading && !error && <p role="status" className="text-sm text-slate-500 dark:text-slate-400">{loadingText}</p>}
    {error && (
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
        <p role="alert">{errorText}</p>
        <button type="button" className="font-semibold underline"
          onClick={() => { void refetch().catch(() => {}); }}>Reintentar</button>
      </div>
    )}
    {!error && loadMoreError && (
      <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
        No se pudo cargar la página siguiente. Reintentá sin perder los resultados visibles.
      </p>
    )}
  </>
);

// ID y conteo de reportes -> renderiza badges resumen -> tarjeta admin
export const ModerationItemBadges = ({ id, reportCount = 0 }) => (
  <div className="mt-2 flex flex-wrap gap-2">
    <AdminIdBadge id={id} />
    {reportCount > 0 && (
      <span className="rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-700 dark:bg-red-400/15 dark:text-red-200">
        {reportCount} reportes
      </span>
    )}
  </div>
);

// Paginacion cursor -> muestra boton cargar mas o reintento -> pie de lista
export const ModerationLoadMoreButton = ({
  hasNextPage,
  loadMore,
  loadingMore,
  loadMoreError,
  label = 'Cargar más publicaciones',
}) => {
  if (!hasNextPage) return null;
  return (
    <button
      type="button"
      onClick={loadMore}
      disabled={loadingMore}
      className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-blue-500/10 dark:hover:text-blue-200"
    >
      {loadingMore ? 'Cargando...' : loadMoreError ? 'Reintentar' : label}
    </button>
  );
};

// Elemento seleccionado -> monta el diálogo con foco modal -> detalle
export const ModerationDetailModal = ({ isOpen, ...props }) =>
  isOpen ? <ModerationDialog {...props} /> : null;

// Diálogo nativo -> confina el foco y permite cerrar con Escape -> devuelve el foco al disparador
function ModerationDialog({ onClose, title, subtitle, headerTag, busy, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
      className="m-auto max-h-[85vh] w-[min(94vw,42rem)] max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl backdrop:bg-slate-950/60 dark:border dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {headerTag && (
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">
                {headerTag}
              </p>
            )}
            <h3 id={titleId} className="text-xl font-bold text-slate-900 dark:text-white">{title}</h3>
            {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className={`${moderationActionClass} bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/20`}
          >
            Cerrar
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

// Item moderable -> renderiza tarjeta clickeable y desactivacion -> muro admin
export const ModerationArticleCard = ({
  id,
  reportCount,
  onClick,
  updating,
  isVisible,
  onToggle,
  children,
  meta,
}) => (
  <article
    className="rounded-xl border border-slate-100 bg-slate-50 p-4 transition hover:border-blue-200 hover:bg-blue-50/40 dark:border-white/10 dark:bg-slate-950/50 dark:hover:border-blue-300/20 dark:hover:bg-blue-500/10"
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <button type="button" onClick={onClick} className="block text-left hover:underline">
          {children}
        </button>
        <ModerationItemBadges id={id} reportCount={reportCount} />
        {meta && <p className="mt-2 text-xs text-slate-400">{meta}</p>}
      </div>
      <button
        type="button"
        disabled={updating}
        onClick={onToggle}
        className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
      >
        {isVisible ? 'Desactivar' : 'Reactivar'}
      </button>
    </div>
  </article>
);

const visibilityActions = {
  publication: { mutation: SET_MODERATION_INQUIRY_VISIBILITY, field: 'moderateInquiryVisibility', key: 'inquiryId' },
  comment: { mutation: SET_MODERATION_COMMENT_VISIBILITY, field: 'moderateCommentVisibility', key: 'commentId' },
};

// Estado persistido -> combina baja lógica y ocultamiento -> visibilidad del elemento
export const isModerationItemVisible = (item) => item.isActive && !item.isHiddenByModerator;

// Tipo y elemento -> aplica la visibilidad deseada y devuelve el resultado -> panel o modal
export function useModerationVisibility(type, reason) {
  const { mutation, field, key } = visibilityActions[type];
  const [mutate, { loading, error, reset }] = useMutation(mutation);

  const toggle = async (item, reportId) => {
    const isHidden = isModerationItemVisible(item);
    const { data } = await mutate({
      variables: {
        [key]: item.id,
        isHidden,
        reason,
        ...(!item.isActive && { reactivateInactive: true }),
        ...(isHidden && reportId && { reportId }),
      },
    });
    return data?.[field];
  };

  return { toggle, loading, error, reset };
}

const visibilityFilters = [
  { value: null, label: 'Todas' },
  { value: true, label: 'Activas' },
  { value: false, label: 'Desactivadas' },
];

// Consulta y filtro -> conserva la página visible y agrega resultados en orden -> lista administrativa
export function useModerationPage(query, visible, search) {
  const searchTerm = useDebouncedAdminSearch(search);
  const { data, loading, error, networkStatus, fetchMore, refetch, observable } = useQuery(query, {
    variables: { visible, searchTerm, after: null },
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
    notifyOnNetworkStatusChange: true,
  });
  const page = data?.page;
  const [loadMoreError, setLoadMoreError] = useState(null);

  // Cursor de la lista -> agrega la siguiente página si el filtro sigue vigente -> resultados visibles
  const loadMore = async () => {
    const after = page?.pageInfo?.endCursor;
    if (!after || loading) return;
    setLoadMoreError(null);
    const isCurrent = () => observable.variables.visible === visible && observable.variables.searchTerm === searchTerm;
    try {
      await fetchMore({
        variables: { after, visible, searchTerm },
        updateQuery(previous, { fetchMoreResult }) {
          if (!previous?.page || !fetchMoreResult?.page || !isCurrent()) return previous;
          const ids = new Set(previous.page.nodes.map(({ id }) => id));
          return {
            ...fetchMoreResult,
            page: {
              ...fetchMoreResult.page,
              nodes: [...previous.page.nodes, ...fetchMoreResult.page.nodes.filter(({ id }) => !ids.has(id))],
            },
          };
        },
      });
    } catch (failure) {
      if (isCurrent()) setLoadMoreError({ visible, searchTerm, failure });
    }
  };

  const total = data?.all?.totalCount ?? 0;
  const active = data?.active?.totalCount ?? 0;
  const loadingMore = networkStatus === NetworkStatus.fetchMore;

  return {
    items: page?.nodes ?? [],
    total,
    active,
    hasNextPage: !error && Boolean(page?.pageInfo?.hasNextPage),
    loading: loading && !loadingMore,
    loadingMore,
    error,
    loadMoreError: loadMoreError?.visible === visible && loadMoreError?.searchTerm === searchTerm
      ? loadMoreError.failure : null,
    loadMore,
    refetch,
  };
}

// Conteos del servidor -> muestra las tres opciones de visibilidad -> selección accesible
export function ModerationVisibilityFilters({ value, onChange, total, active }) {
  const counts = [total, active, total - active];
  return (
    <div role="group" aria-label="Estado del contenido" className="mb-4 flex flex-wrap gap-2">
      {visibilityFilters.map((filter, index) => (
        <button key={filter.label} type="button" aria-pressed={value === filter.value}
          onClick={() => onChange(filter.value)}
          className="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 aria-pressed:border-blue-700 aria-pressed:bg-blue-700 aria-pressed:text-white dark:border-white/20 dark:text-slate-200">
          {filter.label} ({counts[index]})
        </button>
      ))}
    </div>
  );
}

const visibilityButtonClass = `${moderationActionClass} bg-amber-50 text-amber-900 hover:bg-amber-100 dark:bg-amber-400/15 dark:text-amber-200 dark:hover:bg-amber-400/25`;

// Nombre, imagen y fecha -> muestra la cabecera de autor del muro -> publicación o comentario
function ModerationAuthor({ name, avatarUrl, date, size }) {
  const [firstName, ...lastName] = (name || 'Usuario').trim().split(/\s+/);
  return (
    <div className="flex items-center gap-3">
      <UserAvatar user={{ firstName, lastName: lastName.join(' '), avatarUrl }} size={size} />
      <div>
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{name}</p>
        {date && <time className="text-xs text-slate-600 dark:text-slate-400" dateTime={date}>
          {new Date(date).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })}
        </time>}
      </div>
    </div>
  );
}

// Publicación seleccionada -> carga el hilo y aplica la visibilidad auditada -> tarjeta de revisión
export function ReportedPublicationModal({
  inquiry, reportId, reportedCommentId, focusedCommentId = reportedCommentId, reportDetails,
  onClose, onVisibilityChange, onReportResolved, busy, children,
}) {
  const client = useApolloClient();
  const variables = { inquiryId: inquiry.id };
  const { data, loading, error, refetch } = useQuery(GET_MODERATION_PUBLICATION, {
    variables,
    fetchPolicy: 'cache-and-network',
  });
  const reportTarget = reportedCommentId ? 'comentario reportado' : 'publicación reportada';
  const reason = reportId ? `Revisión de ${reportTarget}.` : 'Revisión desde el panel de moderación.';
  const publicationAction = useModerationVisibility('publication', reason);
  const commentAction = useModerationVisibility('comment', reason);
  const reportedCommentRef = useRef(null);
  const post = data?.moderationPublication;
  const comments = post?.comments ?? [];
  const focusedComment = comments.find((comment) => comment.id === focusedCommentId);
  const highlightedId = reportedCommentId ? null : focusedComment?.id;
  const saving = publicationAction.loading || commentAction.loading;
  const disabled = busy || saving || loading;
  const actionError = publicationAction.error || commentAction.error;
  const [refreshError, setRefreshError] = useState(null);

  useEffect(() => {
    if (highlightedId) reportedCommentRef.current?.scrollIntoView?.({ block: 'center' });
  }, [highlightedId]);

  const commentGroups = new Map();
  const commentIds = new Set(comments.filter(({ id }) => id !== reportedCommentId).map(({ id }) => id));
  for (const comment of comments) {
    if (comment.id === reportedCommentId) continue;
    const parentId = commentIds.has(comment.parentCommentId) ? comment.parentCommentId : null;
    if (!commentGroups.has(parentId)) commentGroups.set(parentId, []);
    commentGroups.get(parentId).push(comment);
  }

  // Respuesta de moderación -> actualiza los dos indicadores del detalle y recarga la lista -> vista actual
  const toggleVisibility = async (target, isComment = false) => {
    publicationAction.reset();
    commentAction.reset();
    setRefreshError(null);
    let updated;
    const resolvesReport = reportId && isModerationItemVisible(target);
    try {
      updated = await (isComment ? commentAction : publicationAction).toggle(target, reportId);
    } catch {
      return;
    }
    if (!updated) return;
    const flags = { isActive: updated.isActive, isHiddenByModerator: updated.isHiddenByModerator };
    // El detalle usa tipos GraphQL propios, separados de las entidades de la mutación.
    client.cache.updateQuery({ query: GET_MODERATION_PUBLICATION, variables }, (current) => {
      if (!current?.moderationPublication) return current;
      const previous = current.moderationPublication;
      return {
        moderationPublication: isComment
          ? { ...previous, comments: previous.comments.map((comment) => comment.id === target.id ? { ...comment, ...flags } : comment) }
          : { ...previous, ...flags },
      };
    });
    if (resolvesReport) onReportResolved?.();
    onVisibilityChange?.()?.catch(setRefreshError);
  };

  const commentButton = (comment) => (
    <button type="button" onClick={() => toggleVisibility(comment, true)} disabled={disabled} className={visibilityButtonClass}>
      {isModerationItemVisible(comment) ? 'Desactivar comentario' : 'Reactivar comentario'}
    </button>
  );

  // Comentario -> muestra autor, texto y estado con la acción que corresponda -> tarjeta de revisión
  const renderCommentContent = (comment, reported) => (
    <>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <ModerationAuthor name={comment.authorName} avatarUrl={comment.authorAvatarUrl} date={comment.createdAt} size="sm" />
        {reported && commentButton(comment)}
      </div>
      <p className="whitespace-pre-wrap break-words text-sm"><RichPublicationText text={comment.content} /></p>
      <p className="text-xs text-slate-600 dark:text-slate-300">
        {comment.reactionCount} Me gusta · {isModerationItemVisible(comment) ? 'Activo' : 'Desactivado'}
      </p>
    </>
  );

  // Comentario de contexto -> agrupa las respuestas y acciones del explorador -> hilo de la publicación
  const renderComment = (comment) => {
    const highlighted = comment.id === highlightedId;
    const replies = commentGroups.get(comment.id);
    return (
      <li key={comment.id} ref={highlighted ? reportedCommentRef : null} className="scroll-m-4">
        <div className={`space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800 ${highlighted ? 'ring-2 ring-amber-500 dark:ring-amber-400' : ''}`}>
          {renderCommentContent(comment, false)}
          {!reportId && !highlighted && commentButton(comment)}
        </div>
        {replies && <ul className="ml-3 mt-3 space-y-3 border-l border-slate-200 pl-3 dark:border-white/15">{replies.map(renderComment)}</ul>}
      </li>
    );
  };

  return (
    <ModerationDetailModal isOpen title={post?.title ?? inquiry.title} onClose={onClose} busy={busy || saving}>
      <ModerationFeedback loading={loading && !post} loadingText="Cargando publicación…"
        error={error} errorText="No se pudo cargar la publicación." refetch={refetch} />
      {reportedCommentId && focusedComment && (
        <article className="mb-4 space-y-3 rounded-xl border border-amber-500 bg-amber-50 p-4 dark:bg-amber-400/10">
          <h4 className="text-sm font-semibold text-amber-900 dark:text-amber-200">Comentario reportado</h4>
          {renderCommentContent(focusedComment, true)}
        </article>
      )}
      {reportedCommentId && post && !focusedComment && <p className="mb-4 text-sm">El comentario reportado ya no está disponible.</p>}
      {reportDetails}
      {!loading && !error && !post && <p>La publicación ya no está disponible.</p>}
      {post && (
        <article className="space-y-4 rounded-2xl border border-slate-200 p-4 shadow-sm dark:border-white/15">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <ModerationAuthor name={post.authorName} avatarUrl={post.authorAvatarUrl} date={post.publishDate} />
            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold dark:bg-slate-800">
              {isModerationItemVisible(post) ? 'Activa' : 'Desactivada'}
            </span>
          </header>
          <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            <RichPublicationText text={post.content} />
          </div>
          <section className="space-y-3 border-t border-slate-200 pt-3 dark:border-white/15">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-800 dark:bg-blue-500/15 dark:text-blue-200">
                {post.reactionCount} Me gusta
              </span>
              <h4 className="font-semibold">Comentarios ({comments.length})</h4>
            </div>
            {commentIds.size === 0 ? <p className="text-sm">{reportedCommentId ? 'Sin otros comentarios.' : 'Sin comentarios.'}</p> : (
              <ul className="space-y-3">{commentGroups.get(null)?.map(renderComment)}</ul>
            )}
          </section>
        </article>
      )}
      {(actionError || refreshError) && (
        <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-300">{(actionError || refreshError).message}</p>
      )}
      <div className="sticky bottom-0 mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white py-3 dark:border-white/15 dark:bg-slate-900">
        {post && !reportedCommentId && (
          <button type="button" onClick={() => toggleVisibility(post)} disabled={disabled} className={visibilityButtonClass}>
            {isModerationItemVisible(post) ? 'Desactivar publicación' : 'Reactivar publicación'}
          </button>
        )}
        {highlightedId && commentButton(focusedComment)}
        {typeof children === 'function' ? children(saving) : children}
      </div>
    </ModerationDetailModal>
  );
}

// Visibilidad y búsqueda -> solicita publicaciones según el rol autenticado -> panel de moderación
export function PublicationManagement() {
  const [search, setSearch] = useState('');
  const [visible, setVisible] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const page = useModerationPage(GET_MODERATION_INQUIRIES, visible, search);
  const action = useModerationVisibility('publication', 'Revisión desde el panel de moderación.');
  const [refreshError, setRefreshError] = useState(null);

  // Acción administrativa -> aplica la visibilidad y actualiza los conteos -> lista
  const toggleStatus = async (post) => {
    setRefreshError(null);
    try {
      await action.toggle(post);
      await page.refetch();
    } catch (failure) {
      setRefreshError(failure);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
      <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Publicaciones</h2>
      <AdminSearchInput label="Buscar publicaciones" placeholder="ID, título, contenido o autor" value={search} onChange={setSearch} />
      <ModerationVisibilityFilters value={visible} onChange={setVisible} total={page.total} active={page.active} />
      <ModerationFeedback {...page} loadingText="Cargando publicaciones…" errorText="No se pudieron cargar las publicaciones." />
      {refreshError && <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-300">No se pudo actualizar el estado de la publicación.</p>}
      <div className="space-y-3">
        {!page.loading && !page.error && page.items.length === 0 && (
          <p className="text-sm text-slate-500">No hay publicaciones que coincidan.</p>
        )}
        {page.items.map((post) => (
          <ModerationArticleCard key={post.id} id={post.id} reportCount={post.reportCount}
            onClick={() => setSelectedPost(post)}
            updating={action.loading || page.loading || page.loadingMore}
            isVisible={isModerationItemVisible(post)}
            onToggle={() => toggleStatus(post)}
            meta={`${adminPersonName(post.user)} · ${new Date(post.publishDate).toLocaleDateString('es-AR')}`}>
            <span className="block text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-400">{post.subject?.name}</span>
            <span className="block font-semibold text-slate-900 dark:text-white">{post.title}</span>
            <span className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{post.content}</span>
          </ModerationArticleCard>
        ))}
      </div>
      <ModerationLoadMoreButton {...page} />
      {selectedPost && <ReportedPublicationModal inquiry={selectedPost}
        onVisibilityChange={() => page.refetch()} onClose={() => setSelectedPost(null)} />}
    </section>
  );
}
