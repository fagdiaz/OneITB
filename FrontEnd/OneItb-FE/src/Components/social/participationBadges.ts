const participationTiers = [
  { id: 'iron', label: 'Hierro', style: 'border-zinc-400 bg-zinc-800 text-zinc-100', accent: null },
  { id: 'bronze', label: 'Bronce', style: 'border-orange-400 bg-linear-to-br from-orange-800 to-amber-950 text-orange-100 shadow-sm', accent: null },
  { id: 'silver', label: 'Plata', style: 'border-slate-300 bg-linear-to-br from-slate-500 to-slate-800 text-white shadow-[0_0_6px_#94a3b866]', accent: null },
  { id: 'gold', label: 'Oro', style: 'border-amber-300 bg-linear-to-br from-amber-200 to-yellow-500 text-amber-950 shadow-[0_0_10px_#fbbf2480]', accent: null },
  { id: 'platinum', label: 'Platino', style: 'border-violet-400 bg-linear-to-br from-white via-violet-100 to-violet-300 text-violet-950 shadow-[0_0_12px_#c4b5fd99]', accent: 'rounded-full bg-violet-800' },
  { id: 'diamond', label: 'Diamante', style: 'border-cyan-400 bg-linear-to-br from-sky-100 via-cyan-200 to-violet-300 text-sky-950 ring-1 ring-cyan-400 shadow-[0_0_14px_#67e8f9b3]', accent: 'rotate-45 rounded-[1px] bg-sky-800' },
] as const;

export const participationBadges = [
  {
    metric: 'totalPosts',
    thresholds: [1, 5, 10, 25, 50, 100],
    icon: 'fa-pen-nib',
    label: 'Publicador',
    singular: 'publicación',
    plural: 'publicaciones',
  },
  {
    metric: 'totalComments',
    thresholds: [3, 10, 20, 40, 75, 150],
    icon: 'fa-comments',
    label: 'Conversador',
    singular: 'comentario',
    plural: 'comentarios',
  },
  {
    metric: 'totalLikesReceived',
    thresholds: [5, 15, 25, 60, 120, 250],
    icon: 'fa-star',
    label: 'Valorado',
    singular: 'Me gusta recibido',
    plural: 'Me gusta recibidos',
  },
] as const;

export type ParticipationBadge = (typeof participationBadges)[number];
export type ParticipationMetrics = Partial<Record<ParticipationBadge['metric'], number>>;

// Contadores y umbral -> comprueba el mínimo de participación -> estado de la insignia
export const hasParticipationBadge = (metrics: ParticipationMetrics | null | undefined, badge: ParticipationBadge) =>
  (metrics?.[badge.metric] ?? 0) >= badge.thresholds[0];

// Métrica y umbrales ordenados -> localiza el primer umbral pendiente -> rango actual y siguiente
export const getParticipationRank = (metrics: ParticipationMetrics | null | undefined, badge: ParticipationBadge) => {
  const count = metrics?.[badge.metric] ?? 0;
  const nextIndex = badge.thresholds.findIndex((threshold) => count < threshold);
  const tier = nextIndex === -1 ? participationTiers[participationTiers.length - 1] : participationTiers[nextIndex - 1];
  const next = nextIndex === -1 ? null : { tier: participationTiers[nextIndex], threshold: badge.thresholds[nextIndex] };
  return { count, tier, next };
};
