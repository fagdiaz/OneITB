import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client';
import useAuth from '../../hooks/useAuth';
import { GET_PUBLIC_PROFILE } from '../../data/graphql/queries/publicProfile';
import { GET_USER_PROFILE } from '../../data/graphql/queries/getUserProfile';
import { TOGGLE_PHONE_PRIVACY, TOGGLE_PROFILE_PRIVACY } from '../../data/graphql/mutations/updateProfile';
import { GET_MY_ACADEMIC_PROGRESS } from '../../data/graphql/queries/academic';
import { apiBaseUrl } from '../../utils/uploadFile';
import { CVATSPrintTemplate } from '../resume/CVATSPrintTemplate';
import { CVData } from '../../types/resume';
import { GET_MY_FOLLOWED_USER_IDS } from '../../data/graphql/social';
import { FollowButton } from '../social/FollowButton';
import { getParticipationRank, participationBadges, type ParticipationBadge, type ParticipationMetrics } from '../social/participationBadges';
import { useInquiryPage } from '../../hooks/useInquiryPage';
import { useCvAtsPrint } from '../../hooks/useCvAtsPrint';

const roleStyles: Record<string, string> = {
  Administrador: 'bg-blue-50 text-blue-800 ring-blue-200',
  Moderador: 'bg-violet-50 text-violet-800 ring-violet-200',
  Profesor: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Egresado: 'bg-amber-50 text-amber-800 ring-amber-200',
  Estudiante: 'bg-sky-50 text-sky-800 ring-sky-200',
};

const statusLabels: Record<string, string> = {
  APPROVED: 'Aprobadas',
  REGULAR: 'Regulares',
  IN_PROGRESS: 'En curso',
  FREE: 'Libres',
};

// URL o usuario social -> normaliza enlace externo segun proveedor -> URL HTTPS o null
const normalizeExternalUrl = (value?: string | null, provider?: 'linkedin' | 'instagram' | 'facebook') => {
  const raw = value?.trim();
  if (!raw) return null;

  if (/^https?:\/\//i.test(raw)) return raw;

  const cleaned = raw.replace(/^@/, '').replace(/^\/+/, '');
  if (cleaned.includes('.')) return `https://${cleaned}`;

  if (provider === 'linkedin') return `https://www.linkedin.com/in/${cleaned}`;
  if (provider === 'instagram') return `https://www.instagram.com/${cleaned}`;
  if (provider === 'facebook') return `https://www.facebook.com/${cleaned}`;

  return `https://${cleaned}`;
};

// Fecha ISO -> formatea en es-AR o devuelve fallback sin actividad -> texto legible
const formatDate = (value?: string | null) => {
  if (!value) return 'Sin actividad reciente';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Sin actividad reciente';
  return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed);
};

// Nombre completo -> extrae hasta dos iniciales en mayuscula -> sigla de avatar
const getInitials = (fullName: string) => {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
};

// Ruta de asset -> resuelve URL absoluta, data URL o prefijo API -> URL o null
const resolveAssetUrl = (value?: string | null): string | null => {
  if (!value) return null;
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
  if (value.startsWith('/')) return `${apiBaseUrl}${value}`;
  return value;
};

// Telefono crudo -> extrae digitos para construir enlace wa.me -> URL WhatsApp o null
const getWhatsappUrl = (value?: string | null): string | null => {
  const digits = value?.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : null;
};

// Cantidad y etiquetas -> selecciona forma singular o plural -> texto concordado
const pluralize = (count: number | null, singular: string, plural: string) => {
  if (count === null) return plural;
  return count === 1 ? singular : plural;
};

type PrivacyResult = {
  togglePhonePrivacy?: { id: string; isPhonePublic: boolean | null };
  toggleProfilePrivacy?: { id: string; success: boolean };
};

