import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Nav } from './Nav';

const authState = vi.hoisted(() => ({
  value: {
    auth: { id: 'user-1', fullName: 'Usuario Demo', role: 'Estudiante' },
    isAuthenticated: true,
    token: 'test-token',
    sessionVersion: 1,
  },
}));
const layoutState = vi.hoisted(() => ({ visibleCount: 3, unreadMessagesCount: 3, assignedTickets: [] }));
const refetchUnreadMessages = vi.hoisted(() => vi.fn().mockResolvedValue({}));

vi.mock('../../../hooks/useAuth', () => ({ default: () => authState.value }));
vi.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }),
}));
vi.mock('../../notifications/NotificationBell', () => ({
  NotificationBell: () => <button type="button">Notificaciones</button>,
}));
vi.mock('../../support/SupportTicketModal', () => ({
  SupportTicketModal: ({ initialTab, initialTicketId }) => (
    <output aria-label="Destino de soporte">{initialTab} {initialTicketId}</output>
  ),
}));
vi.mock('./useProgressiveNavigation', () => ({
  useProgressiveNavigation: () => ({
    containerRef: { current: null },
    measurementRef: { current: null },
    overflowMeasurementRef: { current: null },
    visibleCount: layoutState.visibleCount,
  }),
}));
vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useQuery: vi.fn((query) => {
      const operationName = query?.definitions?.[0]?.name?.value;
      if (operationName === 'GetUserProfile') {
        return { data: { me: { id: 'user-1', fullName: 'Usuario Demo', avatarUrl: null } } };
      }
      if (operationName === 'UnreadMessagesCount') {
        return { data: { unreadMessagesCount: layoutState.unreadMessagesCount }, refetch: refetchUnreadMessages };
      }
      if (operationName === 'AssignedSupportTicketSummaries') {
        return { data: { assignedSupportTickets: layoutState.assignedTickets } };
      }
      return { data: undefined };
    }),
    useSubscription: vi.fn(() => ({ data: undefined })),
  };
});

