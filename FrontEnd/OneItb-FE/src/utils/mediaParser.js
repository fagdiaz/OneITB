export const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
export const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
export const URL_PATTERN = /https?:\/\/[^\s<>"']+/gi;
export const TRAILING_PUNCTUATION = /[),.!?;:]+$/;

// rawUrl -> extrae según host y ruta, y valida con YOUTUBE_ID_PATTERN -> ID o null
export const getYouTubeId = (rawUrl) => {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase();
    let candidate = null;

    if (host === 'youtu.be') {
      candidate = url.pathname.split('/').filter(Boolean)[0];
    } else if (YOUTUBE_HOSTS.has(host)) {
      if (url.pathname === '/watch') {
        candidate = url.searchParams.get('v');
      } else {
        const segments = url.pathname.split('/').filter(Boolean);
        if (segments[0] === 'shorts' || segments[0] === 'embed') {
          candidate = segments[1];
        }
      }
    }

    return candidate && YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
};

// content -> extrae enlaces de YouTube y limpia espacios -> text, videoId, videoIds y youtubeLinkCount
export const parseYouTubeContent = (content = '') => {
  const videoIds = [];
  // match -> retira la URL si getYouTubeId devuelve un ID -> videoIds y puntuación, o match intacto
  const text = content.replace(URL_PATTERN, (match) => {
    const trailing = match.match(TRAILING_PUNCTUATION)?.[0] ?? '';
    const candidate = trailing ? match.slice(0, -trailing.length) : match;
    const parsedId = getYouTubeId(candidate);
    if (!parsedId) return match;

    videoIds.push(parsedId);
    return trailing;
  });

  return {
    text: text
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .trim(),
    videoId: videoIds[0] ?? null,
    videoIds,
    youtubeLinkCount: videoIds.length,
  };
};

// fileUrl -> busca el último punto del nombre en pathname -> extensión en minúsculas o cadena vacía
export const getFileExtension = (fileUrl = '') => {
  try {
    const pathname = new URL(fileUrl, 'https://oneitb.local').pathname;
    const fileName = pathname.split('/').filter(Boolean).pop() ?? '';
    const dotIndex = fileName.lastIndexOf('.');
    return dotIndex >= 0 ? fileName.slice(dotIndex + 1).toLowerCase() : '';
  } catch {
    return '';
  }
};

// contentType y fileUrl -> clasifica por MIME o por extensión si no coincide -> tipo o document
export const getMediaType = (fileUrl, contentType = '') => {
  const normalizedContentType = contentType.toLowerCase();
  if (normalizedContentType.startsWith('image/')) return 'image';
  if (normalizedContentType.startsWith('video/')) return 'video';
  if (normalizedContentType === 'application/pdf') return 'pdf';
  if (normalizedContentType.includes('presentation') || normalizedContentType.includes('powerpoint')) return 'ppt';

  const extension = getFileExtension(fileUrl);
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension)) return 'image';
  if (['mp4', 'webm'].includes(extension)) return 'video';
  if (extension === 'pdf') return 'pdf';
  if (['ppt', 'pptx'].includes(extension)) return 'ppt';
  return 'document';
};

// originalFileName y fileUrl -> prioriza el nombre o decodifica el segmento final -> nombre o Archivo adjunto
export const getFileName = (fileUrl = '', originalFileName = '') => {
  if (originalFileName?.trim()) return originalFileName.trim();
  try {
    const pathname = new URL(fileUrl, 'https://oneitb.local').pathname;
    const encodedName = pathname.split('/').filter(Boolean).pop();
    return encodedName ? decodeURIComponent(encodedName) : 'Archivo adjunto';
  } catch {
    return 'Archivo adjunto';
  }
};