// Perfil propio -> guarda la opción elegida y sincroniza su valor confirmado -> interruptor y aviso
const PrivacySwitch = ({ userId, setting, checked }: {
  userId: string;
  setting: 'phone' | 'profile';
  checked: boolean;
}) => {
  const labelId = useId();
  const descriptionId = useId();
  const [saveFailed, setSaveFailed] = useState(false);
  const isPhone = setting === 'phone';
  const field = isPhone ? 'isPhonePublic' : 'isPublicProfile';
  const [savePrivacy, { loading }] = useMutation<PrivacyResult>(
    isPhone ? TOGGLE_PHONE_PRIVACY : TOGGLE_PROFILE_PRIVACY,
  );

  // Interruptor -> espera el valor confirmado por el servidor -> perfil en caché o error
  const saveVisibility = async () => {
    if (loading) return;
    setSaveFailed(false);
    const nextValue = !checked;
    const expectedId = userId.toLowerCase();
    let confirmed: boolean | undefined;

    try {
      await savePrivacy({
        variables: isPhone ? { isPhonePublic: nextValue } : { isPublic: nextValue },
        // Respuesta del propietario -> sincroniza la opción confirmada -> perfil público y sesión
        update(cache, { data }) {
          const phone = data?.togglePhonePrivacy;
          const profile = data?.toggleProfilePrivacy;
          if (isPhone && phone?.id.toLowerCase() === expectedId && typeof phone.isPhonePublic === 'boolean') {
            confirmed = phone.isPhonePublic;
          } else if (!isPhone && profile?.id.toLowerCase() === expectedId && profile.success) {
            confirmed = nextValue;
          }
          if (confirmed === undefined) return;

          cache.updateQuery<{ publicProfile: { id: string } | null }>({
            query: GET_PUBLIC_PROFILE,
            variables: { userId },
          }, (cached) => (
            cached?.publicProfile?.id.toLowerCase() === expectedId
              ? { publicProfile: { ...cached.publicProfile, [field]: confirmed } }
              : undefined
          ));
          cache.updateQuery<{ me: { id: string } | null }>({ query: GET_USER_PROFILE }, (cached) => (
            cached?.me?.id.toLowerCase() === expectedId
              ? { me: { ...cached.me, [field]: confirmed } }
              : undefined
          ));
        },
      });
      if (confirmed === undefined) {
        setSaveFailed(true);
        return;
      }
      const message = isPhone
        ? (confirmed ? 'Activaste la opción de mostrar teléfono / WhatsApp.' : 'Tu teléfono / WhatsApp ahora es privado.')
        : (confirmed ? 'Tu perfil ahora es público.' : 'Tu perfil ahora es privado.');
      window.dispatchEvent(new CustomEvent('oneitb:toast', { detail: { type: 'PROFILE_PRIVACY', message } }));
    } catch {
      setSaveFailed(true);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/15 dark:bg-slate-950/50 print:hidden">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        aria-disabled={loading}
        onClick={saveVisibility}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-md text-left text-sm font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 aria-disabled:cursor-wait dark:text-slate-100 dark:focus-visible:outline-cyan-300"
      >
        <span id={labelId}>{isPhone ? 'Mostrar teléfono / WhatsApp en mi perfil' : 'Perfil público'}</span>
        <span
          aria-hidden="true"
          className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 motion-safe:transition-colors ${
            checked ? 'bg-blue-700 dark:bg-blue-600' : 'bg-slate-600 dark:bg-slate-500'
          }`}
        >
          <span className={`h-5 w-5 rounded-full bg-white motion-safe:transition-transform ${checked ? 'translate-x-5' : ''}`} />
        </span>
      </button>
      <p id={descriptionId} className="text-xs text-slate-700 dark:text-slate-300">
        {isPhone
          ? 'Privado por defecto. Solo visible para otros usuarios si activás esta opción y tu perfil es público.'
          : checked ? 'Público. Tu CV y trayectoria son visibles para la comunidad.'
            : 'Privado. Solo vos y el equipo de moderación pueden ver tu CV y trayectoria.'}
      </p>
      {loading && <p role="status" className="mt-2 text-xs text-slate-700 dark:text-slate-300">Guardando…</p>}
      {saveFailed && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-800 dark:text-red-300">
          No se pudo guardar la privacidad {isPhone ? 'del teléfono' : 'del perfil'}. Volvé a intentarlo.
        </p>
      )}
    </div>
  );
};

// Métrica y rango -> redacta el progreso propio o el reconocimiento público -> descripción de la insignia
const describeBadgeRank = (badge: ParticipationBadge, rank: ReturnType<typeof getParticipationRank>, isOwnProfile: boolean) => {
  const { count, tier, next } = rank;
  const total = `${count} ${count === 1 ? badge.singular : badge.plural}`;
  if (!isOwnProfile) return `Alcanzó el rango ${tier?.label} (${total}).`;
  if (!next) return `rango máximo · ${total}`;
  const remaining = next.threshold - count;
  const requirement = remaining === 1 ? `falta 1 ${badge.singular}` : `faltan ${remaining} ${badge.plural}`;
  return `Te ${requirement} para llegar a ${next.tier.label} (${count}/${next.threshold}).`;
};

// Insignia y rango -> muestra ícono con progreso en hover o foco -> tooltip accesible
const ProfileBadge = ({ badge, rank, isOwnProfile }: {
  badge: ParticipationBadge;
  rank: ReturnType<typeof getParticipationRank>;
  isOwnProfile: boolean;
}) => {
  const tooltipId = useId();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { tier, next } = rank;
  const label = `${badge.label} · ${tier ? `Rango ${tier.label}` : 'Sin rango'}`;
  const description = describeBadgeRank(badge, rank, isOwnProfile);
  const isMaxRank = isOwnProfile && !next;
  const fullTooltip = isMaxRank ? `${label} (${description})` : `${label}\n${description}`;
  const visible = !dismissed && (hovered || focused);

  useEffect(() => {
    if (!visible) return;
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDismissed(true);
    };
    window.addEventListener('keydown', dismissOnEscape);
    return () => window.removeEventListener('keydown', dismissOnEscape);
  }, [visible]);

  return (
    <li
      className="flex items-center"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        if (!focused) setDismissed(false);
      }}
    >
      <span
        role="img"
        tabIndex={0}
        title={dismissed ? undefined : fullTooltip}
        aria-label={label}
        aria-describedby={tooltipId}
        data-tier={tier?.id}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          if (!hovered) setDismissed(false);
        }}
        className={`relative inline-flex size-8 items-center justify-center rounded-full border text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${tier?.style
          ?? 'border-dashed border-slate-400 bg-slate-900 text-white'}`}
      >
        <i aria-hidden="true" className={`fa-solid ${badge.icon} ${tier ? '' : 'grayscale opacity-50'}`} />
        {tier?.accent && <span aria-hidden="true" className={`absolute right-0 top-0 size-2 border border-white ${tier.accent}`} />}
      </span>
      <span
        id={tooltipId}
        role="tooltip"
        hidden={!visible}
        className="absolute left-0 top-full z-30 w-44 max-w-full pt-2 sm:left-auto sm:right-0"
      >
        <span className="block rounded-lg border border-slate-700/80 bg-slate-900/95 px-2.5 py-1.5 text-[11px] leading-snug text-white shadow-xl">
          <span className="font-bold">{label}</span>
          {isMaxRank ? ` (${description})` : <span className="mt-0.5 block">{description}</span>}
        </span>
      </span>
    </li>
  );
};

// Perfil y métricas visibles -> filtra rangos bloqueados para visitantes -> lista de insignias
const ProfileParticipationBadges = ({ metrics, isOwnProfile }: {
  metrics?: ParticipationMetrics | null;
  isOwnProfile: boolean;
}) => {
  const badges = participationBadges
    .map((badge) => ({ badge, rank: getParticipationRank(metrics, badge) }))
    .filter(({ rank }) => isOwnProfile || rank.tier);
  if (badges.length === 0) return null;

  return (
    <ul aria-label="Insignias de participación" className="inline-flex shrink-0 items-stretch gap-1.5 self-stretch print:hidden">
      {badges.map(({ badge, rank }) => (
        <ProfileBadge key={badge.metric} badge={badge} rank={rank} isOwnProfile={isOwnProfile} />
      ))}
    </ul>
  );
};

// Ruta perfil -> aplica privacidad y presenta insignias, progreso y CV -> pantalla perfil
export const UserProfile = () => {
  const { auth, sessionVersion } = useAuth();
  const { id } = useParams();
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [followOverride, setFollowOverride] = useState<boolean | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const cvDocumentRef = useRef<HTMLElement>(null);

  const targetUserId = id || auth.id;
  const isOwnProfile = Boolean(auth?.id && targetUserId && String(auth.id).toLowerCase() === String(targetUserId).toLowerCase());

  const { data, loading, error } = useQuery(GET_PUBLIC_PROFILE, {
    variables: { userId: targetUserId },
    skip: !targetUserId,
    fetchPolicy: 'cache-and-network',
  });

  const {
    items: userPosts,
    loading: userPostsLoading,
    loadingMore: loadingMorePosts,
    hasNextPage: hasMorePosts,
    error: userPostsError,
    loadMoreError: loadMorePostsError,
    refetch: refetchUserPosts,
    loadMore: loadMorePosts,
  } = useInquiryPage({
    authorId: targetUserId,
    pageSize: 8,
    skip: !auth.id || !targetUserId,
  });

  const { data: progressData, error: progressError } = useQuery(GET_MY_ACADEMIC_PROGRESS, {
    skip: !isOwnProfile,
    fetchPolicy: 'cache-and-network',
  });
  const { data: followedData } = useQuery(GET_MY_FOLLOWED_USER_IDS, {
    skip: !auth?.id || isOwnProfile,
    fetchPolicy: 'cache-and-network',
  });

  useEffect(() => {
    setFollowOverride(null);
    setShowAllPosts(false);
  }, [targetUserId]);

  const profile = data?.publicProfile;
  const {
    printCv,
    isPrinting,
    printError,
  } = useCvAtsPrint({
    contentRef: cvDocumentRef,
    documentTitle: profile?.fullName ? `CV-${profile.fullName}-OneITB` : 'OneITB-CV-ATS',
  });

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile?.avatarUrl, targetUserId]);

  const printPreviewDialogRef = useRef<HTMLDivElement | null>(null);
  const printPreviewPreviousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!showPrintPreview) return undefined;
    printPreviewPreviousFocusRef.current = document.activeElement as HTMLElement | null;

    const frame = window.requestAnimationFrame(() => {
      const focusable = printPreviewDialogRef.current?.querySelector<HTMLElement>(
        'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable) {
        focusable.focus();
      } else {
        printPreviewDialogRef.current?.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowPrintPreview(false);
        return;
      }
      if (event.key === 'Tab') {
        const dialog = printPreviewDialogRef.current;
        if (!dialog) return;
        const focusables = dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey) {
          if (document.activeElement === first || document.activeElement === dialog) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener('keydown', handleKeyDown);
      printPreviewPreviousFocusRef.current?.focus?.();
    };
  }, [showPrintPreview]);

  const canViewSensitiveProfile = profile?.canViewSensitiveProfile !== false;
  const isFollowing = followOverride ?? Boolean(targetUserId && followedData?.myFollowedUserIds?.includes(targetUserId));

  const visiblePosts = canViewSensitiveProfile
    ? showAllPosts
      ? userPosts
      : userPosts.slice(0, 4)
    : [];

  const activitySubjects = useMemo(() => {
    const names = userPosts
      .map((post: any) => post.subject?.name)
      .filter(Boolean);
    return Array.from(new Set(names)).slice(0, 8);
  }, [userPosts]);

  const latestActivity = userPosts[0]?.publishDate;
  const progressItems = progressData?.myAcademicProgress ?? [];

  const academicMetrics = useMemo(() => {
    return progressItems.reduce(
      (acc: Record<string, number>, item: any) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
      },
      {},
    );
  }, [progressItems]);

  const highlightedProgress = progressItems.slice(0, 4);
  const approvedSubjectsCount = isOwnProfile
    ? progressItems.filter((item: any) => item.status === 'APPROVED').length
    : null;

  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center py-20 text-sm font-semibold text-slate-500">
        Cargando perfil profesional...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
          No se pudo cargar el perfil.
        </div>
      </div>
    );
  }

  const biography = canViewSensitiveProfile
    ? profile.biography || 'Este perfil todavia no tiene una presentacion profesional cargada.'
    : 'Este perfil esta configurado como privado. Solo el titular, sus seguidores y el equipo institucional pueden ver el CV, contacto y trayectoria.';
  const careers = profile.careers ?? [];
  const roleClass = roleStyles[profile.role] ?? 'bg-slate-100 text-slate-700 ring-slate-200';
  const avatarUrl = resolveAssetUrl(profile.avatarUrl);
  // Lista CV -> filtra ocultos y ordena por sortOrder ascendente -> items visibles
  const sortVisibleCvItems = (items?: any[]) =>
    [...(items ?? [])]
      .filter((item) => !item.hidden)
      .sort((left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0));
  const cvExperiences = sortVisibleCvItems(profile.cvExperiences);
  const cvEducations = sortVisibleCvItems(profile.cvEducations);
  const cvProjects = sortVisibleCvItems(profile.cvProjects);
  const cvSkills = sortVisibleCvItems(profile.cvSkills);
  const cvLanguages = sortVisibleCvItems(profile.cvLanguages);
  const hasExtendedCv =
    cvExperiences.length > 0 ||
    cvEducations.length > 0 ||
    cvProjects.length > 0 ||
    cvSkills.length > 0 ||
    cvLanguages.length > 0;
  const totalPublications = profile.totalPublications ?? userPosts.length;
  const totalComments = profile.totalComments ?? 0;
  const communityContributions = totalPublications + totalComments;
  const canViewPrivatePhone = isOwnProfile || auth?.role === 'Administrador' || auth?.role === 'Moderador';
  const phoneIsPrivate = profile.isPhonePublic === false || profile.isPublicProfile === false;
  const visiblePhone = canViewPrivatePhone || !phoneIsPrivate ? profile.phone?.trim() : undefined;
  const whatsappHref = getWhatsappUrl(visiblePhone);
  // Link edicion -> restablece scroll superior antes de navegar al editor -> ventana
  const handleEditProfileNavigation = () => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  };
  const printCvData: CVData = {
    personalInfo: {
      name: profile.fullName || 'Usuario OneITB',
      title: profile.role && profile.role.toLowerCase() !== 'user' ? profile.role : '',
      email: isOwnProfile ? (auth?.email || '') : '',
      phone: visiblePhone || '',
      location: careers.length > 0 ? careers.join(' / ') : '',
      linkedin: profile.linkedIn || '',
      github: '',
      website:
        normalizeExternalUrl(profile.facebook, 'facebook') ||
        normalizeExternalUrl(profile.instagram, 'instagram') ||
        '',
      profileImage: avatarUrl && !avatarFailed ? avatarUrl : '',
    },
    summary: biography,
    experience: cvExperiences.map((item: any) => ({
      id: String(item.id),
      company: item.company || '',
      role: item.role || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      location: item.location || '',
      description: item.description || '',
      hidden: Boolean(item.hidden),
    })),
    education: cvEducations.map((item: any) => ({
      id: String(item.id),
      institution: item.institution || '',
      degree: item.degree || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      location: item.location || '',
      description: item.description || '',
      hidden: Boolean(item.hidden),
    })),
    projects: cvProjects.map((item: any) => ({
      id: String(item.id),
      name: item.name || '',
      role: item.role || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      url: item.url || '',
      description: item.description || '',
      hidden: Boolean(item.hidden),
    })),
    skills: cvSkills.map((item: any) => ({
      id: String(item.id),
      name: item.name || '',
      level: item.level || '',
      hidden: Boolean(item.hidden),
    })),
    languages: cvLanguages.map((item: any) => ({
      id: String(item.id),
      name: item.name || '',
      level: item.level || '',
      hidden: Boolean(item.hidden),
    })),
  };

  const socialLinks = [
    {
      label: 'LinkedIn',
      value: profile.linkedIn,
      href: normalizeExternalUrl(profile.linkedIn, 'linkedin'),
      icon: 'fa-brands fa-linkedin-in',
      color: 'text-blue-700',
    },
    {
      label: 'Instagram',
      value: profile.instagram,
      href: normalizeExternalUrl(profile.instagram, 'instagram'),
      icon: 'fa-brands fa-instagram',
      color: 'text-pink-600',
    },
    {
      label: 'Facebook',
      value: profile.facebook,
      href: normalizeExternalUrl(profile.facebook, 'facebook'),
      icon: 'fa-brands fa-facebook-f',
      color: 'text-blue-600',
    },
  ].filter((item) => item.value && item.href);

  return (
    <div className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 print:bg-white print:text-black print:m-0 print:overflow-hidden">
      <div className="print:hidden">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 print:max-w-full print:space-y-0 print:p-0 print:m-0 print:overflow-hidden">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/70 print:rounded-none print:border-0 print:bg-white print:shadow-none">
          <div className="@container bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 px-6 py-8 text-white sm:px-8 print:bg-white print:text-slate-950 print:border-b print:border-slate-300 print:px-0 print:py-4">
            <div className="flex flex-col gap-6 @min-[1040px]:flex-row @min-[1040px]:items-end @min-[1040px]:justify-between">
              <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">
                <div className="relative size-36 shrink-0 sm:size-14 @min-[640px]:size-28 print:-ml-2">
                  {avatarUrl && !avatarFailed ? (
                    <>
                      <img
                        src={avatarUrl}
                        onError={() => setAvatarFailed(true)}
                        className="size-full rounded-3xl border-4 border-white/20 object-cover shadow-2xl"
                        alt={`Avatar de ${profile.fullName}`}
                      />
                      <div className="absolute -bottom-2 -right-2 flex size-9 items-center justify-center rounded-2xl bg-white text-sm font-black text-slate-950 shadow-lg">
                        {getInitials(profile.fullName)}
                      </div>
                    </>
                  ) : (
                    <div
                      role="img"
                      aria-label={`Iniciales de ${profile.fullName}`}
                      className="flex size-full items-center justify-center rounded-3xl border-4 border-white/20 bg-slate-800 text-2xl font-black text-white shadow-2xl @min-[640px]:text-4xl"
                    >
                      {getInitials(profile.fullName)}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.32em] text-blue-200 print:text-blue-700">Curriculum institucional</p>
                  <div className="relative mt-2 flex w-fit max-w-full flex-wrap items-center gap-3 sm:flex-nowrap">
                    <h1 className="min-w-0 basis-full wrap-anywhere text-2xl font-black tracking-tight text-white sm:basis-auto sm:truncate sm:text-3xl @min-[640px]:text-4xl print:text-slate-950" title={profile.fullName}>{profile.fullName}</h1>
                    {canViewSensitiveProfile && (
                      <ProfileParticipationBadges metrics={profile.participationMetrics} isOwnProfile={isOwnProfile} />
                    )}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {profile.role && profile.role.toLowerCase() !== 'user' && (
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${roleClass}`}>
                        {profile.role}
                      </span>
                    )}
                    {isOwnProfile && profile.institutionalAccountLinked && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-100 ring-1 ring-emerald-300/30 print:bg-emerald-50 print:text-emerald-800 print:ring-emerald-200">
                        <i className="fa-brands fa-microsoft" aria-hidden="true" />
                        Cuenta institucional vinculada
                      </span>
                    )}
                    {careers.slice(0, 2).map((career: string) => (
                      <span key={career} className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100 ring-1 ring-white/15 print:bg-slate-100 print:text-slate-700 print:ring-slate-300">
                        {career}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {isOwnProfile && (
                <div className="flex shrink-0 flex-wrap items-center gap-3 print:hidden">
                  <button
                    type="button"
                    onClick={() => setShowPrintPreview(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-white/20"
                  >
                    <i className="fa-solid fa-print" />
                    PDF optimizado para ATS
                  </button>
                  <Link
                    to="/profile/edit"
                    onClick={handleEditProfileNavigation}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-blue-50"
                  >
                    <i className="fa-solid fa-pen-to-square" />
                    Editar CV/Perfil
                  </Link>
                </div>
              )}
              {!isOwnProfile && targetUserId && (
                <div className="flex items-center print:hidden">
                  <FollowButton
                    targetUserId={targetUserId}
                    isFollowing={isFollowing}
                    onStateChange={(_, nextState) => setFollowOverride(nextState)}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.5fr_0.9fr] print:block print:p-0 print:gap-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Perfil profesional</p>
              <p className="mt-3 text-base leading-8 text-slate-700 dark:text-slate-300">{biography}</p>
              {!canViewSensitiveProfile && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 dark:border-amber-300/20 dark:bg-amber-500/10 dark:text-amber-100">
                  <i className="fa-solid fa-lock mr-2" />
                  Perfil privado: la informacion sensible esta protegida.
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-950/50 print:shadow-none print:bg-transparent print:border-slate-300">
                <p className="text-2xl font-black text-slate-950 dark:text-white print:text-black">{communityContributions || '—'}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500 print:text-slate-700">
                  {pluralize(communityContributions, 'Aporte en la Comunidad', 'Aportes en la Comunidad')}
                </p>
                <p className="mt-1 text-[11px] font-medium text-slate-400">
                  {totalPublications} {pluralize(totalPublications, 'Publicacion', 'Publicaciones')} · {totalComments} {pluralize(totalComments, 'Comentario', 'Comentarios')}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-slate-950/50 print:shadow-none print:bg-transparent print:border-slate-300">
                <p className="text-2xl font-black text-slate-950 dark:text-white print:text-black">{approvedSubjectsCount ?? '—'}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500 print:text-slate-700">
                  {pluralize(approvedSubjectsCount, 'Materia Aprobada', 'Materias Aprobadas')}
                </p>
                {!isOwnProfile && (
                  <p className="mt-1 text-[11px] font-medium text-slate-400">Visible solo para el perfil propio.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr] print:block print:gap-4">
          <aside className="grid gap-6 md:grid-cols-2 xl:grid-cols-1">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70 print:rounded-none print:border-0 print:border-b print:bg-white print:p-0 print:pb-4 print:shadow-none">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Contacto y redes</p>
                  <h2 className="mt-1 text-xl font-black text-slate-950 dark:text-white">Canales profesionales</h2>
                </div>
                <i className="fa-solid fa-address-card text-2xl text-slate-300" />
              </div>

              <div className="mt-5 space-y-3">
                {isOwnProfile && (
                  <div className="grid gap-3 sm:grid-cols-2 print:hidden" key={`${sessionVersion}:${targetUserId}`}>
                    <PrivacySwitch userId={targetUserId} setting="profile" checked={profile.isPublicProfile !== false} />
                    <PrivacySwitch userId={targetUserId} setting="phone" checked={profile.isPhonePublic === true} />
                  </div>
                )}

                {visiblePhone && (
                  <a
                    href={whatsappHref ?? `tel:${visiblePhone}`}
                    target={whatsappHref ? '_blank' : undefined}
                    rel={whatsappHref ? 'noreferrer' : undefined}
                    className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 dark:border-white/10 dark:bg-slate-950/50 dark:text-slate-300 dark:hover:border-blue-300/20 dark:hover:bg-blue-500/10"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm dark:bg-slate-900 dark:text-emerald-400">
                      <i aria-hidden="true" className={whatsappHref ? 'fa-brands fa-whatsapp' : 'fa-solid fa-phone'} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-bold">
                        {whatsappHref ? 'WhatsApp' : 'Teléfono'}
                        {canViewPrivatePhone && phoneIsPrivate && (
                          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                            Privado
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs font-normal text-slate-700 dark:text-slate-300 print:truncate-none print:whitespace-normal">
                        {visiblePhone}
                      </span>
                    </span>
                  </a>
                )}

                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href ?? '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 dark:border-white/10 dark:bg-slate-950/50 dark:text-slate-300 dark:hover:border-blue-300/20 dark:hover:bg-blue-500/10"
                  >
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ${item.color}`}>
                      <i className={item.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{item.label}</span>
                      <span className="block truncate text-xs font-normal text-slate-500 print:truncate-none print:whitespace-normal">
                        {item.href}
                      </span>
                    </span>
                    <i className="fa-solid fa-arrow-up-right-from-square ml-auto shrink-0 text-xs text-slate-400 print:hidden" />
                  </a>
                ))}

                {!visiblePhone && socialLinks.length === 0 && (
                  <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Sin canales de contacto cargados.</p>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Identidad academica</p>
              <h2 className="mt-1 text-xl font-black text-slate-950 dark:text-white">Carreras</h2>
              <div className="mt-5 space-y-3">
                {careers.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">Sin carrera asociada.</p>
                ) : (
                  careers.map((career: string) => (
                    <div key={career} className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/50">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-black text-white">
                        {career
                          .split(' ')
                          .filter(Boolean)
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join('')}
                      </span>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{career}</span>
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>

          <main className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Educacion / Trayectoria</p>
                  <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Recorrido academico</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Resumen publico basado en carreras y participacion por materia.
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 px-4 py-3 text-right dark:bg-slate-950/50">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ultima actividad</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{formatDate(latestActivity)}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                  <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Materias destacadas</h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {activitySubjects.length === 0 ? (
                      <span className="text-sm text-slate-500">Sin actividad publica por materia.</span>
                    ) : (
                      activitySubjects.map((subject) => (
                        <span key={subject} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                          {subject}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                  <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Sintesis institucional</h3>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-white p-3 ring-1 ring-slate-100 dark:bg-slate-900/80 dark:ring-white/10">
                      <p className="font-black text-slate-950 dark:text-white">{careers.length || '-'}</p>
                      <p className="text-xs text-slate-500">Carreras activas</p>
                    </div>
                    <div className="rounded-xl bg-white p-3 ring-1 ring-slate-100 dark:bg-slate-900/80 dark:ring-white/10">
                      <p className="font-black text-slate-950 dark:text-white">{activitySubjects.length || '-'}</p>
                      <p className="text-xs text-slate-500">Areas de actividad</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">CV extendido</p>
                  <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Trayectoria profesional y academica</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Informacion estructurada del curriculum institucional del perfil.
                  </p>
                </div>
                {isOwnProfile && (
                  <Link
                    to="/profile/edit"
                    onClick={handleEditProfileNavigation}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-800 transition hover:bg-blue-100 print:hidden"
                  >
                    <i className="fa-solid fa-file-pen" />
                    Editar CV
                  </Link>
                )}
              </div>

              {!hasExtendedCv ? (
                <p className="mt-5 rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
                  Este perfil todavia no tiene experiencia, formacion o habilidades cargadas en el CV.
                </p>
              ) : (
                <div className="mt-6 grid gap-5">
                  {cvExperiences.length > 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                      <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Experiencia</h3>
                      <div className="mt-4 space-y-4">
                        {cvExperiences.map((item) => (
                          <div key={item.id} className="rounded-2xl bg-white p-4 ring-1 ring-slate-100 dark:bg-slate-900/80 dark:ring-white/10">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <p className="text-base font-black text-slate-950 dark:text-white">{item.role}</p>
                                <p className="text-sm font-semibold text-blue-700">{item.company}</p>
                              </div>
                              <p className="text-xs font-semibold text-slate-400">
                                {[item.startDate, item.endDate].filter(Boolean).join(' - ')}
                              </p>
                            </div>
                            {item.location && <p className="mt-2 text-xs font-semibold text-slate-500">{item.location}</p>}
                            {item.description && <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {cvEducations.length > 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                      <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Formacion</h3>
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {cvEducations.map((item) => (
                          <div key={item.id} className="rounded-2xl bg-white p-4 ring-1 ring-slate-100 dark:bg-slate-900/80 dark:ring-white/10">
                            <p className="text-base font-black text-slate-950 dark:text-white">{item.degree}</p>
                            <p className="mt-1 text-sm font-semibold text-blue-700">{item.institution}</p>
                            <p className="mt-2 text-xs font-semibold text-slate-400">
                              {[item.startDate, item.endDate].filter(Boolean).join(' - ')}
                            </p>
                            {item.description && <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {cvProjects.length > 0 && (
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                      <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Proyectos</h3>
                      <div className="mt-4 grid gap-4 md:grid-cols-2">
                        {cvProjects.map((item) => (
                          <div key={item.id} className="rounded-2xl bg-white p-4 ring-1 ring-slate-100 dark:bg-slate-900/80 dark:ring-white/10">
                            <p className="text-base font-black text-slate-950 dark:text-white">{item.name}</p>
                            {item.role && <p className="mt-1 text-sm font-semibold text-blue-700">{item.role}</p>}
                            {item.description && <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>}
                            {item.url && (
                              <>
                                <a
                                  href={normalizeExternalUrl(item.url) ?? item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-blue-700 hover:text-blue-900 print:hidden"
                                >
                                  Ver proyecto
                                  <i className="fa-solid fa-arrow-up-right-from-square" />
                                </a>
                                <span className="mt-2 hidden text-xs text-slate-500 print:block">
                                  {normalizeExternalUrl(item.url) ?? item.url}
                                </span>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(cvSkills.length > 0 || cvLanguages.length > 0) && (
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                        <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Habilidades</h3>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {cvSkills.length === 0 ? (
                            <span className="text-sm text-slate-500">Sin habilidades cargadas.</span>
                          ) : (
                            cvSkills.map((item) => (
                              <span key={item.id} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-white/10">
                                {item.name}{item.level ? ` · ${item.level}` : ''}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-slate-950/50">
                        <h3 className="text-sm font-black uppercase tracking-wide text-slate-700">Idiomas</h3>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {cvLanguages.length === 0 ? (
                            <span className="text-sm text-slate-500">Sin idiomas cargados.</span>
                          ) : (
                            cvLanguages.map((item) => (
                              <span key={item.id} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-200 dark:ring-white/10">
                                {item.name}{item.level ? ` · ${item.level}` : ''}
                              </span>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {isOwnProfile && (
              <section className="rounded-3xl border border-blue-100 bg-blue-50/60 p-6 shadow-sm dark:border-blue-300/20 dark:bg-blue-500/10 print:bg-white print:border-slate-200 print:shadow-none">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Vista privada</p>
                    <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Estado academico personal</h2>
                    <p className="mt-2 text-sm text-slate-600">Solo visible cuando estas viendo tu propio perfil.</p>
                  </div>
                  <Link to="/academic" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800">
                    <i className="fa-solid fa-chart-line" />
                    Ver academico
                  </Link>
                </div>

                {progressError ? (
                  <p className="mt-5 rounded-2xl bg-white p-4 text-sm text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
                    No se pudo cargar el resumen academico privado en este momento.
                  </p>
                ) : progressItems.length === 0 ? (
                  <p className="mt-5 rounded-2xl bg-white p-4 text-sm text-slate-600 dark:bg-slate-900/80 dark:text-slate-300">
                    Todavia no hay progreso academico registrado.
                  </p>
                ) : (
                  <>
                    <div className="mt-5 grid gap-3 sm:grid-cols-4">
                      {['APPROVED', 'REGULAR', 'IN_PROGRESS', 'FREE'].map((status) => (
                        <div key={status} className="rounded-2xl bg-white p-4 ring-1 ring-blue-100 dark:bg-slate-900/80 dark:ring-blue-300/20">
                          <p className="text-2xl font-black text-slate-950 dark:text-white">{academicMetrics[status] ?? 0}</p>
                          <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{statusLabels[status]}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 grid gap-3 md:grid-cols-2">
                      {highlightedProgress.map((item: any) => (
                        <div key={item.id} className="rounded-2xl bg-white p-4 ring-1 ring-blue-100 dark:bg-slate-900/80 dark:ring-blue-300/20">
                          <p className="text-sm font-black text-slate-900 dark:text-white">{item.subject?.name}</p>
                          <p className="mt-1 text-xs font-semibold text-slate-500">
                            {statusLabels[item.status] ?? item.status}
                            {item.score !== null && item.score !== undefined ? ` · Nota ${item.score}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </section>
            )}

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/70 print:hidden">
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Portfolio social</p>
                  <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Publicaciones recientes</h2>
                </div>
                {(userPosts.length > 4 || hasMorePosts) && (
                  <button
                    type="button"
                    onClick={() => setShowAllPosts((current) => !current)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-white/10 dark:text-slate-300 dark:hover:bg-blue-500/10 dark:hover:text-blue-200 print:hidden"
                  >
                    {showAllPosts ? 'Ver menos' : 'Ver todas'}
                  </button>
                )}
              </div>

              {userPostsError && visiblePosts.length === 0 ? (
                <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-300/20 dark:bg-red-500/10 dark:text-red-200">
                  <p>No se pudieron cargar las publicaciones del perfil.</p>
                  <button type="button" onClick={() => refetchUserPosts()} className="mt-2 font-semibold underline">Reintentar</button>
                </div>
              ) : userPostsLoading && visiblePosts.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">Cargando publicaciones...</p>
              ) : visiblePosts.length === 0 ? (
                <p className="rounded-2xl bg-slate-50 p-5 text-sm text-slate-500 dark:bg-slate-950/50 dark:text-slate-400">Todavia no hay publicaciones para mostrar.</p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {visiblePosts.map((post: any) => (
                    <article key={post.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-5 transition hover:border-blue-200 hover:bg-blue-50/60 dark:border-white/10 dark:bg-slate-950/50 dark:hover:border-blue-300/20 dark:hover:bg-blue-500/10 print:break-inside-avoid print:bg-white print:border-slate-200">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-100">
                          {post.subject?.name || 'Publicacion'}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">{formatDate(post.publishDate)}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-black text-slate-950 dark:text-white">{post.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{post.content}</p>
                    </article>
                  ))}
                </div>
              )}
              {showAllPosts && hasMorePosts && (
                <div className="mt-4 space-y-2">
                  {loadMorePostsError && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-300/20 dark:bg-red-500/10 dark:text-red-200">
                      No se pudo cargar la página siguiente. Las publicaciones visibles se conservaron.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={loadMorePosts}
                    disabled={loadingMorePosts}
                    className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-blue-500/10 dark:hover:text-blue-200"
                  >
                    {loadingMorePosts ? 'Cargando...' : loadMorePostsError ? 'Reintentar' : 'Cargar más publicaciones'}
                  </button>
                </div>
              )}
              {showAllPosts && userPosts.length > 0 && !hasMorePosts && (
                <p className="mt-4 text-center text-sm font-semibold text-slate-500 dark:text-slate-400">No hay más publicaciones.</p>
              )}
            </section>
          </main>
        </div>
      </div>
      </div>
      {showPrintPreview && (
        <div
          ref={printPreviewDialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Previsualización de CV ATS"
          className="fixed inset-0 z-[100] bg-slate-950/80 p-4 backdrop-blur-sm print:static print:inset-auto print:z-auto print:bg-white print:p-0 print:backdrop-blur-0"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowPrintPreview(false);
          }}
        >
          <div className="mx-auto flex h-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-100 shadow-2xl print:block print:h-auto print:max-w-none print:overflow-visible print:rounded-none print:border-0 print:bg-white print:shadow-none">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 print:hidden">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-700">Previsualización de CV</p>
                <h2 className="mt-1 text-lg font-black text-slate-950">PDF optimizado para ATS</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrintPreview(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  onClick={printCv}
                  disabled={isPrinting}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
                >
                  <i className="fa-solid fa-print" />
                  {isPrinting ? 'Preparando...' : 'Imprimir / guardar PDF'}
                </button>
              </div>
            </div>
            {printError && (
              <p role="alert" className="border-b border-red-200 bg-red-50 px-5 py-2 text-sm font-semibold text-red-700 print:hidden">
                {printError}
              </p>
            )}
            <div className="min-h-0 flex-1 overflow-auto bg-slate-200/70 py-6 print:overflow-visible print:bg-white print:py-0">
              <CVATSPrintTemplate ref={cvDocumentRef} data={printCvData} activeTheme="graphite" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
