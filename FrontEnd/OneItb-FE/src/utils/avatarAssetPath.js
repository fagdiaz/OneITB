// Ruta de avatar local -> distingue el logo publico de los archivos API -> URL de imagen
export const resolveRootAvatarPath = (path, apiBaseUrl) =>
  path === '/demo-uom-logo.svg' ? `${import.meta.env.BASE_URL}demo-uom-logo.svg` : `${apiBaseUrl}${path}`;
