import React from 'react';
import { InMemoryCache } from '@apollo/client';
import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { TOGGLE_PHONE_PRIVACY, TOGGLE_PROFILE_PRIVACY } from '../../data/graphql/mutations/updateProfile';
import { GET_MY_ACADEMIC_PROGRESS } from '../../data/graphql/queries/academic';
import { GET_PUBLIC_PROFILE } from '../../data/graphql/queries/publicProfile';
import { GET_MY_FOLLOWED_USER_IDS } from '../../data/graphql/social';
import { UserProfile } from './UserProfile';

const session = vi.hoisted(() => ({ auth: { id: 'owner', role: 'Estudiante' }, sessionVersion: 1 }));
vi.mock('../../hooks/useAuth', () => ({ default: () => session }));
vi.mock('../../hooks/useInquiryPage', () => ({
  useInquiryPage: () => ({ items: [], loading: false }),
}));

const phone = '+54 9 11 1234-5678';
const switchName = 'Mostrar teléfono / WhatsApp en mi perfil';
const switchDescription = 'Privado por defecto. Solo visible para otros usuarios si activás esta opción y tu perfil es público.';

const query = { query: GET_PUBLIC_PROFILE, variables: { userId: 'owner' } };
const profile = {
  __typename: 'PublicProfileSummary',
  id: 'owner',
  firstName: 'Ana',
  lastName: 'Pérez',
  fullName: 'Ana Pérez',
  role: 'Estudiante',
  institutionalAccountLinked: false,
  biography: null as string | null,
  linkedIn: null,
  facebook: null,
  instagram: null,
  phone,
  isPhonePublic: false as boolean | null,
  avatarUrl: null as string | null,
  isPublicProfile: true,
  canViewSensitiveProfile: true,
  cvExperiences: [],
  cvEducations: [],
  cvProjects: [],
  cvSkills: [],
  cvLanguages: [],
  careers: [] as string[],
  employer: null as { companyName: string; publishedOffers: number; activeOffers: number } | null,
  totalPublications: 0,
  totalComments: 0,
  participationMetrics: null as { totalPosts: number; totalComments: number; totalLikesReceived: number } | null,
};

const renderProfile = (
  auth: typeof session.auth,
  overrides: Partial<typeof profile> = {},
  mutationMocks: MockedResponse[] = [],
) => {
  session.auth = auth;
  const cache = new InMemoryCache({ typePolicies: { User: { keyFields: ['id'] } } });
  const mocks = [
    { request: query, result: { data: { publicProfile: { ...profile, ...overrides } } } },
    auth.id === profile.id
      ? { request: { query: GET_MY_ACADEMIC_PROGRESS }, result: { data: { myAcademicProgress: [] } } }
      : { request: { query: GET_MY_FOLLOWED_USER_IDS }, result: { data: { myFollowedUserIds: [] } } },
    ...mutationMocks,
  ];
  render(
    <MockedProvider cache={cache} mocks={mocks}>
      <MemoryRouter initialEntries={['/profile/owner']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/profile/:id" element={<UserProfile />} />
        </Routes>
      </MemoryRouter>
    </MockedProvider>,
  );
  return cache;
};

const toggleRequest = (isPhonePublic: boolean) => ({
  query: TOGGLE_PHONE_PRIVACY,
  variables: { isPhonePublic },
});

const toggleSuccess = (isPhonePublic: boolean): MockedResponse => ({
  request: toggleRequest(isPhonePublic),
  delay: 30,
  result: { data: { togglePhonePrivacy: { __typename: 'User', id: profile.id, isPhonePublic } } },
});

it('hides follow controls when an employer visits a profile', async () => {
  renderProfile({ id: 'employer', role: 'Empleador' });
  expect(await screen.findByRole('heading', { name: profile.fullName })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /seguir|siguiendo/i })).not.toBeInTheDocument();
});