describe('Nav', () => {
  beforeEach(() => {
    authState.value = {
      auth: { id: 'user-1', fullName: 'Usuario Demo', role: 'Estudiante' },
      isAuthenticated: true,
      token: 'test-token',
      sessionVersion: 1,
    };
    layoutState.visibleCount = 3;
    layoutState.unreadMessagesCount = 3;
    layoutState.assignedTickets = [];
    refetchUnreadMessages.mockClear();
  });

  it('badges open assigned tickets and opens the first case from the user menu', () => {
    authState.value.auth.role = 'Profesor';
    layoutState.assignedTickets = [
      { id: 'closed', status: 'Approved' },
      { id: 'open', status: 'InProgress' },
    ];
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);
    const avatar = screen.getByRole('button', { name: 'Menú de usuario' });
    expect(avatar).toHaveAccessibleDescription('1 ticket derivado abierto');
    fireEvent.click(avatar);
    const support = screen.getByRole('button', { name: 'Soporte / Tickets' });
    expect(support).toHaveAccessibleDescription('1 ticket derivado abierto');
    fireEvent.click(support);
    expect(screen.getByLabelText('Destino de soporte')).toHaveTextContent('assigned open');
  });

  it('opens the exact assigned case from a notification deep link', () => {
    authState.value.auth.role = 'Profesor';
    const ticketId = '00000000-0000-0000-0000-000000000001';
    render(<MemoryRouter initialEntries={[
      `/profile?supportTicket=${ticketId}&supportTab=assigned`,
    ]}><Nav /></MemoryRouter>);
    expect(screen.getByLabelText('Destino de soporte')).toHaveTextContent(`assigned ${ticketId}`);
  });

  it('shows every Student destination directly when it fits', () => {
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    expect(screen.getByRole('link', { name: /Mensajes/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Académico' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ofertas laborales' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /más opciones de navegación/i })).not.toBeInTheDocument();
    const messages = screen.getByRole('link', { name: 'Mensajes' });
    expect(messages).toHaveAccessibleDescription('3 mensajes sin leer');
    expect(messages).toHaveTextContent('3');
  });

  it('exposes the global chat unread count in the compact menu', () => {
    layoutState.visibleCount = 0;
    layoutState.unreadMessagesCount = 12;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    const menuToggle = screen.getByRole('button', { name: 'Abrir más opciones de navegación' });
    expect(menuToggle).toHaveAccessibleDescription('12 novedades en opciones de navegación');
    fireEvent.click(menuToggle);
    const messages = screen.getByRole('menuitem', { name: 'Mensajes' });
    expect(messages).toHaveAccessibleDescription('12 mensajes sin leer');
    expect(messages).toHaveTextContent('9+');
  });

  it('does not show a chat badge when no messages are unread', () => {
    layoutState.unreadMessagesCount = 0;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    expect(screen.getByRole('link', { name: 'Mensajes' })).toHaveTextContent(/^Mensajes$/);
    expect(screen.queryByText(/mensajes sin leer/i)).not.toBeInTheDocument();
  });

  it('moves only the non-fitting suffix into one accessible overflow menu', () => {
    layoutState.visibleCount = 2;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    expect(screen.getByRole('link', { name: /Mensajes/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Académico' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Ofertas laborales' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Abrir más opciones de navegación' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Ofertas laborales' })).toHaveAttribute('href', '/empleos');
  });

  it.each(['Administrador', 'Profesor', 'Moderador'])('exposes the job board in the %s header', (role) => {
    authState.value = {
      ...authState.value,
      auth: { ...authState.value.auth, role },
    };
    layoutState.visibleCount = 1;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Abrir más opciones de navegación' }));
    expect(screen.getByRole('menuitem', { name: 'Ofertas laborales' })).toHaveAttribute('href', '/empleos');
    if (role === 'Administrador') expect(screen.getByRole('menuitem', { name: 'Admin' })).toBeInTheDocument();
    if (role === 'Moderador') expect(screen.getByRole('menuitem', { name: 'Moderación' })).toBeInTheDocument();
  });

  it('links employers to the job board and loads the public logo', () => {
    authState.value = {
      ...authState.value,
      auth: { ...authState.value.auth, role: 'Empleador', avatarUrl: '/demo-uom-logo.svg' },
    };
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    expect(screen.getByRole('link', { name: 'Ofertas laborales' })).toHaveAttribute('href', '/empleos');
    expect(document.querySelector('img[src="/demo-uom-logo.svg"]')).toBeInTheDocument();
  });

  it('closes with Escape and restores focus to the overflow trigger', () => {
    layoutState.visibleCount = 1;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    const trigger = screen.getByRole('button', { name: 'Abrir más opciones de navegación' });
    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes the overflow menu after an outside click', () => {
    layoutState.visibleCount = 1;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: /Abrir .* opciones de navegaci/ }));
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes the overflow menu when a destination is selected', () => {
    layoutState.visibleCount = 1;
    render(<MemoryRouter initialEntries={['/feed']}><Nav /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: /Abrir .* opciones de navegaci/ }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Acad.mico/ }));

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('keeps anonymous authentication actions directly available from medium widths', () => {
    authState.value = { auth: {}, isAuthenticated: false, token: null, sessionVersion: 0 };
    render(<MemoryRouter><Nav /></MemoryRouter>);

    const actions = screen.getByTestId('desktop-auth-actions');
    expect(actions).toHaveClass('md:flex');
    expect(actions).toHaveTextContent('Iniciar Sesión');
    expect(actions).toHaveTextContent('Registrarse');
    expect(screen.getByRole('link', { name: 'Soy empresa' })).toHaveAttribute('href', '/empleos/solicitud');
  });

  it('exposes the employer request in the anonymous compact menu', () => {
    authState.value = { auth: {}, isAuthenticated: false, token: null, sessionVersion: 0 };
    render(<MemoryRouter><Nav /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú de navegación' }));
    expect(screen.getAllByRole('link', { name: 'Soy empresa' })
      .some((link) => link.getAttribute('href') === '/empleos/solicitud')).toBe(true);
  });
});
