import React, { useEffect, useMemo, useRef, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ReportModal } from '../moderation/ReportModal';
import { CommentThread, DeactivatedComments } from './CommentThread';
import MediaComponent from './MediaComponent';
import { AttachmentDraftPicker } from './AttachmentDraftPicker';
import { ReactionUsersModal } from './ReactionUsersModal';
import { copyPostShareUrl } from './sharePostLink';
import { ExpandableText } from './ExpandableText';
import { RichPublicationText } from './RichPublicationText';
import { ModerationReasonModal } from './ModerationReasonModal';
import { SilenceUserModal } from './SilenceUserModal';
import { FollowButton } from '../social/FollowButton';
import { FeedPaginationControls } from './FeedPaginationControls';
import {
  UserAvatar,
  ParticipationBadges,
  getRoleStyle,
  resolveAvatarUrl,
  getNameInitials,
} from './UserAvatar';
import {
  getFileIdentity,
  MAX_UPLOAD_FILES,
  MAX_UPLOAD_SIZE,
  uploadAttachments,
} from '../../utils/uploadFile';
import { parseYouTubeContent } from '../../utils/mediaParser';
import { GET_CAREERS, GET_MY_CAREERS } from '../../data/graphql/queries/careers';
import { GET_CAREER_JOB_OFFERS } from '../../data/graphql/jobs';
import { GET_SUBJECTS } from '../../data/graphql/queries/subjects';
import { SEARCH_PUBLIC_PROFILES } from '../../data/graphql/queries/searchPublicProfiles';
import { GET_MY_FOLLOWED_USER_IDS } from '../../data/graphql/social';
import { InquiryAppeal } from './InquiryAppeal';
import { MY_DEACTIVATED_COMMENTS } from '../../data/graphql/appeals';
import { useInquiryPage } from '../../hooks/useInquiryPage';
import {
  ADD_COMMENT,
  CREATE_INQUIRY,
  EDIT_COMMENT,
  EDIT_INQUIRY,
  INTERACT_WITH_USER,
  MODERATE_COMMENT_VISIBILITY,
  MODERATE_INQUIRY_VISIBILITY,
  TOGGLE_COMMENT_STATUS,
  TOGGLE_INQUIRY_STATUS,
  TOGGLE_COMMENT_REACTION,
  TOGGLE_REACTION,
} from '../../data/graphql/mutations/inquiries';
import { SILENCE_USER } from '../../data/graphql/mutations/admin';

const REACTION_FRAGMENT = gql`
  fragment FeedReaction on Reaction {
    id
    userId
  }
`;

const COMMENT_REACTION_FRAGMENT = gql`
  fragment FeedCommentReaction on CommentReaction {
    id
    userId
  }
`;

// Apollo cache + toggle -> actualiza lista de reacciones en Inquiry o Comment -> caché
const updateReactionCache = (cache, {
  parentType,
  parentId,
  reactionType,
  reactionId,
  userId,
  isReacted,
}) => {
  const parentCacheId = cache.identify({ __typename: parentType, id: parentId });
  if (!parentCacheId) return;

  let reactionReference = null;
  if (isReacted && reactionId) {
    reactionReference = cache.writeFragment({
      data: { __typename: reactionType, id: reactionId, userId },
      fragment: reactionType === 'Reaction' ? REACTION_FRAGMENT : COMMENT_REACTION_FRAGMENT,
    });
  }

  cache.modify({
    id: parentCacheId,
    fields: {
      reactions(existing = [], { readField }) {
        const withoutCurrentUser = existing.filter((reference) => readField('userId', reference) !== userId);
        return isReacted && reactionReference ? [...withoutCurrentUser, reactionReference] : withoutCurrentUser;
      },
    },
  });
};

// Adjunto subido + orden -> mapea descriptor al input GraphQL -> objeto AttachmentInput
const toAttachmentInput = (attachment, sortOrder) => ({
  fileUrl: attachment.fileUrl,
  originalFileName: attachment.originalFileName,
  contentType: attachment.contentType,
  size: Number(attachment.size),
  sortOrder,
});

// Query param CSV -> filtra enteros positivos de carreras/materias -> array de IDs
const parseIdList = (value) =>
  (value || '')
    .split(',')
    .map((item) => Number(item.trim()))
    .filter((item) => Number.isInteger(item) && item > 0);

