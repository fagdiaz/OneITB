const participationTiers = [
  { id: 'iron', label: 'Hierro', lightColor: '#7C6A58', darkColor: '#A89582' },
  { id: 'bronze', label: 'Bronce', lightColor: '#B45309', darkColor: '#D98A4E' },
  { id: 'silver', label: 'Plata', lightColor: '#64748B', darkColor: '#94A3B8' },
  { id: 'gold', label: 'Oro', lightColor: '#D97706', darkColor: '#EAB308' },
  { id: 'platinum', label: 'Platino', lightColor: '#0891B2', darkColor: '#38BDF8' },
  { id: 'diamond', label: 'Diamante', lightColor: '#2563EB', darkColor: '#818CF8' },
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
