import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET_CAREERS } from '../../data/graphql/queries/careers';
import { JobBoard } from './JobBoard';

const offerId = '10000000-0000-0000-0000-000000000001';
const availableOffer = {
  id: offerId,
  title: 'Desarrollador Junior',
  company: 'Beltran Tech',
  description: 'Primera experiencia profesional.',
  location: 'Avellaneda',
  createdAt: '2026-07-12T12:00:00Z',
  applications: [],
  employer: { fullName: 'Empleador Demo' },
};

let currentAuth;
let currentOffers;
let subscribedOffer;
const mutate = vi.fn();

beforeEach(() => {
  currentAuth = { id: 'user-1', role: 'Estudiante' };
  currentOffers = { jobOffers: { nodes: [availableOffer] } };
  subscribedOffer = undefined;
  mutate.mockReset();
});

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({ auth: currentAuth }),
}));

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useQuery: (query) => {
      const [, refresh] = React.useReducer((version) => version + 1, 0);
      const updateQuery = React.useCallback((change) => {
        currentOffers = change(currentOffers);
        refresh();
      }, []);
      const data = query === GET_CAREERS ? { careers: [
        { id: 1, name: 'Informática' }, { id: 2, name: 'Administración' },
      ] } : currentOffers;
      return { data, loading: false, error: null, updateQuery };
    },
    useSubscription: () => ({ data: subscribedOffer }),
    useMutation: () => [mutate, { loading: false }],
  };
});

vi.mock('./ApplicationCvDialog', () => ({
  ApplyCvDialog: ({ offer, onConfirm }) => (
    <button onClick={() => onConfirm(offer.id, 'cv-1')}>Confirmar postulación</button>
  ),
}));

