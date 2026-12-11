import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider, useTheme, useThemeOverride } from './ThemeContext';

const ThemeControl = () => {
  const { theme, toggleTheme } = useTheme();
  return <button type="button" onClick={toggleTheme}>{theme}</button>;
};

const ThemeReadout = () => {
  const { effectiveTheme, theme } = useTheme();
  return <output>{`${theme}/${effectiveTheme}`}</output>;
};

const LightThemeOverride = () => {
  useThemeOverride('light');
  return null;
};

const OverrideHarness = () => {
  const [enabled, setEnabled] = React.useState(true);
  return (
    <>
      {enabled && <LightThemeOverride />}
      <ThemeReadout />
      <button type="button" onClick={() => setEnabled(false)}>Salir de onboarding</button>
    </>
  );
};

describe('ThemeProvider transitions', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.setItem('oneitb-theme', 'light');
    window.matchMedia = vi.fn(() => ({ matches: false }));
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('keeps the transition marker for 280 ms and then removes it', () => {
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'light' }));
    expect(document.documentElement).toHaveClass('theme-transitioning');
    expect(screen.getByRole('button', { name: 'dark' })).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(279));
    expect(document.documentElement).toHaveClass('theme-transitioning');
    act(() => vi.advanceTimersByTime(1));
    expect(document.documentElement).not.toHaveClass('theme-transitioning');
  });

  it('does not animate theme changes when reduced motion is requested', () => {
    window.matchMedia = vi.fn(() => ({ matches: true }));
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'light' }));

    expect(screen.getByRole('button', { name: 'dark' })).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('theme-transitioning');
  });

  it('falls back to light and can still toggle when storage is blocked', () => {
    const denied = () => { throw new DOMException('Storage blocked', 'SecurityError'); };
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(denied);
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(denied);
    try {
      render(<ThemeProvider><ThemeControl /></ThemeProvider>);
      fireEvent.click(screen.getByRole('button', { name: 'light' }));
      expect(screen.getByRole('button', { name: 'dark' })).toBeInTheDocument();
      expect(document.documentElement).toHaveClass('dark');
    } finally {
      getItem.mockRestore();
      setItem.mockRestore();
    }
  });

  it('renews the transition and persists the final preference when toggled rapidly', () => {
    render(<React.StrictMode><ThemeProvider><ThemeControl /></ThemeProvider></React.StrictMode>);

    fireEvent.click(screen.getByRole('button', { name: 'light' }));
    act(() => vi.advanceTimersByTime(180));
    fireEvent.click(screen.getByRole('button', { name: 'dark' }));
    act(() => vi.advanceTimersByTime(100));

    expect(document.documentElement).toHaveClass('theme-transitioning');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(localStorage.getItem('oneitb-theme')).toBe('light');
    act(() => vi.advanceTimersByTime(180));
    expect(document.documentElement).not.toHaveClass('theme-transitioning');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('cancels a pending transition when motion is reduced before the next toggle', () => {
    render(<ThemeProvider><ThemeControl /></ThemeProvider>);

    fireEvent.click(screen.getByRole('button', { name: 'light' }));
    window.matchMedia = vi.fn(() => ({ matches: true }));
    fireEvent.click(screen.getByRole('button', { name: 'dark' }));

    expect(document.documentElement).not.toHaveClass('theme-transitioning');
    expect(document.documentElement).not.toHaveClass('dark');
    act(() => vi.advanceTimersByTime(280));
    expect(vi.getTimerCount()).toBe(0);
  });

  it('applies a temporary light override without replacing the stored preference', () => {
    localStorage.setItem('oneitb-theme', 'dark');
    render(<ThemeProvider><OverrideHarness /></ThemeProvider>);

    expect(screen.getByText('dark/light')).toBeInTheDocument();
    expect(document.documentElement).not.toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(localStorage.getItem('oneitb-theme')).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: 'Salir de onboarding' }));

    expect(screen.getByText('dark/dark')).toBeInTheDocument();
    expect(document.documentElement).toHaveClass('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(localStorage.getItem('oneitb-theme')).toBe('dark');
  });
});
