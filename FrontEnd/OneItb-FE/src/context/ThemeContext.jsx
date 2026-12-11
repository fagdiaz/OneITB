import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const STORAGE_KEY = 'oneitb-theme';
const ThemeContext = createContext(null);

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

// value -> admite solo 'dark' o 'light' -> tema válido o null
const normalizeTheme = (value) => (value === 'dark' || value === 'light' ? value : null);

// Arranque -> recupera el tema guardado o usa 'light' -> estado inicial
const getInitialTheme = () => {
  if (!isBrowser) return 'light';
  try {
    return normalizeTheme(window.localStorage.getItem(STORAGE_KEY)) ?? 'light';
  } catch {
    return 'light';
  }
};

// theme -> ajusta la clase 'dark' y colorScheme en navegador -> documentElement
const applyTheme = (theme) => {
  if (!isBrowser) return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
};

// Conserva la clase durante la transición CSS de 260 ms y un fotograma de margen.
const TRANSITION_DURATION_MS = 280;

// Tema base y tema temporal -> prioriza themeOverride cuando existe -> ThemeContext.Provider
export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(getInitialTheme);
  const [themeOverride, setThemeOverride] = useState(null);
  const overrideStackRef = useRef([]);
  const transitionTimerRef = useRef(null);
  const requestedThemeRef = useRef(theme);
  const effectiveTheme = themeOverride ?? theme;

  // Cambio de tema -> renueva la transición si el navegador permite movimiento -> documentElement
  const beginThemeTransition = useCallback(() => {
    if (!isBrowser) return;
    const root = document.documentElement;
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      root.classList.remove('theme-transitioning');
      transitionTimerRef.current = null;
      return;
    }
    root.classList.add('theme-transitioning');
    // Temporizador vencido -> quita 'theme-transitioning' y libera su ref -> documentElement
    transitionTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      transitionTimerRef.current = null;
    }, TRANSITION_DURATION_MS);
  }, []);

  // nextTheme -> valida, pide transición si cambia y guarda en navegador -> estado y localStorage
  const setTheme = useCallback((nextTheme) => {
    const currentTheme = requestedThemeRef.current;
    const resolvedTheme = normalizeTheme(typeof nextTheme === 'function' ? nextTheme(currentTheme) : nextTheme);
    if (!resolvedTheme) return;
    if (resolvedTheme !== currentTheme && overrideStackRef.current.length === 0) beginThemeTransition();
    requestedThemeRef.current = resolvedTheme;
    setThemeState(resolvedTheme);
    if (isBrowser) {
      try {
        window.localStorage.setItem(STORAGE_KEY, resolvedTheme);
      } catch {
        // La preferencia sigue activa en memoria si el navegador bloquea el almacenamiento.
      }
    }
  }, [beginThemeTransition]);

  // Alternancia solicitada -> solicita la transición y cambia entre 'dark' y 'light' -> tema base
  const toggleTheme = useCallback(() => {
    setTheme((current) => current === 'dark' ? 'light' : 'dark');
  }, [setTheme]);

  // requestedTheme -> valida y apila el tema temporal si es válido -> themeOverride
  const registerThemeOverride = useCallback((requestedTheme) => {
    const resolvedTheme = normalizeTheme(requestedTheme);
    if (!resolvedTheme) return () => {};

    const override = { id: Symbol('theme-override'), theme: resolvedTheme };
    overrideStackRef.current = [...overrideStackRef.current, override];
    setThemeOverride(resolvedTheme);

    // override.id -> quita su entrada y elige el último tema vigente o null -> themeOverride
    return () => {
      overrideStackRef.current = overrideStackRef.current.filter(
        (candidate) => candidate.id !== override.id,
      );
      setThemeOverride(
        overrideStackRef.current.at(-1)?.theme ?? null,
      );
    };
  }, []);

  useLayoutEffect(() => {
    applyTheme(effectiveTheme);
  }, [effectiveTheme]);

  // Desmontaje -> cancela el temporizador si existe y retira 'theme-transitioning' -> documentElement
  useEffect(() => () => {
    if (!isBrowser) return;
    if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = null;
    document.documentElement.classList.remove('theme-transitioning');
  }, []);

  const value = useMemo(() => ({
    theme,
    effectiveTheme,
    isDark: effectiveTheme === 'dark',
    registerThemeOverride,
    setTheme,
    toggleTheme,
  }), [effectiveTheme, registerThemeOverride, theme, setTheme, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// ThemeContext -> exige un proveedor y devuelve su valor -> consumidor de useTheme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

// theme solicitado -> registra el tema temporal y lo libera al limpiar -> pila de ThemeProvider
export const useThemeOverride = (theme) => {
  const { registerThemeOverride } = useTheme();

  useLayoutEffect(
    () => registerThemeOverride(theme),
    [registerThemeOverride, theme],
  );
};
