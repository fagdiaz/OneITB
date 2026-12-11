import React from 'react';
import { InMemoryCache } from '@apollo/client';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import {
  APPLICATION_CV,
  CLOSE_JOB_OFFER,
  GET_EMPLOYMENT_APPLICATION,
  GET_JOB_OFFERS,
  GET_MY_JOB_OFFERS,
  UPDATE_JOB_OFFER,
} from '../../data/graphql/jobs';
import { EmployerJobOffers } from './EmployerJobOffers';

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({ auth: { role: 'Empleador' } }),
}));

const applicant = {
  __typename: 'User', id: 'ana', firstName: 'Ana', lastName: 'Pérez',
  fullName: 'Ana Pérez', role: 'Egresado', avatarUrl: '/uploads/ana.png', isActive: true,
};
const application = {
  __typename: 'JobApplication', id: 'app-1', status: 'PENDING',
  appliedAt: '2026-12-10T12:00:00Z', applicant,
};
const offer = {
  __typename: 'JobOffer', id: 'offer-1', title: 'Desarrollador junior', company: 'Beltrán',
  description: 'Puesto inicial', location: 'Avellaneda', isActive: true, createdAt: '2026-12-09T12:00:00Z',
  applications: [application],
  employer: { __typename: 'User', id: 'company', fullName: 'Empleador', role: 'Empleador', avatarUrl: null },
};

const offersPage = (nodes) => ({
  __typename: 'JobOffersConnection',
  nodes,
  pageInfo: { __typename: 'PageInfo', hasNextPage: false, endCursor: null },
  totalCount: nodes.length,
});
const listMock = (nodes = [offer]) => ({
  request: { query: GET_MY_JOB_OFFERS, variables: { first: 50 } },
  result: { data: { myJobOffers: offersPage(nodes) } },
});
const cvMock = (id) => ({
  request: { query: APPLICATION_CV, variables: { applicationId: id } },
  result: { data: { applicationCv: null } },
});
const targetMock = (id, applicantId) => ({
  request: { query: GET_EMPLOYMENT_APPLICATION, variables: { applicationId: id } },
  result: { data: { employmentApplication: {
    __typename: 'ApplicationSummary', id, applicantId, jobOfferId: offer.id,
    status: 'PENDING', appliedAt: application.appliedAt,
  } } },
});

