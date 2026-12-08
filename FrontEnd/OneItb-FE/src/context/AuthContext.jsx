import React, {
  createContext,
  useCallback,
  useEffect,
  useState,
} from 'react';
import { GraphQLProvider } from '../data/graphql/GraphqlProvider';
import { clearMicrosoftIdentitySession } from '../auth/microsoftEntra';
import { isMicrosoftRedirectFlowPending } from '../auth/microsoftRedirectFlow';

export const AuthContext = createContext();

export const AUTH_IDENTITY_PROVIDERS = Object.freeze({
  LOCAL: 'local',
  MICROSOFT: 'microsoft',
});

// localStorage -> exige token y user con id o borra ambos -> sesión o null
const readPersistedSession = () => {
  const storedToken = localStorage.getItem('token');
  const serializedUser = localStorage.getItem('user');
  if (!storedToken || !serializedUser) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return null;
  }

  try {
    const storedUser = JSON.parse(serializedUser);
    if (!storedUser || typeof storedUser !== 'object' || !storedUser.id) {
      throw new Error('Invalid persisted user.');
    }

    return { token: storedToken, user: storedUser };
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return null;
  }
};

// Sesión persistida y eventos de identidad -> coordinan el estado de sesión -> AuthContext.Provider
export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);
  const [sessionVersion, setSessionVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Montaje -> hidrata la sesión si es válida y finaliza la carga -> estado de AuthProvider
  useEffect(() => {
    const persistedSession = readPersistedSession();
    if (persistedSession) {
      setAuth(persistedSession.user);
      setToken(persistedSession.token);
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  // Cierre o reemplazo -> invalida transporte antes de limpiar MSAL o releer la sesión -> AuthContext
  const terminateLocalSession = useCallback(async (reason = 'manual') => {
    const preserveMicrosoftTransition = reason === 'expired'
      && isMicrosoftRedirectFlowPending();
    const isReplacement = reason === 'remote-replacement';

    if (!isReplacement) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      GraphQLProvider.resetToken();
      GraphQLProvider.resetUser();

      setToken(null);
      setAuth({});
      setIsAuthenticated(false);
    }
    setSessionVersion((current) => current + 1);

    await GraphQLProvider.invalidateSessionTransport();
    if (!preserveMicrosoftTransition) {
      await clearMicrosoftIdentitySession();
    }

    if (isReplacement) {
      const persisted = readPersistedSession();
      if (persisted) {
        GraphQLProvider.setToken(persisted.token);
        GraphQLProvider.setUser(persisted.user);
        setToken(persisted.token);
        setAuth(persisted.user);
        setIsAuthenticated(true);
      } else {
        GraphQLProvider.resetToken();
        GraphQLProvider.resetUser();
        setToken(null);
        setAuth({});
        setIsAuthenticated(false);
      }
    }

    if (reason === 'expired' && !preserveMicrosoftTransition) {
      sessionStorage.setItem('oneitb-session-expired', '1');
      if (window.location.pathname !== '/login') {
        window.location.assign('/login');
      }
    }
  }, []);

  useEffect(() => (
    GraphQLProvider.registerSessionTerminationHandler(terminateLocalSession)
  ), [terminateLocalSession]);

  // Montaje y desmontaje -> suscribe y retira el listener de storage -> window
  useEffect(() => {
    // Evento storage de token -> distingue cierre vigente y reemplazo -> GraphQLProvider
    const handleStorageChange = (event) => {
      if (event.key === 'token') {
        const currentToken = localStorage.getItem('token');
        const isRemoteLogout = event.oldValue && event.newValue === null;
        if (isRemoteLogout) {
          if (currentToken && currentToken !== event.oldValue) {
            return;
          }
          void GraphQLProvider.requestSessionTermination('remote');
          return;
        }

        const isRemoteReplacement = event.newValue && event.newValue !== event.oldValue;
        if (isRemoteReplacement) {
          void GraphQLProvider.requestSessionTermination('remote-replacement');
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Login -> valida e invalida transporte antes de guardar -> GraphQLProvider, localStorage y estado
  const login = useCallback(async (
    authToken,
    userObj,
    { identityProvider = AUTH_IDENTITY_PROVIDERS.LOCAL } = {},
  ) => {
    if (!authToken || !userObj?.id) {
      throw new Error('La sesion recibida no es valida.');
    }
    if (!Object.values(AUTH_IDENTITY_PROVIDERS).includes(identityProvider)) {
      throw new Error('El proveedor de identidad recibido no es valido.');
    }

    await GraphQLProvider.waitForSessionTermination();
    await GraphQLProvider.invalidateSessionTransport();
    if (identityProvider !== AUTH_IDENTITY_PROVIDERS.MICROSOFT) {
      await clearMicrosoftIdentitySession();
    }
    GraphQLProvider.resetSessionExpirationGuard();

    GraphQLProvider.setToken(authToken);
    GraphQLProvider.setUser(userObj);
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userObj));

    setToken(authToken);
    setAuth(userObj);
    setIsAuthenticated(true);
    setSessionVersion((current) => current + 1);
  }, []);

  const logout = useCallback(() => (
    GraphQLProvider.requestSessionTermination('manual')
  ), []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        isAuthenticated,
        isLoading,
        token,
        sessionVersion,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