describe('JobBoard notification target', () => {
  it('shows employers only their own offers, including when a foreign offer is received live', () => {
    currentAuth = { id: 'user-employer', role: 'Empleador' };
    const own = { ...availableOffer, employer: { ...availableOffer.employer, id: currentAuth.id } };
    const foreign = { ...availableOffer, id: 'foreign', title: 'Oferta ajena', employer: { id: 'other' } };
    currentOffers = { jobOffers: { nodes: [own, foreign] } };
    subscribedOffer = { jobOfferCreated: { ...foreign, id: 'live', title: 'Oferta ajena en vivo' } };
    render(<MemoryRouter><JobBoard /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: own.title })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Oferta ajena/ })).not.toBeInTheDocument();
  });

  it('focuses and highlights the exact offer from the action URL', async () => {
    HTMLElement.prototype.scrollIntoView = vi.fn();
    render(
      <MemoryRouter initialEntries={[`/empleos?jobOfferId=${offerId}`]}>
        <JobBoard />
      </MemoryRouter>,
    );

    const card = screen.getByRole('article', { name: /Desarrollador Junior/i });
    await waitFor(() => expect(card).toHaveFocus());
    expect(card).toHaveClass('ring-2');
    expect(card.scrollIntoView).toHaveBeenCalled();
  });

  it('reveals an offer hidden by the active filter before focusing it', async () => {
    HTMLElement.prototype.scrollIntoView = vi.fn();
    render(
      <MemoryRouter>
        <Link to={`/empleos?jobOfferId=${offerId}`}>Ir a la oferta</Link>
        <JobBoard />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Mis postulaciones (0)' }));
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Ir a la oferta' }));

    await waitFor(() => expect(screen.getByRole('article', { name: availableOffer.title })).toHaveFocus());
    expect(screen.getByRole('button', { name: 'Todas (1)' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('JobBoard applicant filters', () => {
  it.each(['Estudiante', 'Egresado', 'Moderador'])('shows personalized badges, counts and filters for %s', (role) => {
    currentAuth = { ...currentAuth, role };
    currentOffers.jobOffers.nodes = [availableOffer, ...['PENDING', 'REVIEWED', 'REJECTED'].map((status) => ({
      ...availableOffer, id: `offer-${status}`, title: `Oferta ${status}`, applications: [{ id: status, status }],
    }))];
    render(<MemoryRouter><JobBoard /></MemoryRouter>);

    expect(screen.getByRole('button', { name: 'Todas (4)' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Disponibles (1)' }));
    expect(screen.getAllByRole('article')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Postularse' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Mis postulaciones (3)' }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByRole('button', { name: 'Postularse' })).not.toBeInTheDocument();
    for (const [status, label] of [['PENDING', 'Pendiente'], ['REVIEWED', 'Revisado'], ['REJECTED', 'Rechazado']]) {
      const card = screen.getByRole('article', { name: `Oferta ${status}` });
      expect(card).toHaveClass('bg-emerald-50', 'dark:bg-emerald-950');
      expect(within(card).getByText(`Ya postulado · ${label}`)).not.toHaveAttribute('tabindex');
      expect(within(card).getByText('Postulación registrada').tagName).toBe('SPAN');
    }
  });

  it('moves an offer out of Disponibles as soon as the application is recorded', async () => {
    mutate.mockImplementation(async ({ update }) => {
      const response = { data: { applyWithCv: { id: 'application-1', status: 'PENDING', jobOfferId: offerId } } };
      update({ updateQuery: (_, change) => { currentOffers = change(currentOffers); } }, response);
      return response;
    });
    render(<MemoryRouter><JobBoard /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Disponibles (1)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Postularse' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar postulación' }));
    expect(await screen.findByRole('button', { name: 'Disponibles (0)' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Ya te postulaste');
    fireEvent.click(screen.getByRole('button', { name: 'Mis postulaciones (1)' }));
    expect(screen.getByText('Ya postulado · Pendiente')).toBeInTheDocument();
  });

  it('counts a new offer received over the subscription while a filter is selected', () => {
    const view = render(<MemoryRouter><JobBoard /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Mis postulaciones (0)' }));
    subscribedOffer = { jobOfferCreated: { ...availableOffer, id: 'new-offer', title: 'Nueva oferta' } };
    view.rerender(<MemoryRouter><JobBoard /></MemoryRouter>);

    expect(screen.getByRole('button', { name: 'Todas (2)' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Disponibles (2)' }));
    expect(screen.getByRole('article', { name: 'Nueva oferta' })).toBeInTheDocument();

    currentOffers = { jobOffers: { nodes: [availableOffer] } };
    view.rerender(<MemoryRouter><JobBoard /></MemoryRouter>);
    expect(screen.queryByRole('article', { name: 'Nueva oferta' })).not.toBeInTheDocument();
  });
});

describe('JobBoard publication modal ergonomics', () => {
  beforeEach(() => {
    currentAuth = { id: 'user-employer', role: 'Empleador' };
  });

  it('opens modal, closes with Escape key, and has accessible header close button', () => {
    render(
      <MemoryRouter>
        <JobBoard />
      </MemoryRouter>,
    );

    const openBtn = screen.getByRole('button', { name: /publicar oferta/i });
    expect(screen.queryByRole('group', { name: 'Filtrar ofertas laborales' })).not.toBeInTheDocument();
    fireEvent.click(openBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar modal' })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('requires at least one career and submits all selected career IDs', async () => {
    mutate.mockResolvedValue({});
    render(<MemoryRouter><JobBoard /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /publicar oferta/i }));
    const dialog = within(screen.getByRole('dialog'));
    const publish = dialog.getByRole('button', { name: /publicar oferta/i });
    expect(publish).toBeDisabled();
    expect(dialog.getByText('Debés seleccionar al menos una carrera.')).toBeVisible();

    fireEvent.change(dialog.getByRole('textbox', { name: /titulo/i }), { target: { value: 'Desarrollo' } });
    fireEvent.change(dialog.getByRole('textbox', { name: /empresa/i }), { target: { value: 'Demo' } });
    fireEvent.change(dialog.getByRole('textbox', { name: /ubicacion/i }), { target: { value: 'Avellaneda' } });
    fireEvent.change(dialog.getByRole('textbox', { name: /descripcion/i }), { target: { value: 'Puesto junior' } });
    fireEvent.click(dialog.getByRole('checkbox', { name: 'Informática' }));
    fireEvent.click(dialog.getByRole('checkbox', { name: 'Administración' }));
    fireEvent.click(publish);

    await waitFor(() => expect(mutate).toHaveBeenCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ careerIds: [1, 2] }),
    })));
    expect(await screen.findByText('Oferta publicada correctamente.')).toBeVisible();
  });

  it('closes modal when clicking outside on the backdrop, but not when clicking inside form', () => {
    render(
      <MemoryRouter>
        <JobBoard />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /publicar oferta/i }));
    const backdrop = screen.getByRole('dialog');
    const titleInput = screen.getByRole('textbox', { name: /titulo/i });

    // Click inside form does not close
    fireEvent.mouseDown(titleInput);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Click on backdrop container closes modal
    fireEvent.mouseDown(backdrop);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