const renderOffers = (mocks, { cache, entry = '/empleos/mis-ofertas', links = null } = {}) => render(
  <MockedProvider mocks={mocks} cache={cache}>
    <MemoryRouter initialEntries={[entry]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      {links}
      <Routes>
        <Route path="/empleos/mis-ofertas" element={<EmployerJobOffers />} />
        <Route path="/profile/:id" element={<h1>Perfil del postulante</h1>} />
      </Routes>
    </MemoryRouter>
  </MockedProvider>,
);

it('edits and closes an offer while keeping its applicants available', async () => {
  const cache = new InMemoryCache({
    typePolicies: { Query: { fields: { jobOffers: { keyArgs: ['onlyActive', 'where'] } } } },
  });
  const boardQuery = { query: GET_JOB_OFFERS, variables: { onlyActive: true, first: 50 } };
  cache.writeQuery({ ...boardQuery, data: { jobOffers: offersPage([offer]) } });
  renderOffers([
    listMock(),
    {
      request: { query: UPDATE_JOB_OFFER, variables: {
        jobOfferId: offer.id, title: 'Desarrollador web', company: offer.company,
        description: offer.description, location: offer.location,
      } },
      result: { data: { updateJobOffer: {
        __typename: 'JobOffer', id: offer.id, title: 'Desarrollador web',
        company: offer.company, description: offer.description, location: offer.location,
      } } },
    },
    {
      request: { query: CLOSE_JOB_OFFER, variables: { jobOfferId: offer.id } },
      result: { data: { closeJobOffer: { __typename: 'JobOffer', id: offer.id, isActive: false } } },
    },
    cvMock(application.id),
  ], { cache });

  fireEvent.click(await screen.findByRole('button', { name: 'Editar' }));
  const editDialog = screen.getByRole('dialog', { name: 'Editar oferta' });
  fireEvent.change(within(editDialog).getByLabelText('Título'), { target: { value: '  Desarrollador web  ' } });
  fireEvent.click(within(editDialog).getByRole('button', { name: 'Guardar cambios' }));
  expect(await screen.findByRole('heading', { name: 'Desarrollador web' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Cerrar oferta' }));
  fireEvent.click(within(screen.getByRole('dialog', { name: 'Cerrar oferta' }))
    .getByRole('button', { name: 'Confirmar cierre' }));
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Oferta cerrada.'));
  expect(screen.queryByRole('button', { name: 'Editar' })).not.toBeInTheDocument();
  expect(cache.readQuery(boardQuery)).toBeNull();

  const avatar = screen.getByRole('img', { name: 'Avatar de Ana' });
  fireEvent.error(avatar);
  expect(screen.queryByRole('img', { name: 'Avatar de Ana' })).not.toBeInTheDocument();
  expect(screen.getByLabelText('Avatar de Ana')).toHaveTextContent('AP');
  fireEvent.click(screen.getByRole('button', { name: /Ana Pérez/ }));
  const candidate = screen.getByRole('dialog', { name: 'Ana Pérez' });
  expect(await within(candidate).findByText('Esta postulación no incluyó un CV guardado')).toBeInTheDocument();
  const profile = within(candidate).getByRole('link', { name: 'Ver perfil del postulante' });
  expect(profile).toHaveAttribute('href', '/profile/ana');
  fireEvent.click(profile);
  expect(await screen.findByRole('heading', { name: 'Perfil del postulante' })).toBeInTheDocument();
});

it('switches notification targets in place and links only to active applicant profiles', async () => {
  const first = 'app-2';
  const second = 'app-3';
  renderOffers([listMock([]), targetMock(first, 'ana'), targetMock(second, null), cvMock(first), cvMock(second)], {
    entry: `/empleos/mis-ofertas?applicationId=${first}`,
    links: <Link to={`/empleos/mis-ofertas?applicationId=${second}`}>Abrir otra postulación</Link>,
  });

  const profile = await screen.findByRole('link', { name: 'Ver perfil del postulante' });
  expect(profile).toHaveAttribute('href', '/profile/ana');
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
  fireEvent.click(screen.getByRole('link', { name: 'Abrir otra postulación' }));
  const candidate = await screen.findByRole('dialog', { name: 'Candidatura' });
  expect(await within(candidate).findByText('Esta postulación no incluyó un CV guardado')).toBeInTheDocument();
  expect(within(candidate).queryByRole('link', { name: 'Ver perfil del postulante' })).not.toBeInTheDocument();
});

it('reopens a prior candidate after an unavailable notification target', async () => {
  const first = 'app-2';
  const missing = 'app-404';
  renderOffers([
    listMock([]), targetMock(first, 'ana'), cvMock(first),
    {
      request: { query: GET_EMPLOYMENT_APPLICATION, variables: { applicationId: missing } },
      result: { data: { employmentApplication: null } },
    },
    targetMock(first, 'ana'), cvMock(first),
  ], {
    entry: `/empleos/mis-ofertas?applicationId=${first}`,
    links: <>
      <Link to={`/empleos/mis-ofertas?applicationId=${missing}`}>Postulación no disponible</Link>
      <Link to={`/empleos/mis-ofertas?applicationId=${first}`}>Volver a la postulación</Link>
    </>,
  });

  expect(await screen.findByRole('link', { name: 'Ver perfil del postulante' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
  fireEvent.click(screen.getByRole('link', { name: 'Postulación no disponible' }));
  expect(await screen.findByText(/postulación solicitada no está disponible/i)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Volver a la postulación' }));
  expect(await screen.findByRole('link', { name: 'Ver perfil del postulante' })).toHaveAttribute('href', '/profile/ana');
});
