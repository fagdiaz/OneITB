import React, { useState } from 'react';
import { resolveRootAvatarPath } from '../../utils/avatarAssetPath';
import { apiBaseUrl } from '../../utils/uploadFile';

// URL de avatar -> valida el formato y resuelve la ruta relativa -> src de imagen
const resolveAvatarUrl = (value) => {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!url) return null;
  if (/^data:image\/[\w.+-]+[;,]/i.test(url)) return url;
  try {
    const { protocol } = new URL(url, 'https://localhost/');
    if (protocol !== 'http:' && protocol !== 'https:') return null;
  } catch {
    return null;
  }
  return url.startsWith('/') && !url.startsWith('//') ? resolveRootAvatarPath(url, apiBaseUrl) : url;
};

// Identidad y URL -> reinicia la carga si cambia cualquiera -> avatar del contacto
export const ChatAvatar = ({ person, className = 'h-8 w-8 text-xs' }) => (
  <AvatarImage
    key={JSON.stringify([person?.userId ?? person?.id, person?.avatarUrl])}
    person={person}
    className={className}
  />
);

// Foto y nombre -> conserva las iniciales hasta que la imagen carga -> avatar legible
const AvatarImage = ({ person, className }) => {
  const [status, setStatus] = useState('loading');
  const avatarUrl = resolveAvatarUrl(person?.avatarUrl);
  const names = [person?.firstName?.trim(), person?.lastName?.trim()];
  const label = names.filter(Boolean).join(' ') || 'Usuario';
  const initials = names.map((name) => name?.[0] ?? '').join('').toUpperCase() || 'U';

  return (
    <span role="img" aria-label={`Avatar de ${label}`} className={`relative inline-flex shrink-0 ${className}`}>
      <span
        aria-hidden="true"
        className={`flex h-full w-full items-center justify-center rounded-full bg-blue-700 font-bold text-white ring-1 ring-blue-700/20 dark:bg-blue-950 dark:text-blue-100 dark:ring-blue-400/40 ${status === 'loaded' ? 'invisible' : ''}`}
      >
        {initials}
      </span>
      {avatarUrl && status !== 'failed' && (
        <img
          src={avatarUrl}
          alt=""
          aria-hidden="true"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('failed')}
          className={`absolute inset-0 h-full w-full rounded-full object-cover ${status === 'loaded' ? '' : 'opacity-0'}`}
        />
      )}
    </span>
  );
};
