import { describe, expect, it } from 'vitest';
import {
  buildNavigationItems,
  formatNavigationBadge,
  isNavigationItemActive,
} from './navigationItems';

describe('navigationItems', () => {
  it.each([
    ['Estudiante', []], ['Egresado', []], ['Profesor', []], ['Empleador', []],
    ['Moderador', ['moderation']], ['Administrador', ['admin']],
  ])('exposes the job board in the %s navigation', (role, sections) => {
    const items = buildNavigationItems({ role });
    expect(items.map(({ id }) => id)).toEqual(['messages', 'academic', 'jobs', ...sections]);
    expect(items[2]).toMatchObject({ label: 'Ofertas laborales', to: '/empleos' });
  });

  it('does not mark the jobs root active while managing applications', () => {
    const jobs = buildNavigationItems({ role: 'Egresado' }).find((item) => item.id === 'jobs');
    const employerJobs = buildNavigationItems({ role: 'Empleador' }).find((item) => item.id === 'jobs');
    expect(isNavigationItemActive(jobs, '/empleos/mis-ofertas')).toBe(false);
    expect(isNavigationItemActive(employerJobs, '/empleos/mis-ofertas')).toBe(true);
  });

  it('bounds visible badge labels', () => {
    expect(formatNavigationBadge(0)).toBeNull();
    expect(formatNavigationBadge(3)).toBe('3');
    expect(formatNavigationBadge(14)).toBe('9+');
  });
});
