import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../../context/ThemeContext';
import { PublicLayout } from '../layout/public/PublicLayout';
import { Landing } from './Landing';

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({ auth: {}, isAuthenticated: false, token: null }),
}));

const renderPublicHome = () => render(
  <MockedProvider>
    <ThemeProvider>
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Landing />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  </MockedProvider>,
);

describe('Landing', () => {
  beforeEach(() => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes('prefers-reduced-motion'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  afterEach(() => {
    localStorage.removeItem('oneitb-theme');
    document.documentElement.classList.remove('dark');
    document.documentElement.style.removeProperty('color-scheme');
  });

  it('renders the definitive institutional experience and its primary actions', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Landing />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: /Tu recorrido/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Iniciar sesi/i })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: /Crear cuenta institucional/i })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: /Soy empresa/i })).toHaveAttribute('href', '/empleos/solicitud');
    expect(screen.getByText(/Instituto Superior de Formación Técnica N.º 197/i)).toBeInTheDocument();
    expect(screen.getByText(/proyecto académico complementario/i)).toBeInTheDocument();
    for (const area of ['Comunidad académica', 'Seguimiento académico', 'Bolsa laboral y CV', 'Mensajería en tiempo real', 'Moderación']) {
      expect(screen.getByRole('heading', { name: area })).toBeInTheDocument();
    }
    expect(screen.getByText(/Fuente institucional consultada el 5 de agosto de 2026/i)).toBeInTheDocument();
    expect(screen.queryByText(/Laboratorio/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Escenario 1/i)).not.toBeInTheDocument();
  });

  it('marks every institutional destination as an external safe link', () => {
    render(
      <ThemeProvider>
        <MemoryRouter>
          <Landing />
        </MemoryRouter>
      </ThemeProvider>,
    );

    const externalLinks = screen.getAllByRole('link', { name: /abre en una pestaña nueva/i });
    expect(externalLinks).toHaveLength(3);
    expect(screen.getByRole('link', { name: /SIU Guaraní/i })).toHaveAttribute('href', 'https://siuguarani.ibeltran.com.ar/autogestion/');
    externalLinks.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
    });
  });

  it('switches the public layout and landing logo in both directions and restores guest preference', () => {
    const { unmount } = renderPublicHome();
    const themeSwitch = screen.getByRole('switch', { name: 'Clean Tech / Modo oscuro' });
    const logo = screen.getByRole('img', { name: /OneITB, red académica/ });
    expect(logo.querySelector('img')).toHaveAttribute('src', expect.stringContaining('logo-oneitb.png'));
    expect(themeSwitch).toHaveAttribute('aria-checked', 'false');
    expect(themeSwitch).toHaveTextContent('Clean Tech');

    fireEvent.click(themeSwitch);
    expect(themeSwitch).toHaveAttribute('aria-checked', 'true');
    expect(themeSwitch).toHaveTextContent('Tech Noir');
    expect(document.documentElement).toHaveClass('dark');
    expect(logo.querySelector('img')).toHaveAttribute('src', expect.stringContaining('logo-oneitb-dark-mode.png'));

    unmount();
    renderPublicHome();
    const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
    const persistedSwitch = within(nav).getByRole('switch', { name: 'Tech Noir / Modo oscuro' });
    expect(persistedSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(persistedSwitch);
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('oneitb-theme')).toBe('light');
  });
});
