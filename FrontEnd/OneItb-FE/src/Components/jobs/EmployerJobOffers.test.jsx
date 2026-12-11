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
  UPDATE_APPLICATION_STATUS,
  UPDATE_JOB_OFFER,
} from '../../data/graphql/jobs';
import { GET_CAREERS } from '../../data/graphql/queries/careers';
import { EmployerJobOffers } from './EmployerJobOffers';

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({ auth: { id: 'company', role: 'Empleador' } }),
}));

const applicant = {
  __typename: 'User', id: 'ana', firstName: 'Ana', lastName: 'Pérez',
  fullName: 'Ana Pérez', role: 'Egresado', avatarUrl: '/uploads/ana.png', isActive: true,
};
const application = {
  __typename: 'JobApplication', id: 'app-1', status: 'PENDING',
  appliedAt: '2026-12-10T12:00:00Z', applicant,
};
const career = { __typename: 'Career', id: 3, name: 'Informática', code: 'INF', isActive: true };
const offer = {
  isHighPriority: true,
  targetCareers: [{ __typename: 'JobOfferCareer', career }],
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
const cvMock = (id, cv = null) => ({
  request: { query: APPLICATION_CV, variables: { applicationId: id } },
  result: { data: { applicationCv: cv } },
});
const targetMock = (id, applicantId) => ({
  request: { query: GET_EMPLOYMENT_APPLICATION, variables: { applicationId: id } },
  result: { data: { employmentApplication: {
    __typename: 'ApplicationSummary', id, applicantId, jobOfferId: offer.id,
    status: 'PENDING', appliedAt: application.appliedAt,
  } } },
});

it('filters owned offers by open or closed status independently of application status', async () => {
  renderOffers([listMock([
    offer,
    { ...offer, id: 'closed', isActive: false, title: 'Oferta histórica' },
    { ...offer, id: 'foreign', title: 'Oferta ajena', employer: { ...offer.employer, id: 'other' } },
  ])]);
  expect(await screen.findByRole('heading', { name: 'Desarrollador junior' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Oferta ajena' })).not.toBeInTheDocument();
  const filter = screen.getByRole('combobox', { name: 'Estado de la oferta' });
  fireEvent.change(filter, { target: { value: 'open' } });
  expect(screen.queryByRole('heading', { name: 'Oferta histórica' })).not.toBeInTheDocument();
  fireEvent.change(filter, { target: { value: 'closed' } });
  fireEvent.click(screen.getByRole('button', { name: 'Revisados' }));
  expect(screen.getByRole('heading', { name: 'Oferta histórica' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Desarrollador junior' })).not.toBeInTheDocument();
  expect(screen.getByText('No hay postulantes para este filtro.')).toBeInTheDocument();
});

it('offers a direct chat and explains when the applicant has no shared email', async () => {
  renderOffers([listMock(), cvMock(application.id)]);
  expect(await screen.findByRole('link', { name: 'Enviar mensaje' }))
    .toHaveAttribute('href', '/mensajes?userId=ana');
  fireEvent.click(screen.getByRole('button', { name: 'Convocar por correo' }));
  expect(await screen.findByText('El postulante no compartió un correo en su CV.')).toBeInTheDocument();
});

it('prefills the invitation from the CV and downloads a multipage PDF next to print', async () => {
  const cv = {
    __typename: 'ApplicationCv', schemaVersion: 1, name: 'Ana Pérez', title: 'Analista',
    email: 'ana+empleos@example.test', phone: null, careerNames: [], linkedIn: null, website: null,
    summary: 'Experiencia profesional <verificada>\n'.repeat(120), experience: [], education: [], projects: [], skills: [], languages: [],
  };
  renderOffers([listMock(), cvMock(application.id, cv), cvMock(application.id, cv)]);
  const openEmail = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  try {
    fireEvent.click(await screen.findByRole('button', { name: 'Convocar por correo' }));
    const email = await screen.findByRole('link', { name: 'Abrir correo de convocatoria' });
    const href = email.getAttribute('href');
    expect(href).toContain('mailto:ana%2Bempleos@example.test?subject=Entrevista');
    expect(decodeURIComponent(href)).toContain('coordinar una entrevista');
    expect(openEmail.mock.contexts[0].href).toBe(href);
  } finally {
    openEmail.mockRestore();
  }

  fireEvent.click(screen.getByRole('button', { name: /Ana Pérez/ }));
  const dialog = screen.getByRole('dialog', { name: 'Ana Pérez' });
  const download = await within(dialog).findByRole('button', { name: 'Descargar CV' });
  expect(within(dialog).getByRole('button', { name: 'Imprimir CV' })).toBeInTheDocument();
  const createUrl = vi.fn(() => 'blob:cv');
  const originalUrl = globalThis.URL;
  vi.stubGlobal('URL', Object.assign(class extends originalUrl {}, { createObjectURL: createUrl, revokeObjectURL: vi.fn() }));
  vi.useFakeTimers();
  const linkClick = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
    expect(this.download).toBe('CV_Pérez_Ana.pdf');
  });
  try {
    fireEvent.click(download);
    expect(linkClick).toHaveBeenCalledOnce();
    const blob = createUrl.mock.calls[0][0];
    expect(blob.type).toBe('application/pdf');
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    const pdf = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(blob);
    });
    expect(pdf).toMatch(/^%PDF-1\.4/);
    expect(pdf).toContain('/WinAnsiEncoding');
    expect(pdf).toContain('<416e612050e972657a> Tj');
    expect(Number(pdf.match(/\/Count (\d+)/)[1])).toBeGreaterThan(1);
    const xref = Number(pdf.match(/startxref\n(\d+)/)[1]);
    expect(pdf.slice(xref, xref + 4)).toBe('xref');
  } finally {
    linkClick.mockRestore();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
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

it.each([
  ['REVIEWED', 'Revisado', false],
  ['REJECTED', 'Rechazado', true],
])('reverts %s only after confirmation', async (status, label, fromDialog) => {
  const reviewed = { ...application, status };
  const result = vi.fn(() => ({ data: { updateApplicationStatus: application } }));
  renderOffers([
    listMock([{ ...offer, applications: [reviewed] }]),
    cvMock(application.id),
    {
      request: { query: UPDATE_APPLICATION_STATUS, variables: { applicationId: application.id, status: 'PENDING' } },
      result,
    },
  ]);
  const candidate = await screen.findByRole('button', { name: /Ana Pérez/ });
  if (fromDialog) fireEvent.click(candidate);
  const scope = fromDialog ? within(screen.getByRole('dialog')) : screen;
  const button = scope.getByRole('button', { name: label, pressed: true });
  fireEvent.click(button);
  let dialog = screen.getByRole('dialog', { name: 'Revertir estado' });
  expect(dialog).toHaveAccessibleDescription(`¿Estás seguro de que querés revertir el estado de «${label}» a «Pendiente»?`);
  fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
  expect(screen.queryByRole('dialog', { name: 'Revertir estado' })).not.toBeInTheDocument();
  expect(result).not.toHaveBeenCalled();
  fireEvent.click(button);
  dialog = screen.getByRole('dialog', { name: 'Revertir estado' });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Aceptar' }));
  expect(await screen.findByText('Estado de postulacion actualizado.')).toBeInTheDocument();
  expect(screen.getByText('Pendiente')).toBeInTheDocument();
  expect(result).toHaveBeenCalledOnce();
});

it('edits and closes an offer while keeping its applicants available', async () => {
  const cache = new InMemoryCache({
    typePolicies: { Query: { fields: { jobOffers: { keyArgs: ['onlyActive', 'where'] } } } },
  });
  const boardQuery = { query: GET_JOB_OFFERS, variables: { onlyActive: true, first: 50 } };
  cache.writeQuery({ ...boardQuery, data: { jobOffers: offersPage([offer]) } });
  renderOffers([
    listMock(),
    { request: { query: GET_CAREERS }, result: { data: { careers: [career] } } },
    {
      request: { query: UPDATE_JOB_OFFER, variables: {
        jobOfferId: offer.id, title: 'Desarrollador web', company: offer.company,
        description: offer.description, location: offer.location, careerIds: [career.id],
      } },
      result: { data: { updateJobOffer: {
        __typename: 'JobOffer', id: offer.id, title: 'Desarrollador web',
        company: offer.company, description: offer.description, location: offer.location,
        targetCareers: offer.targetCareers, isHighPriority: true,
      } } },
    },
    {
      request: { query: CLOSE_JOB_OFFER, variables: { jobOfferId: offer.id } },
      result: { data: { closeJobOffer: { __typename: 'JobOffer', id: offer.id, isActive: false } } },
    },
    cvMock(application.id),
  ], { cache });

  fireEvent.click(await screen.findByRole('button', { name: 'Editar' }));
  expect(screen.getByText('Destacada')).toBeVisible();
  const editDialog = screen.getByRole('dialog', { name: 'Editar oferta' });
  const checkbox = await within(editDialog).findByRole('checkbox', { name: career.name });
  expect(checkbox).toBeChecked();
  fireEvent.click(checkbox);
  expect(within(editDialog).getByRole('button', { name: 'Guardar cambios' })).toBeDisabled();
  fireEvent.click(checkbox);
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
