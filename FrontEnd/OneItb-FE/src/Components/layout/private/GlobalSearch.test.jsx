import React from 'react';
import { useQuery } from '@apollo/client';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SEARCH_PUBLIC_PROFILES } from '../../../data/graphql/queries/searchPublicProfiles';
import { GlobalSearch } from './GlobalSearch';

vi.mock('@apollo/client', async (importOriginal) => ({
  ...await importOriginal(),
  useQuery: vi.fn(),
}));
vi.mock('../../../hooks/useAuth', () => ({
  default: () => ({
    auth: { id: 'viewer', role: 'Estudiante' },
    isAuthenticated: true,
    token: 'test-token',
    sessionVersion: 1,
  }),
}));

const student = {
  id: 'student',
  fullName: 'Ana López',
  role: 'Estudiante',
  careers: ['Desarrollo de Software'],
  canViewSensitiveProfile: true,
};

const renderSearch = () => render(
  <MemoryRouter initialEntries={['/feed']}>
    <Routes>
      <Route path="/feed" element={<GlobalSearch />} />
      <Route path="/profile/student" element={<h1>Perfil de Ana</h1>} />
    </Routes>
  </MemoryRouter>,
);

const enterSearch = (term) => {
  fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));
  const input = screen.getByRole('textbox', { name: 'Buscar publicaciones o perfiles' });
  fireEvent.change(input, { target: { value: term } });
};

describe('GlobalSearch profiles', () => {
  let profilesResult;

  beforeEach(() => {
    profilesResult = {};
    vi.mocked(useQuery).mockImplementation((query, options) =>
      query === SEARCH_PUBLIC_PROFILES && !options.skip ? profilesResult : {});
  });

  it.each(['Ana', 'Ana López'])('requests ten matches for %s and opens the student profile', (term) => {
    profilesResult = { data: { searchPublicProfiles: [student] } };
    renderSearch();
    enterSearch(term);

    expect(useQuery).toHaveBeenCalledWith(SEARCH_PUBLIC_PROFILES, expect.objectContaining({
      variables: { searchTerm: term, first: 10 },
      skip: false,
    }));
    const profile = screen.getByRole('button', { name: 'Ana López' });
    expect(profile).toHaveAccessibleDescription('Estudiante - Desarrollo de Software');
    fireEvent.click(profile);
    expect(screen.getByRole('heading', { name: 'Perfil de Ana' })).toBeInTheDocument();
  });

  it.each([
    [{ loading: true }, 'status', 'Buscando perfiles…'],
    [{ error: new Error('network') }, 'alert', 'No se pudieron buscar perfiles.'],
  ])('shows the request state without claiming there are no matches', (result, role, message) => {
    profilesResult = result;
    renderSearch();
    enterSearch('Ana');

    expect(screen.getByRole(role)).toHaveTextContent(message);
    expect(screen.queryByText('Sin perfiles coincidentes.')).not.toBeInTheDocument();
  });

  it('announces no matches after a successful empty response', () => {
    profilesResult = { data: { searchPublicProfiles: [] } };
    renderSearch();
    enterSearch('Ana');

    expect(screen.getByRole('status')).toHaveTextContent('Sin perfiles coincidentes.');
  });

  it('keeps private career details hidden and restores focus after Escape', () => {
    profilesResult = { data: { searchPublicProfiles: [{ ...student, canViewSensitiveProfile: false }] } };
    renderSearch();
    enterSearch('Ana');

    expect(screen.getByText('Estudiante - Perfil privado')).toBeInTheDocument();
    expect(screen.queryByText('Desarrollo de Software')).not.toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByRole('button', { name: 'Buscar' })).toHaveFocus();
  });
});
