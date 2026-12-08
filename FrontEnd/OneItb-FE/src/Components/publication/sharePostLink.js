// ID publicación + location -> compone URL absoluta /post/:id codificada -> string
export const buildPostShareUrl = (inquiryId, locationLike = window.location) => {
  if (!inquiryId) {
    throw new Error('No se pudo identificar la publicacion.');
  }

  const origin = locationLike.origin || `${locationLike.protocol}//${locationLike.host}`;
  const url = new URL(`/post/${encodeURIComponent(inquiryId)}`, origin);
  return url.toString();
};

// ID publicación -> construye enlace compartible y lo copia vía clipboard -> URL
export const copyPostShareUrl = async (inquiryId, {
  clipboard = navigator.clipboard,
  locationLike = window.location,
} = {}) => {
  if (!clipboard?.writeText) {
    throw new Error('El portapapeles no esta disponible en este navegador.');
  }

  const shareUrl = buildPostShareUrl(inquiryId, locationLike);
  await clipboard.writeText(shareUrl);
  return shareUrl;
};
