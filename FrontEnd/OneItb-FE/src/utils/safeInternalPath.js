const SAFE_ORIGIN = 'https://oneitb.local';
const ENCODED_BACKSLASH_PATTERN = /%5c/i;

// value y fallback -> acepta solo rutas del origen interno -> devuelve la ruta normalizada o fallback
export const getSafeInternalPath = (value, fallback = null) => {
  if (typeof value !== 'string') return fallback;

  const candidate = value.trim();
  if (
    !candidate.startsWith('/')
    || candidate.startsWith('//')
    || candidate.includes('\\')
    || ENCODED_BACKSLASH_PATTERN.test(candidate)
    // eslint-disable-next-line no-control-regex
    || /[\u0000-\u001f\u007f]/.test(candidate)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(candidate, SAFE_ORIGIN);
    if (parsed.origin !== SAFE_ORIGIN || parsed.username || parsed.password) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
};
