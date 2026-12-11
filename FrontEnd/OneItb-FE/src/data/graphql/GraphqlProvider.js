import {
  ApolloClient,
  ApolloLink,
  InMemoryCache,
  Observable,
  createHttpLink,
  split,
} from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { onError } from '@apollo/client/link/error';
import { getMainDefinition } from '@apollo/client/utilities';
import { createClient } from 'graphql-ws';
import { GeneralDataProvider } from '../GeneralDataProvider';

// Vite -> prioriza VITE_GRAPHQL_URL y usa /graphql en navegador o localhost en servidor -> URI HTTP
export const resolveHttpUri = () => {
  const configuredUri = import.meta.env.VITE_GRAPHQL_URL;
  if (configuredUri) return configuredUri;

  if (typeof window !== 'undefined') {
    return '/graphql';
  }

  return 'https://localhost:44397/graphql';
};

// Vite y URI HTTP -> prioriza VITE_GRAPHQL_WS_URL o deriva esquema y host según la URI -> URI WS
export const resolveWsUri = (httpEndpoint) => {
  const configuredUri = import.meta.env.VITE_GRAPHQL_WS_URL;
  if (configuredUri) return configuredUri;

  if (httpEndpoint.startsWith('http')) {
    return httpEndpoint.replace(/^http/, 'ws');
  }

  if (typeof window !== 'undefined') {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}${httpEndpoint.startsWith('/') ? httpEndpoint : `/${httpEndpoint}`}`;
  }

  return httpEndpoint;
};

const httpUri = resolveHttpUri();
const wsUri = resolveWsUri(httpUri);

let socketStatus = 'disconnected';
const socketListeners = new Set();
let sessionExpirationHandled = false;
let activeApolloClient = null;
let sessionEpoch = 0;
let sessionTerminationHandler = null;
let sessionTerminationPromise = null;

// Cliente Apollo activo -> invoca clearStore() si existe o resuelve de inmediato -> promesa de limpieza
const clearActiveApolloStore = () => activeApolloClient?.clearStore?.() ?? Promise.resolve();

// Evento WebSocket -> guarda socketStatus y difiere el aviso -> listeners vigentes
const publishSocketStatus = (status) => {
  socketStatus = status;
  socketListeners.forEach((listener) => {
    // Estado publicado -> notifica el valor capturado si el listener sigue registrado -> listener
    queueMicrotask(() => {
      if (socketListeners.has(listener)) listener(status);
    });
  });
};

// Consumidor WS -> registra listener y difiere lectura inicial de socketStatus -> función de baja
export const subscribeToGraphQLWsStatus = (listener) => {
  socketListeners.add(listener);
  // Alta de listener -> entrega el estado actual en microtarea si sigue registrado -> listener
  queueMicrotask(() => {
    if (socketListeners.has(listener)) listener(socketStatus);
  });
  // Baja -> elimina el listener -> socketListeners
  return () => socketListeners.delete(listener);
};

// URI WS -> configura conexión diferida y hasta 8 reintentos -> cliente graphql-ws
export const graphQLWsClient = createClient({
  url: wsUri,
  lazy: true,
  retryAttempts: 8,
  // localStorage -> lee token en cada conexión y arma Bearer o cadena vacía -> authorization WS
  connectionParams: () => {
    const token = localStorage.getItem('token');
    return {
      authorization: token ? `Bearer ${token}` : '',
    };
  },
  on: {
    // Inicio de conexión WS -> publica connecting -> socketStatus
    connecting: () => publishSocketStatus('connecting'),
    // Conexión WS establecida -> publica connected -> socketStatus
    connected: () => publishSocketStatus('connected'),
    // Cierre WS -> publica disconnected -> socketStatus
    closed: () => publishSocketStatus('disconnected'),
    // Error WS -> publica error -> socketStatus
    error: () => publishSocketStatus('error'),
  },
});

// httpUri -> configura createHttpLink -> transporte HTTP de Apollo
const httpLink = createHttpLink({ uri: httpUri });
// localStorage -> conserva headers y fija authorization con Bearer o cadena vacía -> petición HTTP
const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  };
});
// graphQLWsClient -> adapta el cliente con GraphQLWsLink -> transporte de suscripciones Apollo
const wsLink = new GraphQLWsLink(graphQLWsClient);
// Operación Apollo -> captura sessionEpoch antes de suscribirse al transporte -> límite de sesión
const sessionBoundaryLink = new ApolloLink((operation, forward) => {
  const operationEpoch = sessionEpoch;

  // Operación reenviada -> suscribe next, error y complete -> observer Apollo
  return new Observable((observer) => {
    const subscription = forward(operation).subscribe({
      // Valor del transporte -> entrega solo si coincide sessionEpoch -> observer Apollo
      next: (value) => {
        if (operationEpoch === sessionEpoch) observer.next(value);
      },
      // Error del transporte -> propaga si coincide sessionEpoch o completa si difiere -> observer
      error: (error) => {
        if (operationEpoch === sessionEpoch) {
          observer.error(error);
        } else {
          observer.complete();
        }
      },
      // Fin del transporte -> propaga complete independientemente de sessionEpoch -> observer Apollo
      complete: () => observer.complete(),
    });

    // Baja del observable -> cancela la suscripción -> transporte subyacente
    return () => subscription.unsubscribe();
  });
});

const PUBLIC_IDENTITY_OPERATIONS = new Set([
  'Login',
  'LoginWithMagicLink',
  'MicrosoftLogin',
  'RegisterUser',
  'RequestMagicLink',
  'SubmitEmployerRequest',
]);

// Error GraphQL -> reutiliza array o .errors, envuelve objetos y descarta otros valores -> lista
export const normalizeGraphQLErrors = (graphQLErrors) => {
  if (Array.isArray(graphQLErrors)) return graphQLErrors;
  if (Array.isArray(graphQLErrors?.errors)) return graphQLErrors.errors;
  if (graphQLErrors && typeof graphQLErrors === 'object') return [graphQLErrors];
  return [];
};

// Errores GraphQL y de red -> combina reglas GraphQL con HTTP 401 o 403 -> indicador de autorización
export const isAuthorizationFailure = (graphQLErrors, networkError) => {
  const normalizedErrors = normalizeGraphQLErrors(graphQLErrors);
  // Error GraphQL -> compara extensions.code y busca términos de autorización en message -> indicador
  const graphQLAuthFailure = normalizedErrors.some((error) => {
    const code = error?.extensions?.code;
    const message = error?.message || '';
    return code === 'AUTH_NOT_AUTHORIZED'
      || code === 'AUTH_NOT_AUTHENTICATED'
      || code === 'AUTH_NOT_AUTHENTICATED_ERROR'
      || /not authorized|unauthorized|forbidden|jwt|token/i.test(message);
  });

  const statusCode = networkError?.statusCode || networkError?.response?.status;
  return graphQLAuthFailure || statusCode === 401 || statusCode === 403;
};

// Storage -> exige token y un objeto user en JSON con id evaluado como verdadero -> sesión persistida
export const hasCanonicalPersistedSession = (storage = localStorage) => {
  const storedToken = storage?.getItem?.('token');
  const serializedUser = storage?.getItem?.('user');
  if (!storedToken || !serializedUser) return false;

  try {
    const storedUser = JSON.parse(serializedUser);
    return Boolean(storedUser && typeof storedUser === 'object' && storedUser.id);
  } catch {
    return false;
  }
};

// Nombre y errores de operación -> excluye identidad pública y detecta fallo de autorización -> cierre
export const shouldTerminateSessionForOperation = (
  operationName,
  graphQLErrors,
  networkError,
) => !PUBLIC_IDENTITY_OPERATIONS.has(operationName)
  && isAuthorizationFailure(graphQLErrors, networkError);

// Fallo de autorización -> exige sesión persistida y activa guardia una vez -> cierre por expired
const handleSessionExpired = () => {
  if (!hasCanonicalPersistedSession() || sessionExpirationHandled) return;

  sessionExpirationHandled = true;
  void GraphQLProvider.requestSessionTermination('expired');
};

// Fallo Apollo -> normaliza errores y omite Socket closed de suscripción con página oculta -> manejo
const errorLink = onError(({ graphQLErrors, networkError, operation }) => {
  const normalizedErrors = normalizeGraphQLErrors(graphQLErrors);
  if (!normalizedErrors.length && !networkError) return;

  const definition = getMainDefinition(operation.query);
  const isSubscription = definition.kind === 'OperationDefinition'
    && definition.operation === 'subscription';
  const isExpectedPageShutdown = isSubscription
    && networkError?.message === 'Socket closed'
    && document.visibilityState === 'hidden';
  if (isExpectedPageShutdown) return;

  // Operación ajena a identidad pública -> deriva fallo de autorización -> handleSessionExpired
  if (shouldTerminateSessionForOperation(
    operation.operationName,
    normalizedErrors,
    networkError,
  )) {
    handleSessionExpired();
    return;
  }

  // Fallo de autorización restante -> sale antes de console.error -> errorLink
  if (isAuthorizationFailure(normalizedErrors, networkError)) return;

  // Fallo restante -> registra operación, message y path GraphQL, y mensaje de red -> consola
  console.error('GraphQL operation failed', JSON.stringify({
    operation: operation.operationName,
    graphQLErrors: normalizedErrors.map(({ message, path }) => ({ message, path })),
    networkError: networkError?.message,
  }));
});

// Operación Apollo -> aplica sessionBoundaryLink antes del split -> WS o HTTP con authLink
const transportLink = sessionBoundaryLink.concat(
  split(
    // Documento GraphQL -> comprueba si su definición principal es subscription -> selección de WS
    ({ query }) => {
      const definition = getMainDefinition(query);
      return definition.kind === 'OperationDefinition' && definition.operation === 'subscription';
    },
    wsLink,
    authLink.concat(httpLink),
  ),
);

// Valor entrante de Query -> sustituye el valor anterior -> campo en caché Apollo
const replaceIncoming = (_existing, incoming) => incoming;

// Links y políticas -> aplica errorLink antes de transportLink y configura la caché -> ApolloClient
const createApolloClient = () => new ApolloClient({
  link: errorLink.concat(transportLink),
  cache: new InMemoryCache({
    typePolicies: {
      Message: {
        keyFields: ['id'],
      },
      User: {
        keyFields: ['id'],
      },
      Inquiry: {
        keyFields: ['id'],
      },
      Comment: {
        keyFields: ['id'],
      },
      Reaction: {
        keyFields: ['id'],
      },
      CommentReaction: {
        keyFields: ['id'],
      },
      SocialAttachment: {
        keyFields: ['id'],
      },
      AcademicResource: {
        keyFields: ['id'],
      },
      AcademicProgress: {
        keyFields: ['id'],
      },
      JobOffer: {
        keyFields: ['id'],
      },
      JobApplication: {
        keyFields: ['id'],
      },
      Subject: {
        keyFields: ['id'],
      },
      Career: {
        keyFields: ['id'],
      },
      Notification: {
        keyFields: ['id'],
      },
      AuditLog: {
        keyFields: ['id'],
      },
      Query: {
        fields: {
          me: {
            merge: replaceIncoming,
          },
          inquiriesPage: {
            keyArgs: ['searchTerm', 'careerId', 'careerIds', 'subjectIds', 'inquiryId', 'authorId'],
            merge: replaceIncoming,
          },
          conversation: {
            keyArgs: ['otherUserId'],
            merge: replaceIncoming,
          },
          messagingContacts: {
            keyArgs: false,
            merge: replaceIncoming,
          },
          activeConversations: {
            keyArgs: false,
            merge: replaceIncoming,
          },
          searchMyMessages: {
            keyArgs: ['searchTerm'],
            merge: replaceIncoming,
          },
          myNotifications: {
            keyArgs: ['first'],
            merge: replaceIncoming,
          },
          unreadNotificationCount: {
            merge: replaceIncoming,
          },
          myNotificationPreferences: {
            merge: replaceIncoming,
          },
          academicResources: {
            keyArgs: ['subjectId', 'searchTerm', 'category'],
            merge: replaceIncoming,
          },
          resourcesBySubject: {
            keyArgs: ['subjectId', 'searchTerm', 'category'],
            merge: replaceIncoming,
          },
          jobOffers: {
            keyArgs: ['onlyActive', 'where', 'careerIds'],
            merge: replaceIncoming,
          },
          myJobOffers: {
            keyArgs: false,
            merge: replaceIncoming,
          },
          myAcademicProgress: {
            merge: replaceIncoming,
          },
          academicProgressForUser: {
            keyArgs: ['userId'],
            merge: replaceIncoming,
          },
          academicStudents: {
            keyArgs: ['subjectId'],
            merge: replaceIncoming,
          },
        },
      },
    },
  }),
});

export class GraphQLProvider extends GeneralDataProvider {
  // GraphQLProvider -> crea ApolloClient una vez y reutiliza activeApolloClient -> apolloInstance
  constructor() {
    super();
    if (!activeApolloClient) {
      activeApolloClient = createApolloClient();
    }
    this.apolloInstance = activeApolloClient;
  }

  // Llamada estática -> delega clearStore() al cliente activo si existe -> promesa de limpieza
  static clearApolloStore() {
    return clearActiveApolloStore();
  }

  // Sesión -> incrementa sessionEpoch, ejecuta terminate() y publica disconnected -> clearStore()
  static async invalidateSessionTransport() {
    sessionEpoch += 1;
    graphQLWsClient.terminate();
    publishSocketStatus('disconnected');
    try {
      await clearActiveApolloStore();
    // Fallo de clearStore() -> espera cache.reset() si existe y registra el error -> caché y consola
    } catch (error) {
      await activeApolloClient?.cache?.reset?.();
      console.error('Apollo session cleanup failed; normalized cache was reset.', error);
    }
  }

  // AuthContext -> registra handler de cierre local y por eventos storage -> función de baja
  static registerSessionTerminationHandler(handler) {
    sessionTerminationHandler = handler;
    // Baja del handler -> lo retira solo si sigue siendo el registrado -> sessionTerminationHandler
    return () => {
      if (sessionTerminationHandler === handler) {
        sessionTerminationHandler = null;
      }
    };
  }

  // Solicitud de cierre -> comparte promesa activa o ejecuta handler o fallback -> cierre en curso
  static requestSessionTermination(reason = 'manual') {
    if (sessionTerminationPromise) {
      return sessionTerminationPromise;
    }

    // Fallback -> borra token y user, ejecuta resetToken y resetUser e invalida transporte -> sesión
    const handler = sessionTerminationHandler ?? (async (fallbackReason) => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      GraphQLProvider.resetToken();
      GraphQLProvider.resetUser();
      await GraphQLProvider.invalidateSessionTransport();

      // Fallback tras invalidar -> marca expired en sessionStorage y redirige si procede -> /login
      if (fallbackReason === 'expired') {
        sessionStorage.setItem('oneitb-session-expired', '1');
      }

      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    });

    // Solicitud nueva -> difiere handler(reason) y limpia la promesa en finally -> cierre deduplicado
    sessionTerminationPromise = Promise.resolve()
      .then(() => handler(reason))
      .finally(() => {
        sessionTerminationPromise = null;
      });

    return sessionTerminationPromise;
  }

  // Transición de sesión -> reutiliza promesa de cierre o devuelve una resuelta -> espera del llamador
  static waitForSessionTermination() {
    return sessionTerminationPromise ?? Promise.resolve();
  }

  // Login -> desactiva sessionExpirationHandled -> próxima expiración procesable
  static resetSessionExpirationGuard() {
    sessionExpirationHandled = false;
  }
}