// Carreras del muro -> muestra ofertas activas en el orden del servidor -> enlaces a la cartelera
function CareerJobOffers({ careerIds }) {
  const { data, error } = useQuery(GET_CAREER_JOB_OFFERS, {
    variables: { careerIds },
    fetchPolicy: 'cache-and-network',
  });
  const offers = data?.jobOffers?.nodes?.filter((offer) => offer.isActive) ?? [];
  if (!error && offers.length === 0) return null;

  return (
    <section aria-label="Ofertas laborales" className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-800/75">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-bold">Ofertas laborales</h2>
        <Link to="/empleos" className="rounded text-sm font-semibold text-blue-700 hover:underline focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300">Ver todas</Link>
      </div>
      {error && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">No se pudieron actualizar las ofertas del muro.</p>}
      <div className="grid gap-2">
        {offers.map((offer) => (
          <Link key={offer.id} to={`/empleos?jobOfferId=${encodeURIComponent(offer.id)}`}
            className={`block rounded-xl border p-3 transition-colors hover:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500 ${offer.isHighPriority === true
              ? 'border-amber-300 bg-amber-50/80 shadow-[0_0_18px_rgba(245,158,11,0.15)] dark:border-amber-400/35 dark:bg-amber-400/10 dark:shadow-[0_0_20px_rgba(245,158,11,0.16)]'
              : 'border-slate-200 bg-slate-50 dark:border-white/10 dark:bg-slate-900/65'}`}>
            <span className="flex flex-wrap items-center gap-2">
              <span className="break-words font-semibold">{offer.title}</span>
              {offer.isHighPriority === true && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-300/15 dark:text-amber-200">Oferta destacada</span>
              )}
            </span>
            <span className="mt-1 block break-words text-sm text-slate-600 dark:text-slate-300">{[offer.company, offer.location].filter(Boolean).join(' · ')}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Auth + filtros URL -> gestiona muro social, publicaciones, hilos y modales -> vista
export const Feed = () => {
  const { auth, token } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedCareer, setSelectedCareer] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const { id: postId } = useParams();
  const [searchParams] = useSearchParams();
  const [openThreads, setOpenThreads] = useState({});
  const autoOpenedInquiryRef = useRef(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [reportTarget, setReportTarget] = useState(null);
  const [reactionUsersInquiryId, setReactionUsersInquiryId] = useState(null);
  const [commentFocusRequest, setCommentFocusRequest] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [coverSelection, setCoverSelection] = useState(null);
  const [attachmentError, setAttachmentError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingComment, setIsUploadingComment] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [moderationTarget, setModerationTarget] = useState(null);
  const [moderationError, setModerationError] = useState(null);
  const isAdmin = auth.role === 'Administrador';
  const publicationCareerId = isAdmin && selectedCareer ? Number(selectedCareer) : null;
  const searchTermParam = postId ? null : searchParams.get('q');
  const normalizedSearchTerm = searchTermParam?.trim() || '';
  const careerParam = searchParams.get('career');
  const careersParam = searchParams.get('careers');
  const subjectParam = searchParams.get('subject');
  const subjectsParam = searchParams.get('subjects');
  const targetInquiryId = postId || searchParams.get('inquiryId');
  const targetCommentId = searchParams.get('commentId');
  const {
    data: deactivatedCommentsData,
    loading: deactivatedCommentsLoading,
    error: deactivatedCommentsError,
    refetch: refetchDeactivatedComments,
  } = useQuery(MY_DEACTIVATED_COMMENTS, {
    skip: !targetInquiryId,
    variables: { inquiryId: targetInquiryId },
    fetchPolicy: 'network-only',
  });
  const ownDeactivatedComments = deactivatedCommentsData?.myDeactivatedComments;
  const hasDeactivatedTarget = ownDeactivatedComments?.some((comment) => comment.id === targetCommentId);

  const legacyCareerId = careerParam ? Number(careerParam) : null;
  const filterCareerIds = parseIdList(careersParam);
  const effectiveCareerIds = filterCareerIds.length > 0
    ? filterCareerIds
    : Number.isInteger(legacyCareerId)
      ? [legacyCareerId]
      : [];
  const filterSubjectIds = parseIdList(subjectsParam);
  const legacySubjectId = subjectParam ? Number(subjectParam) : null;
  const effectiveSubjectIds = filterSubjectIds.length > 0
    ? filterSubjectIds
    : Number.isInteger(legacySubjectId)
      ? [legacySubjectId]
      : [];
  const { data: careersData } = useQuery(GET_CAREERS, { skip: Boolean(postId) });
  const { data: myCareersData } = useQuery(GET_MY_CAREERS, { skip: Boolean(postId) });
  const { data: subjectsData, loading: subjectsLoading } = useQuery(GET_SUBJECTS, {
    variables: { careerId: publicationCareerId },
    skip: Boolean(postId),
  });
  const { data: searchProfilesData, loading: searchProfilesLoading } = useQuery(SEARCH_PUBLIC_PROFILES, {
    variables: { searchTerm: normalizedSearchTerm, first: 8 },
    skip: normalizedSearchTerm.length < 2,
    fetchPolicy: 'cache-and-network',
  });
  const { data: followedData } = useQuery(GET_MY_FOLLOWED_USER_IDS, {
    skip: !auth?.id,
    fetchPolicy: 'cache-and-network',
  });

  const {
    items: posts,
    totalCount: feedTotalCount,
    hasNextPage: feedHasNextPage,
    loading: inquiriesLoading,
    loadingMore,
    error: inquiriesError,
    loadMoreError,
    loadMoreStatus,
    lastAppendedCount,
    refetch,
    loadMore,
  } = useInquiryPage({
    pageSize: postId ? 1 : 15,
    searchTerm: normalizedSearchTerm || null,
    careerIds: !postId && effectiveCareerIds.length > 0 ? effectiveCareerIds : null,
    subjectIds: !postId && effectiveSubjectIds.length > 0 ? effectiveSubjectIds : null,
    inquiryId: targetInquiryId || null,
    withAppeals: Boolean(targetInquiryId),
  });

  const [createInquiry, { loading: isPublishing }] = useMutation(CREATE_INQUIRY);
  const [toggleReaction, { loading: isReacting }] = useMutation(TOGGLE_REACTION);
  const [toggleCommentReaction] = useMutation(TOGGLE_COMMENT_REACTION);
  const [addComment, { loading: isCommenting }] = useMutation(ADD_COMMENT);
  const [editInquiry] = useMutation(EDIT_INQUIRY);
  const [toggleInquiryStatus] = useMutation(TOGGLE_INQUIRY_STATUS);
  const [editComment] = useMutation(EDIT_COMMENT);
  const [toggleCommentStatus] = useMutation(TOGGLE_COMMENT_STATUS);
  const [interactWithUser] = useMutation(INTERACT_WITH_USER);
  const [moderateInquiryVisibility, { loading: moderatingInquiry }] = useMutation(MODERATE_INQUIRY_VISIBILITY);
  const [moderateCommentVisibility, { loading: moderatingComment }] = useMutation(MODERATE_COMMENT_VISIBILITY);
  const [silenceUser, { loading: silencingUser }] = useMutation(SILENCE_USER);
  const [silenceModalTarget, setSilenceModalTarget] = useState(null);
  const silenceTriggerRef = useRef(null);
  const [followOverrides, setFollowOverrides] = useState({});
  const [promotedPostIds, setPromotedPostIds] = useState([]);

  useEffect(() => {
    setPromotedPostIds([]);
  }, [
    auth?.id,
    effectiveCareerIds.join(','),
    effectiveSubjectIds.join(','),
    normalizedSearchTerm,
  ]);

  const displayedPosts = useMemo(() => {
    if (promotedPostIds.length === 0) return posts;
    const promotedSet = new Set(promotedPostIds);
    const promoted = [];
    promotedPostIds.forEach((id) => {
      const found = posts.find((p) => p.id === id);
      if (found && found.isActive !== false) {
        promoted.push(found);
      }
    });
    const remaining = posts.filter((p) => !promotedSet.has(p.id));
    return [...promoted, ...remaining];
  }, [promotedPostIds, posts]);

  const careers = careersData?.careers ?? [];
  const myCareers = myCareersData?.myCareers ?? [];
  const offerCareerIds = effectiveCareerIds.length > 0
    ? effectiveCareerIds
    : (isAdmin ? careers : myCareers).filter((career) => career.isActive !== false).map(({ id }) => Number(id));
  const publicationSubjects = subjectsData?.subjects ?? [];
  const searchProfiles = searchProfilesData?.searchPublicProfiles ?? [];
  const followedUserIds = useMemo(
    () => new Set(followedData?.myFollowedUserIds ?? []),
    [followedData],
  );
  const isSearchResultsView = normalizedSearchTerm.length > 0;
  const isModerator = auth.role === 'Administrador' || auth.role === 'Moderador';
  const composerYouTube = useMemo(() => parseYouTubeContent(content), [content]);
  const composerVideoId = composerYouTube.videoId;
  const hasTooManyYouTubeLinks = composerYouTube.youtubeLinkCount > 2;
  const publicationCareerOptions = careers;
  const mustSelectCareerForPost = isAdmin;
  const effectivePublicationSubjects = useMemo(() => {
    const allowedCareerIds = isAdmin
      ? selectedCareer ? [Number(selectedCareer)] : []
      : myCareers.map((career) => Number(career.id));
    if (allowedCareerIds.length === 0) return [];

    const allowed = new Set(allowedCareerIds);
    return publicationSubjects
      .filter((subject) => subject.isActive && subject.career?.isActive !== false && allowed.has(Number(subject.career?.id)))
      .slice()
      .sort((left, right) => (
        (left.career?.name ?? '').localeCompare(right.career?.name ?? '', 'es', { sensitivity: 'base' }) ||
        (left.year ?? Number.MAX_SAFE_INTEGER) - (right.year ?? Number.MAX_SAFE_INTEGER) ||
        left.name.localeCompare(right.name, 'es', { sensitivity: 'base' })
      ));
  }, [isAdmin, myCareers, publicationSubjects, selectedCareer]);
  const publicationSubjectGroups = useMemo(() => {
    const groups = new Map();
    effectivePublicationSubjects.forEach((subject) => {
      const key = subject.career?.id ?? 'unknown';
      if (!groups.has(key)) {
        groups.set(key, { career: subject.career, subjects: [] });
      }
      groups.get(key).subjects.push(subject);
    });
    return Array.from(groups.values());
  }, [effectivePublicationSubjects]);

  useEffect(() => {
    const closeMenu = (event) => {
      if (!event.target.closest('[data-post-menu]')) setOpenMenuId(null);
    };
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  useEffect(() => {
    const fileIds = new Set(selectedFiles.map(getFileIdentity));
    const selectionIsValid = coverSelection === 'youtube'
      ? Boolean(composerVideoId)
      : Boolean(coverSelection && fileIds.has(coverSelection));
    if (selectionIsValid) return;
    if (composerVideoId) setCoverSelection('youtube');
    else setCoverSelection(selectedFiles[0] ? getFileIdentity(selectedFiles[0]) : null);
  }, [composerVideoId, coverSelection, selectedFiles]);

  useEffect(() => {
    if (!targetInquiryId) {
      autoOpenedInquiryRef.current = null;
      return undefined;
    }
    const targetKey = `${targetInquiryId}:${targetCommentId || ''}`;
    if (autoOpenedInquiryRef.current === targetKey || (targetCommentId && deactivatedCommentsLoading)) return undefined;
    const targetPost = posts.find((post) => post.id === targetInquiryId);
    if (!targetPost) return undefined;
    autoOpenedInquiryRef.current = targetKey;
    setOpenThreads((current) => ({ ...current, [targetInquiryId]: true }));
    const hasTargetComment = !targetCommentId || hasDeactivatedTarget ||
      targetPost.comments?.some((comment) => comment.id === targetCommentId);
    const frame = window.requestAnimationFrame(() => {
      if (!targetCommentId || !hasTargetComment) {
        document.getElementById(`inquiry-${targetInquiryId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    if (targetCommentId && !hasTargetComment && !deactivatedCommentsError) {
      setFeedback({ type: 'error', message: 'El comentario indicado ya no esta disponible. Se abrio la publicacion relacionada.' });
    }
    return () => window.cancelAnimationFrame(frame);
  }, [posts, targetCommentId, targetInquiryId, deactivatedCommentsLoading, deactivatedCommentsError, hasDeactivatedTarget]);

  useEffect(() => {
    setFollowOverrides({});
  }, [auth?.id]);

  // Tipo y mensaje -> registra banner de estado para acciones del muro -> estado UI
  const showFeedback = (type, message) => setFeedback({ type, message });

  // Form nueva consulta -> sube adjuntos ordenando portada, crea post y promueve -> feed
  const handlePublish = async (event) => {
    event.preventDefault();
    if (!title.trim() || !content.trim() || !selectedSubject || attachmentError) return;
    if (hasTooManyYouTubeLinks) {
      showFeedback('error', 'Cada publicacion admite como maximo 2 enlaces de YouTube.');
      return;
    }

    let attachments = [];

    try {
      if (selectedFiles.length > 0) {
        setIsUploading(true);
        const orderedFiles = [...selectedFiles];
        const coverIndex = orderedFiles.findIndex((file) => getFileIdentity(file) === coverSelection);
        if (coverIndex > 0) {
          const [coverFile] = orderedFiles.splice(coverIndex, 1);
          orderedFiles.unshift(coverFile);
        }
        attachments = (await uploadAttachments(orderedFiles, token)).map(toAttachmentInput);
      }
      const result = await createInquiry({
        variables: {
          subjectId: Number(selectedSubject),
          title: title.trim(),
          content: content.trim(),
          fileUrl: attachments[0]?.fileUrl ?? null,
          attachments,
          preferAttachmentCover: attachments.length > 0 && (!composerVideoId || coverSelection !== 'youtube'),
        },
      });
      const createdInquiry = result?.data?.addInquiry;
      if (createdInquiry?.id) {
        setPromotedPostIds((current) => [
          createdInquiry.id,
          ...current.filter((id) => id !== createdInquiry.id),
        ]);
      }
      await refetch();
      setTitle('');
      setContent('');
      setSelectedCareer('');
      setSelectedSubject('');
      setSelectedFiles([]);
      setCoverSelection(null);
      setAttachmentError(null);
      showFeedback('success', 'La publicacion se creo correctamente.');
    } catch (error) {
      showFeedback('error', error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Post objetivo -> ejecuta toggleReaction optimista y sincroniza caché -> Apollo
  const handleReaction = async (post) => {
    const isLiked = (post.reactions ?? []).some((reaction) => reaction.userId === auth.id);
    const nextIsReacted = !isLiked;
    const optimisticReactionId = `optimistic-inquiry-${post.id}-${auth.id}`;
    try {
      await toggleReaction({
        variables: { inquiryId: post.id },
        optimisticResponse: {
          toggleReaction: {
            __typename: 'ToggleReactionPayload',
            inquiryId: post.id,
            isReacted: nextIsReacted,
            reactionCount: Math.max(0, post.reactions.length + (nextIsReacted ? 1 : -1)),
            reactionId: optimisticReactionId,
          },
        },
        update: (cache, { data }) => {
          const payload = data?.toggleReaction;
          if (!payload) return;
          updateReactionCache(cache, {
            parentType: 'Inquiry',
            parentId: post.id,
            reactionType: 'Reaction',
            reactionId: payload.reactionId || optimisticReactionId,
            userId: auth.id,
            isReacted: payload.isReacted,
          });
        },
      });
    } catch (error) {
      showFeedback('error', error.message);
    }
  };

  // ID publicación -> copia URL compartible al portapapeles y notifica -> feedback
  const handleCopyPostLink = async (inquiryId) => {
    setOpenMenuId(null);
    try {
      await copyPostShareUrl(inquiryId);
      showFeedback('success', 'Enlace de publicacion copiado.');
    } catch (error) {
      showFeedback('error', error.message || 'No se pudo copiar el enlace.');
    }
  };

  // Botón paginación -> solicita siguiente página del muro vía useInquiryPage -> lista
  const handleLoadMore = async () => {
    await loadMore();
  };

  // Borrador + adjuntos -> sube archivos, ejecuta addComment y refresca -> hilo
  const handleComment = async (inquiryId, parentCommentId, commentContent, selectedCommentFiles = [], replyTargetCommentId = null) => {
    let attachments = [];
    try {
      if (selectedCommentFiles.length > 0) {
        setIsUploadingComment(true);
        attachments = (await uploadAttachments(selectedCommentFiles, token)).map(toAttachmentInput);
      }

      await addComment({
        variables: {
          inquiryId,
          parentCommentId,
          replyTargetCommentId,
          content: commentContent.trim(),
          fileUrl: attachments[0]?.fileUrl ?? null,
          attachments,
        },
      });
      await refetch();
      showFeedback('success', parentCommentId ? 'Respuesta publicada.' : 'Comentario publicado.');
    } catch (error) {
      showFeedback('error', error.message);
      throw error;
    } finally {
      setIsUploadingComment(false);
    }
  };

  // Comentario -> ejecuta toggleCommentReaction optimista y actualiza caché -> Apollo
  const handleCommentReaction = async (comment) => {
    const isLiked = (comment.reactions ?? []).some((reaction) => reaction.userId === auth.id);
    const nextIsReacted = !isLiked;
    const optimisticReactionId = `optimistic-comment-${comment.id}-${auth.id}`;
    try {
      await toggleCommentReaction({
        variables: { commentId: comment.id },
        optimisticResponse: {
          toggleCommentReaction: {
            __typename: 'ToggleCommentReactionPayload',
            commentId: comment.id,
            isReacted: nextIsReacted,
            reactionCount: Math.max(0, (comment.reactions?.length ?? 0) + (nextIsReacted ? 1 : -1)),
            reactionId: optimisticReactionId,
          },
        },
        update: (cache, { data }) => {
          const payload = data?.toggleCommentReaction;
          if (!payload) return;
          updateReactionCache(cache, {
            parentType: 'Comment',
            parentId: comment.id,
            reactionType: 'CommentReaction',
            reactionId: payload.reactionId || optimisticReactionId,
            userId: auth.id,
            isReacted: payload.isReacted,
          });
        },
      });
    } catch (error) {
      showFeedback('error', error.message);
    }
  };

  // Form edición post -> valida límites YouTube/adjuntos, sube y edita -> refetch
  const saveEditPost = async (event) => {
    event.preventDefault();
    if (!editingPost?.title.trim() || !editingPost?.content.trim()) return;

    if (parseYouTubeContent(editingPost.content).youtubeLinkCount > 2) {
      showFeedback('error', 'Cada publicacion admite como maximo 2 enlaces de YouTube.');
      return;
    }

    try {
      let uploadedAttachments = [];
      if (editingPost.newFiles.length > 0) {
        setIsUploading(true);
        uploadedAttachments = await uploadAttachments(editingPost.newFiles, token);
      }
      const combinedAttachments = [
        ...editingPost.attachments,
        ...uploadedAttachments,
      ];
      const totalSize = combinedAttachments.reduce((sum, attachment) => sum + Number(attachment.size || 0), 0);
      if (combinedAttachments.length > MAX_UPLOAD_FILES || totalSize > MAX_UPLOAD_SIZE) {
        throw new Error('Los adjuntos editados superan el limite de 10 archivos o 15 MB.');
      }
      const attachmentInputs = combinedAttachments.map(toAttachmentInput);
      await editInquiry({
        variables: {
          inquiryId: editingPost.id,
          newTitle: editingPost.title.trim(),
          newContent: editingPost.content.trim(),
          attachments: attachmentInputs,
          preferAttachmentCover: editingPost.preferAttachmentCover && attachmentInputs.length > 0,
        },
      });
      setEditingPost(null);
      await refetch();
      showFeedback('success', 'Publicacion actualizada.');
    } catch (error) {
      showFeedback('error', error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // ID publicación -> desactiva/alterna estado del post y refresca muro -> Apollo
  const handleTogglePost = async (inquiryId) => {
    setOpenMenuId(null);
    setPromotedPostIds((current) => current.filter((id) => id !== inquiryId));
    try {
      await toggleInquiryStatus({ variables: { inquiryId } });
      await refetch();
      showFeedback('success', 'Estado de la publicacion actualizado.');
    } catch (error) {
      showFeedback('error', error.message);
    }
  };

  // Comentario editado -> sube nuevos adjuntos, valida topes y ejecuta editComment -> feed
  const handleEditComment = async (commentId, newContent, retainedAttachments = [], newFiles = []) => {
    const uploadedAttachments = newFiles.length > 0 ? await uploadAttachments(newFiles, token) : [];
    const combinedAttachments = [...retainedAttachments, ...uploadedAttachments];
    const totalSize = combinedAttachments.reduce((sum, attachment) => sum + Number(attachment.size || 0), 0);
    if (combinedAttachments.length > MAX_UPLOAD_FILES || totalSize > MAX_UPLOAD_SIZE) {
      throw new Error('Los adjuntos editados superan el limite de 10 archivos o 15 MB.');
    }
    await editComment({
      variables: {
        commentId,
        newContent: newContent.trim(),
        attachments: combinedAttachments.map(toAttachmentInput),
      },
    });
    await refetch();
  };

  // ID comentario -> alterna visibilidad del comentario y refresca muro -> Apollo
  const handleToggleComment = async (commentId) => {
    await toggleCommentStatus({ variables: { commentId } });
    if (targetInquiryId) await refetchDeactivatedComments();
    await refetch();
  };

  // Motivo moderación -> oculta post o comentario según kind y audita -> refetch
  const handleModerationConfirm = async (reason) => {
    if (!moderationTarget) return;
    setModerationError(null);
    try {
      if (moderationTarget.kind === 'comment') {
        await moderateCommentVisibility({
          variables: { commentId: moderationTarget.id, isHidden: true, reason },
        });
      } else {
        await moderateInquiryVisibility({
          variables: { inquiryId: moderationTarget.id, isHidden: true, reason },
        });
      }
      setModerationTarget(null);
      await refetch();
      showFeedback('success', 'Contenido ocultado y decision registrada.');
    } catch (error) {
      setModerationError(error.message || 'No se pudo aplicar la moderacion.');
    }
  };

  // Usuario + horas -> ejecuta mutación silenceUser y muestra resultado -> feedback
  const handleSilenceUser = async (hours = 24) => {
    if (!silenceModalTarget?.id) return;
    try {
      const response = await silenceUser({
        variables: { userId: silenceModalTarget.id, hours: Number(hours) },
      });
      if (response.data?.silenceUser?.success) {
        showFeedback('success', response.data.silenceUser.message || `Usuario silenciado por ${hours} horas.`);
        setSilenceModalTarget(null);
      } else {
        showFeedback('error', response.data?.silenceUser?.message || 'No se pudo silenciar al usuario.');
      }
    } catch (err) {
      showFeedback('error', err.message || 'Error al aplicar silencio institucional.');
    }
  };

  // Usuario destino + tipo -> aplica MUTE/BLOCK vía interactWithUser y refresca -> feed
  const handleUserInteraction = async (targetUserId, type) => {
    setOpenMenuId(null);
    try {
      await interactWithUser({ variables: { targetUserId, type } });
      await refetch();
      showFeedback('success', 'Interaccion social actualizada.');
    } catch (error) {
      showFeedback('error', error.message);
    }
  };

  // ID usuario -> prioriza override local sobre set followedUserIds -> bool seguimiento
  const resolveFollowState = (targetUserId) => followOverrides[targetUserId] ?? followedUserIds.has(targetUserId);
  // ID usuario + flag -> persiste cambio optimista de seguimiento en mapa local -> estado
  const handleFollowStateChange = (targetUserId, isFollowing) => {
    setFollowOverrides((current) => ({ ...current, [targetUserId]: isFollowing }));
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4 px-4 py-6 text-slate-900 dark:text-slate-100">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-7 w-1 rounded-full bg-blue-600" />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">{postId ? 'Publicación' : 'Muro académico'}</h1>
            {postId && (
              <Link to="/feed" className="text-sm underline cursor-pointer hover:text-blue-600 dark:hover:text-blue-400">Volver al muro</Link>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 transition hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/15 cursor-pointer shadow-2xs"
        >
          Actualizar
        </button>
      </header>

      {!targetInquiryId && !isSearchResultsView && offerCareerIds.length > 0 && (
        <CareerJobOffers careerIds={offerCareerIds} />
      )}

      {feedback && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {!postId && <form onSubmit={handlePublish} className="flex w-full min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-800/75 dark:shadow-[0_18px_50px_rgba(15,23,42,0.24)]">
        <input
          type="text"
          maxLength={200}
          placeholder="Titulo de tu consulta"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-white/10 dark:bg-slate-700/75 dark:text-slate-100 dark:placeholder:font-semibold dark:placeholder:text-slate-200"
        />
        <textarea
          maxLength={10000}
          placeholder="Que queres compartir con la comunidad?"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          className="min-h-24 w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-white/10 dark:bg-slate-700/75 dark:text-slate-100 dark:placeholder:text-slate-300"
        />
        {composerYouTube.youtubeLinkCount >= 2 && (
          <p
            role={hasTooManyYouTubeLinks ? 'alert' : 'status'}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
              hasTooManyYouTubeLinks
                ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-300/20 dark:bg-red-500/10 dark:text-red-200'
                : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/20 dark:bg-amber-500/10 dark:text-amber-200'
            }`}
          >
            {hasTooManyYouTubeLinks
              ? `Detectamos ${composerYouTube.youtubeLinkCount} enlaces. Elimina los adicionales para publicar.`
              : 'Alcanzaste el limite de 2 enlaces de YouTube por publicacion.'}
          </p>
        )}
        <AttachmentDraftPicker
          files={selectedFiles}
          onChange={setSelectedFiles}
          onError={setAttachmentError}
          allowCoverSelection
          coverFileIdentity={coverSelection === 'youtube' ? null : coverSelection}
          onCoverChange={setCoverSelection}
        />
        {attachmentError && (
          <p className="text-xs font-semibold text-red-600 dark:text-red-300">{attachmentError}</p>
        )}
        {content.match(/https?:\/\//i) && (
          <div className="-mt-1 mb-2">
            <MediaComponent textContext={content} />
          </div>
        )}
        {composerVideoId && selectedFiles.length > 0 && (
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950/60">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Portada principal</span>
            <button
              type="button"
              onClick={() => setCoverSelection('youtube')}
              aria-pressed={coverSelection === 'youtube'}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                coverSelection === 'youtube'
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-red-600 dark:bg-slate-900 dark:text-slate-300 dark:ring-white/10'
              }`}
            >
              <i className="fa-brands fa-youtube" />
              Video de YouTube
            </button>
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {mustSelectCareerForPost && (
            <select
              value={selectedCareer}
              onChange={(event) => {
                setSelectedCareer(event.target.value);
                setSelectedSubject('');
              }}
              className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:flex-1 dark:border-white/10 dark:bg-slate-700/75 dark:text-slate-200"
            >
              <option value="">Selecciona una carrera...</option>
              {publicationCareerOptions.map((career) => (
                <option key={career.id} value={career.id}>{career.name}</option>
              ))}
            </select>
          )}
          <select
            value={selectedSubject}
            onChange={(event) => setSelectedSubject(event.target.value)}
            disabled={subjectsLoading || (mustSelectCareerForPost && !selectedCareer)}
            className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 sm:flex-1 dark:border-white/10 dark:bg-slate-700/75 dark:text-slate-200"
          >
            <option value="">Selecciona una materia...</option>
            {publicationSubjectGroups.map((group) => (
              <optgroup key={group.career?.id ?? 'unknown'} label={`Carrera: ${group.career?.name ?? 'Sin carrera'}`}>
                {group.subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name} - {subject.code}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <button
            type="submit"
            disabled={isPublishing || isUploading || Boolean(attachmentError) || hasTooManyYouTubeLinks || !title.trim() || !content.trim() || !selectedSubject}
            className="w-full shrink-0 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
          >
            {isUploading ? 'Subiendo...' : isPublishing ? 'Publicando...' : 'Publicar'}
          </button>
        </div>
      </form>}

      {isSearchResultsView && (
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-900/70 dark:shadow-[0_18px_50px_rgba(2,6,23,0.24)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-300">
                Busqueda global
              </p>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Resultados de Perfiles
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-300">
              {normalizedSearchTerm}
            </span>
          </div>

          {normalizedSearchTerm.length < 2 ? (
            <p className="mt-3 rounded-xl border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-300/20 dark:bg-amber-500/10 dark:text-amber-200">
              Escribi al menos 2 caracteres para buscar perfiles.
            </p>
          ) : searchProfilesLoading ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Buscando perfiles...</p>
          ) : searchProfiles.length === 0 ? (
            <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
              No se encontraron perfiles para esta busqueda.
            </p>
          ) : (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {searchProfiles.map((profile) => {
                const avatarUrl = resolveAvatarUrl({ avatarUrl: profile.avatarUrl });
                return (
                  <Link
                    key={profile.id}
                    to={`/profile/${profile.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 transition hover:border-blue-200 hover:bg-blue-50 dark:border-white/10 dark:bg-slate-950/60 dark:hover:border-blue-300/30 dark:hover:bg-blue-500/10"
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={`Avatar de ${profile.fullName}`}
                        className="h-10 w-10 rounded-full object-cover ring-1 ring-slate-200 dark:ring-white/10"
                        loading="lazy"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-xs font-black text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {getNameInitials(profile.fullName)}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                        {profile.fullName}
                      </span>
                      <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                        {profile.canViewSensitiveProfile === false
                          ? `${profile.role} - Perfil privado`
                          : [profile.role, ...(profile.careers || []).slice(0, 2)].filter(Boolean).join(' - ')}
                      </span>
                    </span>
                    {profile.canViewSensitiveProfile === false && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-700 ring-1 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-300/20">
                        Privado
                      </span>
                    )}
                    <i className="fa-solid fa-arrow-right text-xs text-slate-400" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      )}

      {isSearchResultsView && (
        <section className="rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                Publicaciones filtradas
              </p>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Resultados de Publicaciones
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {feedTotalCount} resultado{feedTotalCount === 1 ? '' : 's'}
            </span>
          </div>
        </section>
      )}

      {inquiriesLoading && posts.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">Cargando publicaciones...</p>
      )}
      {inquiriesError && posts.length === 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p>No se pudo cargar el muro.</p>
          <button type="button" onClick={() => refetch()} className="mt-2 font-semibold underline">
            Reintentar
          </button>
        </div>
      )}

      {postId && !inquiriesLoading && !inquiriesError && posts.length === 0 && (
        <p role="status">La publicación no está disponible.</p>
      )}
      {!postId && !inquiriesLoading && !inquiriesError && posts.length === 0 && (
        <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm dark:border-white/10 dark:bg-slate-900/60">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-200">
            <i className="fa-solid fa-comments text-xl" />
          </span>
          <h2 className="mt-5 text-2xl font-black tracking-tight text-slate-950 dark:text-white">
            {isSearchResultsView ? 'Sin publicaciones encontradas' : 'Todavia no hay publicaciones activas'}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
            {isSearchResultsView
              ? 'No se encontraron publicaciones para esta busqueda.'
              : 'Cuando alguien de la comunidad comparta una consulta o debate academico, aparecera aqui en tiempo real.'}
          </p>
        </div>
      )}

      {targetInquiryId && (
        <DeactivatedComments comments={ownDeactivatedComments} error={deactivatedCommentsError}
          targetCommentId={targetCommentId} />
      )}

      {displayedPosts.map((post) => {
        const isLiked = post.reactions.some((reaction) => reaction.userId === auth.id);
        const postComments = post.comments ?? [];
        const hasUserCommented = postComments.some((comment) => comment.userId === auth.id);
        const likedComments = postComments
          .filter((comment) => (comment.reactions ?? []).some((reaction) => reaction.userId === auth.id))
          .sort((left, right) => new Date(left.createdAt) - new Date(right.createdAt));
        const firstLikedComment = likedComments[0] ?? null;
        const threadOpen = Boolean(openThreads[post.id]);
        const roleStyle = getRoleStyle(post.user?.role);
        const isAdminPost = post.user?.role === 'Administrador';
        const authorId = post.user?.id;
        const isOwnPost = Boolean(authorId && authorId.toLowerCase() === auth.id?.toLowerCase());

        if (post.isActive === false || post.isHiddenByModerator) {
          return isOwnPost && post.id === targetInquiryId ? (
            <article key={post.id} className="space-y-3">
              <h2 className="text-lg font-bold">{post.title}</h2>
              <InquiryAppeal post={post} />
            </article>
          ) : null;
        }

        return (
          <article id={`inquiry-${post.id}`} key={post.id} className={`scroll-mt-24 flex flex-col gap-3 rounded-xl border p-4 shadow-sm ${
            isAdminPost ? 'border-blue-200 bg-blue-50/60 dark:border-blue-300/20 dark:bg-blue-500/10' : 'border-slate-100 bg-white dark:border-white/10 dark:bg-slate-900/70'
          }`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Link
                  to={`/profile/${post.user?.id}`}
                  className="shrink-0 cursor-pointer transition hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded-full"
                  aria-label={`Perfil de ${post.user?.firstName || 'usuario'}`}
                >
                  <UserAvatar user={post.user} />
                </Link>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`min-w-0 break-words text-sm font-semibold ${roleStyle.name}`}>
                      <Link to={`/profile/${post.user?.id}`} className="hover:underline cursor-pointer transition hover:text-blue-600 dark:hover:text-blue-400">
                        {post.user?.firstName} {post.user?.lastName}
                      </Link>
                      <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleStyle.badge}`}>
                        {roleStyle.label}
                      </span>
                      <ParticipationBadges user={post.user} />
                    </p>
                    {isOwnPost && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Tu publicación
                      </span>
                    )}
                    {authorId && auth.id && !isOwnPost && (
                      <FollowButton
                        targetUserId={authorId}
                        isFollowing={resolveFollowState(authorId)}
                        onStateChange={handleFollowStateChange}
                        onError={(error) => showFeedback('error', error.message)}
                        compact
                        className="shrink-0"
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {post.subject?.name} · {new Date(post.publishDate).toLocaleDateString('es-AR')} {new Date(post.publishDate).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <div className="relative" data-post-menu>
                <button
                  type="button"
                  id={`post-menu-trigger-${post.id}`}
                  onClick={() => setOpenMenuId((current) => (current === post.id ? null : post.id))}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-100 cursor-pointer"
                  aria-label="Abrir acciones de publicacion"
                >
                  <i className="fa-solid fa-ellipsis-vertical text-sm" />
                </button>
                {openMenuId === post.id && (
                <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-xl dark:border-white/10 dark:bg-slate-950/95 dark:shadow-[0_20px_60px_rgba(2,6,23,0.45)]">
                  <button type="button" onClick={() => handleCopyPostLink(post.id)} className="block w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]">
                    <i className="fa-solid fa-link mr-2 text-xs text-slate-400" />
                    Copiar enlace
                  </button>
                  {post.user?.id === auth.id && (
                    <>
                      <button type="button" onClick={() => { setEditingPost({ id: post.id, title: post.title, content: post.content, attachments: [...(post.attachments ?? [])], newFiles: [], attachmentError: null, preferAttachmentCover: Boolean(post.preferAttachmentCover) }); setOpenMenuId(null); }} className="block w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]">Editar</button>
                      <button type="button" onClick={() => handleTogglePost(post.id)} className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50">Eliminar</button>
                    </>
                  )}
                  {post.user?.id !== auth.id && (
                    <>
                      <button type="button" onClick={() => handleUserInteraction(post.user.id, 'MUTE')} className="block w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]">Silenciar</button>
                      <button type="button" onClick={() => handleUserInteraction(post.user.id, 'BLOCK')} className="block w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]">Bloquear</button>
                      <button type="button" onClick={() => { setReportTarget({ id: post.id, kind: 'inquiry' }); setOpenMenuId(null); }} className="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50">Reportar</button>
                    </>
                  )}
                  {isModerator && post.user?.id !== auth.id && (
                    <>
                      <button type="button" onClick={() => { setModerationTarget({ kind: 'inquiry', id: post.id }); setModerationError(null); setOpenMenuId(null); }} className="block w-full border-t border-slate-100 px-4 py-2 text-left text-amber-700 hover:bg-amber-50">Ocultar por moderacion</button>
                      <button
                        type="button"
                        onClick={() => {
                          silenceTriggerRef.current = document.getElementById(`post-menu-trigger-${post.id}`);
                          setSilenceModalTarget(post.user);
                          setOpenMenuId(null);
                        }}
                        className="block w-full px-4 py-2 text-left text-amber-800 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-white/[0.05]"
                      >
                        Silenciar autor (Moderacion)
                      </button>
                    </>
                  )}
                </div>
                )}
              </div>
            </div>

            <div>
              {editingPost?.id === post.id ? (
                <form onSubmit={saveEditPost} className="space-y-2">
                  <input
                    value={editingPost.title}
                    onChange={(event) => setEditingPost((current) => ({ ...current, title: event.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-950/70 dark:border-white/10 dark:text-slate-100"
                  />
                  <textarea
                    value={editingPost.content}
                    onChange={(event) => setEditingPost((current) => ({ ...current, content: event.target.value }))}
                    className="min-h-24 w-full resize-none rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-950/70 dark:border-white/10 dark:text-slate-100"
                  />
                  {parseYouTubeContent(editingPost.content).youtubeLinkCount > 2 && (
                    <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-300">Cada publicacion admite como maximo 2 enlaces de YouTube.</p>
                  )}
                  {editingPost.attachments.length > 0 && (
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {editingPost.attachments.map((attachment) => (
                        <li key={attachment.id || attachment.fileUrl} className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950/60">
                          <i className="fa-solid fa-paperclip text-slate-400" />
                          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-600 dark:text-slate-300">{attachment.originalFileName}</span>
                          <button type="button" onClick={() => setEditingPost((current) => ({ ...current, attachments: current.attachments.filter((item) => item.id !== attachment.id) }))} className="text-slate-400 hover:text-red-600" aria-label={`Quitar ${attachment.originalFileName}`}>
                            <i className="fa-solid fa-xmark" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <AttachmentDraftPicker
                    files={editingPost.newFiles}
                    onChange={(newFiles) => setEditingPost((current) => ({ ...current, newFiles }))}
                    onError={(attachmentError) => setEditingPost((current) => ({ ...current, attachmentError }))}
                    compact
                  />
                  {editingPost.attachmentError && <p className="text-xs font-semibold text-red-600">{editingPost.attachmentError}</p>}
                  <div className="flex gap-2">
                    <button type="submit" disabled={Boolean(editingPost.attachmentError) || isUploading || parseYouTubeContent(editingPost.content).youtubeLinkCount > 2} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{isUploading ? 'Subiendo...' : 'Guardar'}</button>
                    <button type="button" onClick={() => setEditingPost(null)} className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">Cancelar</button>
                  </div>
                </form>
              ) : (
                <>
                  <h2 className={`font-semibold ${isAdminPost ? 'text-blue-950 dark:text-blue-100' : 'text-slate-800 dark:text-slate-100'}`}>{post.title}</h2>
                  {post.content && (
                    <ExpandableText rawText={post.content} className={`mt-1 whitespace-pre-wrap text-sm leading-relaxed ${isAdminPost ? 'text-blue-900 dark:text-blue-100/85' : 'text-slate-700 dark:text-slate-300'}`}>
                      <RichPublicationText text={post.content} users={searchProfiles} />
                    </ExpandableText>
                  )}
                </>
              )}
              {editingPost?.id !== post.id && (
                <MediaComponent textContext={post.content} fileUrl={post.fileUrl} attachments={post.attachments} preferAttachmentCover={post.preferAttachmentCover} />
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-slate-100 pt-3 dark:border-white/10">
              <div className={`inline-flex items-center overflow-hidden rounded-full border text-xs font-semibold transition ${isLiked ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-300/20 dark:bg-blue-500/10 dark:text-blue-200' : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'}`}>
                <button
                  type="button"
                  disabled={isReacting}
                  onClick={() => handleReaction(post)}
                  aria-pressed={isLiked}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 transition hover:bg-blue-100 disabled:opacity-50 dark:hover:bg-blue-500/15 cursor-pointer"
                >
                  <i className={`${isLiked ? 'fa-solid' : 'fa-regular'} fa-thumbs-up`} />
                  Me gusta
                </button>
                {post.user?.id === auth.id || isModerator ? (
                  <button type="button" onClick={() => setReactionUsersInquiryId(post.id)} className="border-l border-current/15 px-2.5 py-1.5 transition hover:bg-blue-100 dark:hover:bg-blue-500/15 cursor-pointer" aria-label={`Ver ${post.reactions.length} reacciones`}>
                    {post.reactions.length}
                  </button>
                ) : (
                  <span className="border-l border-current/15 px-2.5 py-1.5">{post.reactions.length}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  const nextOpen = !threadOpen;
                  setOpenThreads((current) => ({ ...current, [post.id]: nextOpen }));
                  if (nextOpen) {
                    setCommentFocusRequest((current) => ({ ...current, [post.id]: (current[post.id] ?? 0) + 1 }));
                  }
                }}
                aria-expanded={threadOpen}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                  hasUserCommented
                    ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-300/20 dark:bg-blue-500/10 dark:text-blue-200 dark:hover:bg-blue-500/15'
                    : 'border-transparent text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-blue-300'
                }`}
              >
                <i className={`${hasUserCommented ? 'fa-solid' : 'fa-regular'} fa-comment`} />
                {postComments.length} {postComments.length === 1 ? 'comentario' : 'comentarios'}
              </button>
              {isModerator && (
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-red-600">
                  <i className="fa-solid fa-flag" />
                  {post.reportCount ?? 0} reportes
                </span>
              )}
            </div>

            {!threadOpen && firstLikedComment && (
              <div className="rounded-lg border border-blue-100 bg-blue-50/50 px-3 py-2 text-xs dark:border-blue-400/20 dark:bg-blue-500/[0.08]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-blue-600 dark:text-blue-300">
                      <i className="fa-solid fa-thumbs-up" />
                      {firstLikedComment.user?.firstName} {firstLikedComment.user?.lastName}
                    </span>
                    <span className="truncate text-slate-600 dark:text-slate-300">
                      {firstLikedComment.content || ((firstLikedComment.attachments?.length ?? 0) > 0 ? '[Adjunto]' : '')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenThreads((current) => ({ ...current, [post.id]: true }))}
                    className="shrink-0 font-semibold text-blue-600 hover:underline dark:text-blue-300"
                  >
                    {likedComments.length > 1
                      ? `+${likedComments.length - 1} más · Expandir comentarios`
                      : 'Expandir comentarios'}
                  </button>
                </div>
              </div>
            )}

            {threadOpen && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between border-t border-slate-100 pt-2 dark:border-white/10">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <i className="fa-regular fa-comment mr-1.5" />
                    {post.comments.length} {post.comments.length === 1 ? 'comentario' : 'comentarios'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpenThreads((current) => ({ ...current, [post.id]: false }))}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-100"
                    aria-label="Cerrar hilo de comentarios"
                  >
                    <i className="fa-solid fa-xmark" />
                    Cerrar
                  </button>
                </div>
                {!targetInquiryId && (
                  <Link to={`/feed?inquiryId=${post.id}`} className="text-xs font-semibold underline">
                    Ver mis comentarios desactivados
                  </Link>
                )}
                <CommentThread
                  comments={post.comments}
                  submitting={isCommenting || isUploadingComment}
                  onComment={(parentCommentId, commentContent, commentFiles, replyTargetCommentId) =>
                    handleComment(post.id, parentCommentId, commentContent, commentFiles, replyTargetCommentId)
                  }
                  onReport={(targetId, targetKind = 'comment', inquiryId = post.id) => setReportTarget({ id: targetId, kind: targetKind, inquiryId })}
                  onToggleReaction={handleCommentReaction}
                  auth={auth}
                  isModerator={isModerator}
                  onEditComment={handleEditComment}
                  onToggleComment={handleToggleComment}
                  onModerateComment={(commentId) => {
                    setModerationTarget({ kind: 'comment', id: commentId });
                    setModerationError(null);
                  }}
                  focusRequest={commentFocusRequest[post.id]}
                  targetCommentId={post.id === targetInquiryId ? targetCommentId : null}
                />
              </div>
            )}
          </article>
        );
      })}

      {!postId && <FeedPaginationControls
        hasItems={displayedPosts.length > 0}
        hasNextPage={feedHasNextPage}
        initialLoading={inquiriesLoading && displayedPosts.length === 0}
        isSearchResultsView={isSearchResultsView}
        loadingMore={loadingMore}
        loadMoreError={loadMoreError}
        loadMoreStatus={loadMoreStatus}
        lastAppendedCount={lastAppendedCount}
        onLoadMore={handleLoadMore}
      />}

      <ReactionUsersModal
        inquiryId={reactionUsersInquiryId}
        isOpen={Boolean(reactionUsersInquiryId)}
        onClose={() => setReactionUsersInquiryId(null)}
      />

      <ReportModal
        isOpen={Boolean(reportTarget)}
        inquiryId={reportTarget?.kind === 'inquiry' ? reportTarget.id : reportTarget?.inquiryId}
        commentId={reportTarget?.kind === 'comment' ? reportTarget.id : null}
        targetKind={reportTarget?.kind ?? 'inquiry'}
        onClose={() => setReportTarget(null)}
        onReported={() => showFeedback('success', reportTarget?.kind === 'comment' ? 'El reporte del comentario fue enviado a moderacion.' : 'El reporte fue enviado a moderacion.')}
      />

      <ModerationReasonModal
        target={moderationTarget}
        submitting={moderatingInquiry || moderatingComment}
        error={moderationError}
        onClose={() => {
          if (!moderatingInquiry && !moderatingComment) setModerationTarget(null);
        }}
        onConfirm={handleModerationConfirm}
      />

      <SilenceUserModal
        target={silenceModalTarget}
        submitting={silencingUser}
        restoreFocusTo={silenceTriggerRef.current}
        onClose={() => {
          if (!silencingUser) setSilenceModalTarget(null);
        }}
        onConfirm={handleSilenceUser}
      />
    </div>
  );
};
