export const ACADEMIC_ONBOARDING_PATH = '/onboarding/academic';
export const DEFAULT_AUTHENTICATED_PATH = '/feed';
export const STUDENT_ROLE = 'Estudiante';

// Perfil me -> extrae IDs enteros unicos de userCareers -> arreglo de IDs
export const extractCareerIds = (profile) => {
  const links = Array.isArray(profile?.userCareers)
    ? profile.userCareers
    : [];

  return [...new Set(
    links
      .map((link) => Number(link?.career?.id))
      .filter((id) => Number.isInteger(id) && id > 0),
  )];
};

// Arreglo crudo -> convierte y deduplica IDs positivos de carreras -> seleccion
export const normalizeCareerSelection = (values) => (
  [...new Set(
    (Array.isArray(values) ? values : [])
      .map(Number)
      .filter((id) => Number.isInteger(id) && id > 0),
  )]
);

// Catalogo carreras -> filtra activas, deduplica y ordena A-Z es -> opciones
export const normalizeActiveCareers = (values) => {
  const seen = new Set();
  return (Array.isArray(values) ? values : [])
    .filter((career) => career?.isActive)
    .map((career) => ({ ...career, id: Number(career.id) }))
    .filter((career) => {
      if (!Number.isInteger(career.id) || career.id <= 0 || seen.has(career.id)) {
        return false;
      }
      seen.add(career.id);
      return true;
    })
    .sort((left, right) => (
      String(left.name || '').localeCompare(String(right.name || ''), 'es')
    ));
};

// Auth y perfil me -> compara IDs para descartar sesion previa -> booleano
export const isCurrentSessionProfile = (auth, profile) => Boolean(
  auth?.id
  && profile?.id
  && String(auth.id) === String(profile.id),
);

// Auth y perfil -> exige onboarding si Estudiante no tiene 1 carrera -> booleano
export const requiresAcademicOnboarding = (auth, profile) => (
  isCurrentSessionProfile(auth, profile)
  && profile.role === STUDENT_ROLE
  && extractCareerIds(profile).length !== 1
);

// Ruta state.from -> bloquea open-redirect y rutas auth -> ruta interna segura
export const sanitizeOnboardingDestination = (value) => {
  if (
    typeof value !== 'string'
    || !value.startsWith('/')
    || value.startsWith('//')
    || value.startsWith('/\\')
  ) {
    return DEFAULT_AUTHENTICATED_PATH;
  }

  const normalizedPath = value.toLowerCase().split(/[?#]/, 1)[0];
  if (
    normalizedPath === ACADEMIC_ONBOARDING_PATH
    || normalizedPath === '/login'
    || normalizedPath === '/register'
    || normalizedPath === '/logout'
  ) {
    return DEFAULT_AUTHENTICATED_PATH;
  }

  return value;
};

// Error Apollo -> unifica graphQLErrors y errores de red -> arreglo plano
const collectGraphQLErrors = (error) => [
  ...(Array.isArray(error?.graphQLErrors) ? error.graphQLErrors : []),
  ...(Array.isArray(error?.networkError?.result?.errors)
    ? error.networkError.result.errors
    : []),
];

// Error GraphQL -> detecta desfase de schema en confirmStudentCareer -> booleano
export const isAcademicOnboardingSchemaMismatch = (error) => (
  collectGraphQLErrors(error).some((item) => {
    const code = String(item?.extensions?.code || '').toUpperCase();
    const message = String(item?.message || '');
    const isValidationFailure = code === 'GRAPHQL_VALIDATION_FAILED'
      || /does not exist on the type|were not used/i.test(message);

    return isValidationFailure
      && /confirmStudentCareer|careerId/i.test(message);
  })
);

// Error Apollo -> traduce desfase de schema o concatena mensajes -> texto UI
export const getGraphQLErrorMessage = (
  error,
  fallback = 'No se pudo completar la operación.',
) => {
  if (isAcademicOnboardingSchemaMismatch(error)) {
    return 'El servicio académico local está desactualizado. Reiniciá la API y reintentá la operación.';
  }

  return (
    error?.graphQLErrors?.map((item) => item.message).filter(Boolean).join(' ')
    || error?.networkError?.result?.errors
      ?.map((item) => item.message)
      .filter(Boolean)
      .join(' ')
    || error?.message
    || fallback
  );
};
