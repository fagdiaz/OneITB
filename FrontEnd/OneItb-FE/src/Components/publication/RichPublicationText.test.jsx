import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearYouTubeTitleCache,
  fetchYouTubeTitle,
  getCachedYouTubeTitle,
  setCachedYouTubeTitle,
  MAX_CACHE_ENTRIES,
  CACHE_TTL_MS,
  RichPublicationText,
} from './RichPublicationText';

describe('RichPublicationText', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    clearYouTubeTitleCache();
  });

  it('renders plain text when no links or mentions are present', () => {
    render(
      <MemoryRouter>
        <RichPublicationText text="Consulta sobre el examen final de programación" />
      </MemoryRouter>,
    );
    expect(screen.getByText('Consulta sobre el examen final de programación')).toBeInTheDocument();
  });

  it('transforms user mentions into profile links', () => {
    const users = [
      { id: 'user-42', firstName: 'Juan', username: 'juanp' },
    ];
    render(
      <MemoryRouter>
        <RichPublicationText text="Hola @Juan podes revisar esto?" users={users} />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', { name: '@Juan' });
    expect(link).toHaveAttribute('href', '/profile/user-42');
  });

  it('transforms a single YouTube URL into a video title link', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ title: 'Tutorial de React 18 en Español' }),
    });

    render(
      <MemoryRouter>
        <RichPublicationText text="Miren este tutorial: https://www.youtube.com/watch?v=dQw4w9WgXcQ genial" />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Tutorial de React 18 en Español')).toBeInTheDocument();
    });

    const ytLink = screen.getByRole('link', { name: /Tutorial de React 18 en Español/ });
    expect(ytLink).toHaveAttribute('href', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(ytLink).toHaveAttribute('target', '_blank');
  });

  it('transforms multiple YouTube URLs into individual video title links', async () => {
    global.fetch = vi.fn()
      .mockImplementation(async (url) => {
        if (url.includes('dQw4w9WgXcQ')) {
          return { ok: true, json: async () => ({ title: 'Primer Video Intro' }) };
        }
        return { ok: true, json: async () => ({ title: 'Segundo Video Avanzado' }) };
      });

    render(
      <MemoryRouter>
        <RichPublicationText text="Parte 1: https://youtu.be/dQw4w9WgXcQ y Parte 2: https://www.youtube.com/watch?v=9bZkp7q19f0 fin" />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Primer Video Intro')).toBeInTheDocument();
      expect(screen.getByText('Segundo Video Avanzado')).toBeInTheDocument();
    });

    const link1 = screen.getByRole('link', { name: /Primer Video Intro/ });
    expect(link1).toHaveAttribute('href', 'https://youtu.be/dQw4w9WgXcQ');

    const link2 = screen.getByRole('link', { name: /Segundo Video Avanzado/ });
    expect(link2).toHaveAttribute('href', 'https://www.youtube.com/watch?v=9bZkp7q19f0');
  });

  describe('EST-03 cache boundedness, TTL, and timeout', () => {
    it('evicts the oldest entry when exceeding MAX_CACHE_ENTRIES', () => {
      clearYouTubeTitleCache();
      for (let i = 0; i < MAX_CACHE_ENTRIES; i += 1) {
        setCachedYouTubeTitle(`vid-${i}`, `Title ${i}`);
      }
      expect(getCachedYouTubeTitle('vid-0')).toBe('Title 0');
      expect(getCachedYouTubeTitle(`vid-${MAX_CACHE_ENTRIES - 1}`)).toBe(`Title ${MAX_CACHE_ENTRIES - 1}`);

      // Adding entry 101 pushes out vid-0
      setCachedYouTubeTitle('vid-new', 'Title New');
      expect(getCachedYouTubeTitle('vid-0')).toBeNull();
      expect(getCachedYouTubeTitle('vid-1')).toBe('Title 1');
      expect(getCachedYouTubeTitle('vid-new')).toBe('Title New');
    });

    it('expires and purges cached titles after CACHE_TTL_MS', () => {
      clearYouTubeTitleCache();
      const baseTime = 1000000;
      setCachedYouTubeTitle('vid-exp', 'Temporary Title', baseTime, CACHE_TTL_MS);

      // Before expiry
      expect(getCachedYouTubeTitle('vid-exp', baseTime + CACHE_TTL_MS - 1)).toBe('Temporary Title');

      // After expiry
      expect(getCachedYouTubeTitle('vid-exp', baseTime + CACHE_TTL_MS + 1)).toBeNull();
      // Second lookup confirms purge from map
      expect(getCachedYouTubeTitle('vid-exp', baseTime + CACHE_TTL_MS + 1)).toBeNull();
    });

    it('aborts and returns null when network request times out', async () => {
      clearYouTubeTitleCache();
      global.fetch = vi.fn().mockImplementation((_url, options) => {
        return new Promise((resolve, reject) => {
          if (options?.signal) {
            options.signal.addEventListener('abort', () => {
              reject(new DOMException('The user aborted a request.', 'AbortError'));
            });
          }
        });
      });

      const result = await fetchYouTubeTitle('timeout-vid', { timeoutMs: 20 });
      expect(result).toBeNull();
    });
  });
});