it('shows the employer company identity and offer counts without personal profile content', async () => {
  renderProfile({ id: 'owner', role: 'Empleador' }, {
    role: 'Empleador',
    avatarUrl: '/demo-uom-logo.svg',
    biography: 'Industria y formación técnica.',
    careers: ['Carrera del perfil'],
    employer: { companyName: 'Empresa UOM', publishedOffers: 12, activeOffers: 4 },
  });

  expect(await screen.findByRole('heading', { name: 'Empresa UOM' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Avatar de Empresa UOM' })).toHaveAttribute('src', '/demo-uom-logo.svg');
  expect(screen.getByText('Industria y formación técnica.')).toBeInTheDocument();
  expect(screen.getByText('Ofertas publicadas').nextElementSibling).toHaveTextContent('12');
  expect(screen.getByText('Ofertas activas').nextElementSibling).toHaveTextContent('4');
  expect(screen.queryByText('Carrera del perfil')).not.toBeInTheDocument();
  expect(screen.queryByText(/curriculum|materia aprobada|aporte en la comunidad/i)).not.toBeInTheDocument();
  expect(screen.queryByRole('list', { name: 'Insignias de participación' })).not.toBeInTheDocument();
});

describe('UserProfile participation badges', () => {
  it('shows locked badges after the owner name and explains how to reach Hierro', async () => {
    const fullName = 'Estudiante Sistemas Uno';
    renderProfile({ id: 'owner', role: 'Estudiante' }, { fullName });

    const badges = await screen.findByRole('list', { name: 'Insignias de participación' });
    const name = screen.getByRole('heading', { name: fullName, level: 1 });
    expect(name.nextElementSibling).toBe(badges);
    expect(name.parentElement).toHaveClass('sm:flex-nowrap');

    for (const [label, requirement] of [
      ['Publicador · Sin rango', 'Te falta 1 publicación para llegar a Hierro (0/1).'],
      ['Conversador · Sin rango', 'Te faltan 3 comentarios para llegar a Hierro (0/3).'],
      ['Valorado · Sin rango', 'Te faltan 5 Me gusta recibidos para llegar a Hierro (0/5).'],
    ]) {
      const badge = screen.getByRole('img', { name: label });
      expect(badge).toHaveAttribute('title', `${label}\n${requirement}`);
      expect(badge).toHaveAccessibleDescription(expect.stringContaining(requirement));
      expect(badge).not.toHaveClass('rounded-full');
      expect(badge.querySelector('i')).toHaveClass('text-zinc-400', 'opacity-50');
      expect(badge).not.toHaveTextContent(/\S/);
    }
  });

  it('shows exact next-rank progress on hover and focus, and dismisses on Escape', async () => {
    renderProfile({ id: 'owner', role: 'Estudiante' }, {
      participationMetrics: { totalPosts: 2, totalComments: 4, totalLikesReceived: 14 },
    });

    const badge = await screen.findByRole('img', { name: 'Publicador · Rango Hierro' });
    const tooltip = document.getElementById(badge.getAttribute('aria-describedby')!)!;
    expect(tooltip).toHaveAttribute('role', 'tooltip');
    expect(tooltip).toHaveClass('w-44');
    const surface = tooltip.firstElementChild;
    expect(surface).toHaveClass('border-slate-700/80', 'bg-slate-900/95', 'text-white', 'shadow-xl',
      'px-2.5', 'py-1.5', 'text-[11px]', 'leading-snug');
    expect(surface?.className).not.toMatch(/\bdark:/);
    expect(screen.getByRole('img', { name: 'Valorado · Rango Hierro' })).toHaveAccessibleDescription(
      expect.stringContaining('Te falta 1 Me gusta recibido para llegar a Bronce (14/15).'),
    );
    expect(tooltip).not.toBeVisible();
    fireEvent.mouseEnter(badge);
    expect(tooltip).toBeVisible();
    expect(tooltip).toHaveTextContent('Te faltan 3 publicaciones para llegar a Bronce (2/5).');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(tooltip).not.toBeVisible();
    expect(badge).not.toHaveAttribute('title');
    fireEvent.mouseLeave(badge);

    act(() => badge.focus());
    expect(badge).toHaveFocus();
    expect(tooltip).toBeVisible();
    fireEvent.keyDown(badge, { key: 'Escape' });
    expect(badge).toHaveFocus();
    expect(tooltip).not.toBeVisible();
    act(() => badge.blur());
    act(() => badge.focus());
    expect(tooltip).toBeVisible();
  });

  it.each([
    ['Hierro', 'iron', '#A89582', 1, 3, 5],
    ['Bronce', 'bronze', '#D98A4E', 5, 10, 15],
    ['Plata', 'silver', '#94A3B8', 10, 20, 25],
    ['Oro', 'gold', '#EAB308', 25, 40, 60],
    ['Platino', 'platinum', '#38BDF8', 50, 75, 120],
    ['Diamante', 'diamond', '#818CF8', 100, 150, 250],
  ])('applies %s styles at the exact thresholds for all three badges', async (tier, id, color, posts, comments, likes) => {
    renderProfile({ id: 'owner', role: 'Estudiante' }, {
      participationMetrics: { totalPosts: posts, totalComments: comments, totalLikesReceived: likes },
    });

    await screen.findByRole('list', { name: 'Insignias de participación' });
    for (const name of ['Publicador', 'Conversador', 'Valorado']) {
      const badge = screen.getByRole('img', { name: `${name} · Rango ${tier}` });
      expect(badge).toHaveAttribute('data-tier', id);
      expect(badge).not.toHaveClass('rounded-full');
      expect(badge.querySelector('i')?.style.getPropertyValue('--badge-dark')).toBe(color);
      expect(badge.querySelector('i')).not.toHaveClass('opacity-50');
    }
    if (tier === 'Diamante') {
      const badge = screen.getByRole('img', { name: 'Valorado · Rango Diamante' });
      const maxRank = 'Valorado · Rango Diamante (rango máximo · 250 Me gusta recibidos)';
      expect(badge).toHaveAttribute('title', maxRank);
      act(() => badge.focus());
      expect(screen.getByRole('tooltip')).toHaveTextContent(maxRank);
    }
  });

  it('shows visitors only earned icon badges with recognition text after the name', async () => {
    renderProfile({ id: 'visitor', role: 'Estudiante' }, {
      participationMetrics: { totalPosts: 12, totalComments: 2, totalLikesReceived: 5 },
    });

    const badges = await screen.findByRole('list', { name: 'Insignias de participación' });
    expect(screen.getByRole('heading', { name: profile.fullName, level: 1 }).nextElementSibling).toBe(badges);
    expect(within(badges).getAllByRole('listitem')).toHaveLength(2);
    expect(within(badges).getByRole('img', { name: 'Valorado · Rango Hierro' })).toHaveAccessibleDescription(
      expect.stringContaining('Alcanzó el rango Hierro (5 Me gusta recibidos).'),
    );
    const earned = within(badges).getByRole('img', { name: 'Publicador · Rango Plata' });
    expect(earned).toHaveAttribute('data-tier', 'silver');
    expect(earned).toHaveAccessibleDescription(expect.stringContaining('Alcanzó el rango Plata (12 publicaciones).'));
    expect(earned).not.toHaveTextContent(/\S/);
    expect(within(badges).queryByRole('img', { name: /Sin rango/ })).not.toBeInTheDocument();
  });
});

describe('profile phone privacy', () => {
  it('saves each switch independently and emits a toast for each confirmed change', async () => {
    const toast = vi.fn();
    window.addEventListener('oneitb:toast', toast);
    try {
      const profileRequest = { query: TOGGLE_PROFILE_PRIVACY, variables: { isPublic: false } };
      const profileResult = vi.fn(() => ({ data: { toggleProfilePrivacy: {
        id: profile.id, success: true, message: 'Actualizado',
      } } }));
      const cache = renderProfile({ id: 'owner', role: 'Estudiante' }, {}, [
        { request: profileRequest, result: profileResult }, toggleSuccess(true),
      ]);
      const profileControl = await screen.findByRole('switch', { name: 'Perfil público' });
      const phoneControl = screen.getByRole('switch', { name: switchName });
      expect(profileControl).toBeChecked();
      expect(phoneControl).not.toBeChecked();

      fireEvent.click(profileControl);
      await waitFor(() => expect(profileControl).not.toBeChecked());
      expect(profileResult).toHaveBeenCalledTimes(1);
      expect(phoneControl).not.toBeChecked();
      expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ detail: {
        type: 'PROFILE_PRIVACY', message: 'Tu perfil ahora es privado.',
      } }));

      fireEvent.click(phoneControl);
      await waitFor(() => expect(phoneControl).toBeChecked());
      expect(profileControl).not.toBeChecked();
      expect(toast).toHaveBeenCalledTimes(2);
      expect(toast).toHaveBeenLastCalledWith(expect.objectContaining({ detail: {
        type: 'PROFILE_PRIVACY', message: 'Activaste la opción de mostrar teléfono / WhatsApp.',
      } }));
      expect(cache.readQuery<{ publicProfile: typeof profile }>(query)?.publicProfile)
        .toMatchObject({ isPublicProfile: false, isPhonePublic: true });
    } finally {
      window.removeEventListener('oneitb:toast', toast);
    }
  });

  it('updates the owner switch and private badge only after saving each value', async () => {
    const cache = renderProfile(
      { id: 'owner', role: 'Estudiante' },
      {},
      [toggleSuccess(true), toggleSuccess(false)],
    );
    const control = await screen.findByRole('switch', { name: switchName });
    expect(control).toHaveAccessibleDescription(switchDescription);
    expect(control).not.toBeChecked();
    expect(screen.getByRole('link', { name: /WhatsApp.*Privado/ })).toHaveAttribute('href', 'https://wa.me/5491112345678');

    fireEvent.click(control);
    expect(control).not.toBeChecked();
    expect(control).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Guardando');
    await waitFor(() => expect(control).toBeChecked());
    expect(control).toHaveAttribute('aria-disabled', 'false');
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
    expect(cache.readQuery<{ publicProfile: typeof profile }>(query)?.publicProfile?.isPhonePublic).toBe(true);

    fireEvent.click(control);
    await waitFor(() => expect(control).not.toBeChecked());
    expect(screen.getByText('Privado')).toBeInTheDocument();
    expect(cache.readQuery<{ publicProfile: typeof profile }>(query)?.publicProfile?.isPhonePublic).toBe(false);
  });

  it('preserves the prior setting after a save failure and allows retry', async () => {
    renderProfile(
      { id: 'owner', role: 'Estudiante' },
      {},
      [{ request: toggleRequest(true), error: new Error('Network unavailable') }, toggleSuccess(true)],
    );
    const control = await screen.findByRole('switch', { name: switchName });
    fireEvent.click(control);
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo guardar la privacidad del teléfono.');
    expect(control).not.toBeChecked();

    fireEvent.click(control);
    await waitFor(() => expect(control).toBeChecked());
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([null, '', '   '])('omits the contact link for a visitor when the phone is %j', async (hiddenPhone) => {
    renderProfile({ id: 'visitor', role: 'Estudiante' }, { phone: hiddenPhone, isPhonePublic: null });
    expect(await screen.findByText('Sin canales de contacto cargados.')).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /WhatsApp|Teléfono/ })).not.toBeInTheDocument();
  });

  it('shows a server-authorized public phone to a visitor when its privacy flag is masked', async () => {
    renderProfile({ id: 'visitor', role: 'Estudiante' }, { isPhonePublic: null });
    expect(await screen.findByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/5491112345678');
    expect(screen.queryByText('Privado')).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it.each(['Administrador', 'Moderador'])('shows the private badge without a switch to %s', async (role) => {
    renderProfile({ id: 'staff', role });
    expect(await screen.findByRole('link', { name: /WhatsApp.*Privado/ })).toHaveAttribute('href', 'https://wa.me/5491112345678');
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });
});
