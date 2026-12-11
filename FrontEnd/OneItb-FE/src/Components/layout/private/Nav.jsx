import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { resolveRootAvatarPath } from '../../../utils/avatarAssetPath';
import { useQuery, useSubscription } from '@apollo/client';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { SupportTicketModal } from '../../support/SupportTicketModal';
import { isOpenSupportTicket } from '../../support/SupportTicketStatus';
import useAuth from '../../../hooks/useAuth';
import { NotificationBell } from '../../notifications/NotificationBell';
import { useTheme } from '../../../context/ThemeContext';
import { GET_USER_PROFILE } from '../../../data/graphql/queries/getUserProfile';
import { GET_UNREAD_MESSAGES_COUNT } from '../../../data/graphql/chat';
import { JOB_OFFER_CREATED } from '../../../data/graphql/jobs';
import { ASSIGNED_SUPPORT_TICKET_SUMMARIES } from '../../../data/graphql/support';
import { apiBaseUrl } from '../../../utils/uploadFile';
import { EMPLOYER_REQUEST_NAVIGATION } from '../../jobs/employerNavigation';
import {
  buildNavigationItems,
  formatNavigationBadge,
  isNavigationItemActive,
} from './navigationItems';
import { useProgressiveNavigation } from './useProgressiveNavigation';

const NAV_BASE = [
  'relative flex items-center gap-2 whitespace-nowrap rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium cursor-pointer',
  'transition-all duration-150 ease-out will-change-transform',
  'hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/10 hover:text-white',
  'hover:shadow-[0_4px_14px_rgba(59,130,246,0.30),0_1px_4px_rgba(0,0,0,0.25)]',
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300',
].join(' ');

const NAV_ACTIVE = 'border-blue-300/30 bg-white/15 text-white ring-1 ring-blue-300/20 shadow-[0_4px_14px_rgba(59,130,246,0.34),0_1px_4px_rgba(0,0,0,0.25)]';
const NAV_INACTIVE = 'text-slate-300';
const MENU_LINK_BASE = 'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300';
const MENU_LINK_ACTIVE = 'bg-blue-500/15 text-white ring-1 ring-blue-300/25';
const MENU_LINK_INACTIVE = 'text-slate-300 hover:bg-white/10 hover:text-white';
const supportTicketIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

// Ruta de avatar -> normaliza URL absoluta o prefija apiBaseUrl -> alimenta img.
const resolveAssetUrl = (value) => {
  if (!value) return null;
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
  if (value.startsWith('/')) return resolveRootAvatarPath(value, apiBaseUrl);
  return value;
};

// Nombre de usuario -> extrae hasta dos iniciales en mayúscula -> nutre avatar fallback.
const getInitials = (name = 'Usuario') => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0]?.toUpperCase())
  .join('') || 'U';

// Conteo en ítem -> formatea badge compacto o flotante -> indica novedades sin leer.
const NavigationBadge = ({ item, badgeId, compact = false }) => {
  const value = formatNavigationBadge(item.badge);
  if (!value) return null;

  return (
    <>
      <span id={badgeId} className="sr-only">{item.badgeLabel}</span>
      <span
        aria-hidden="true"
        className={compact
          ? 'ml-auto rounded-full bg-red-700 px-2 py-0.5 text-[10px] font-black text-white'
          : 'absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border border-white/60 bg-red-700 px-1 text-[10px] font-black leading-none text-white shadow-sm'}
      >
        {value}
      </span>
    </>
  );
};

// Ítem de navegación y ruta actual -> marca estado activo -> renderiza NavLink con badge.
const NavigationItem = ({ item, pathname, compact = false, onNavigate }) => {
  const active = isNavigationItemActive(item, pathname);
  const badgeId = useId();
  return (
    <NavLink
      to={item.to}
      end={item.exact}
      role={compact ? 'menuitem' : undefined}
      aria-label={item.label}
      aria-describedby={item.badge > 0 ? badgeId : undefined}
      onClick={onNavigate}
      className={compact
        ? `${MENU_LINK_BASE} ${active ? MENU_LINK_ACTIVE : MENU_LINK_INACTIVE}`
        : `${NAV_BASE} ${active ? NAV_ACTIVE : NAV_INACTIVE}`}
    >
      <i
        aria-hidden="true"
        className={`${item.icon} ${compact ? 'w-4 text-xs text-blue-200' : 'text-xs'}`}
      />
      <span>{item.label}</span>
      <NavigationBadge item={item} badgeId={badgeId} compact={compact} />
    </NavLink>
  );
};

// Sesión, consultas y suscripciones -> arma barra progresiva y menú usuario -> gestiona UX.
export const Nav = () => {
  const { auth, isAuthenticated, token, sessionVersion } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [supportSession, setSupportSession] = useState(null);
  const userMenuButtonRef = useRef(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [jobOfferBadgeCount, setJobOfferBadgeCount] = useState(0);
  const dropdownRef = useRef(null);
  const overflowRef = useRef(null);
  const overflowButtonRef = useRef(null);
  const lastJobOfferIdRef = useRef(null);
  const lastUnreadPathRef = useRef(location.pathname);
  const isDark = theme === 'dark';
  const safeAuth = auth ?? {};
  const isEmployer = safeAuth.role === 'Empleador';
  const isProfessor = safeAuth.role === 'Profesor';
  const hasJobOfferUpdates = ['Estudiante', 'Egresado', 'Moderador'].includes(safeAuth.role);
  const isAuthenticatedUser = Boolean(isAuthenticated && token && safeAuth?.id);

  const { data: meData } = useQuery(GET_USER_PROFILE, {
    skip: !isAuthenticatedUser,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  });
  const { data: unreadMessagesData, refetch: refetchUnreadMessages } = useQuery(GET_UNREAD_MESSAGES_COUNT, {
    skip: !isAuthenticatedUser,
    fetchPolicy: 'cache-and-network',
  });
  const { data: jobOfferSubscriptionData } = useSubscription(JOB_OFFER_CREATED, {
    skip: !isAuthenticatedUser || !hasJobOfferUpdates,
  });
  const { data: supportData, loading: loadingSupport } = useQuery(ASSIGNED_SUPPORT_TICKET_SUMMARIES, {
    skip: !isAuthenticatedUser || !isProfessor,
    fetchPolicy: 'network-only',
    pollInterval: isAuthenticatedUser && isProfessor ? 60_000 : 0,
  });
  const derivedTickets = isAuthenticatedUser && isProfessor ? supportData?.assignedSupportTickets ?? [] : [];
  const openDerivedTickets = derivedTickets.filter(isOpenSupportTicket);
  const firstDerivedTicket = openDerivedTickets[0] ?? derivedTickets[0];
  const supportBadge = {
    badge: openDerivedTickets.length,
    badgeLabel: openDerivedTickets.length === 1 ? '1 ticket derivado abierto' : `${openDerivedTickets.length} tickets derivados abiertos`,
  };
  const supportBadgeId = useId();
  const supportParams = new URLSearchParams(location.search);
  const linkedTicket = supportParams.get('supportTicket')?.toLowerCase();
  const requestedTab = supportParams.get('supportTab');
  const linkedTab = requestedTab === 'assigned' && isProfessor ? 'assigned'
    : requestedTab === 'admin' && safeAuth.role === 'Administrador' ? 'admin' : 'mine';
  const hasTicketLink = location.pathname === '/profile' && supportTicketIdPattern.test(linkedTicket ?? '');
  const localSupportOpen = supportSession?.id === safeAuth.id && supportSession?.version === sessionVersion;
  const waitingForAssigned = supportSession?.waitForAssigned && loadingSupport;
  const menuTicketId = supportSession?.waitForAssigned ? firstDerivedTicket?.id : supportSession?.ticketId;

  // Cierre de soporte -> retira el destino del enlace -> conserva la vista actual
  const closeSupport = () => {
    setSupportSession(null);
    if (!hasTicketLink) return;
    supportParams.delete('supportTicket');
    supportParams.delete('supportTab');
    navigate({ pathname: location.pathname, search: supportParams.toString(), hash: location.hash },
      { replace: true, state: location.state });
  };

  // Navegación autenticada -> actualiza el contador aunque el encabezado siga montado -> badge
  useEffect(() => {
    const changedPath = lastUnreadPathRef.current !== location.pathname;
    lastUnreadPathRef.current = location.pathname;
    if (changedPath && isAuthenticatedUser) refetchUnreadMessages().catch(() => {});
  }, [isAuthenticatedUser, location.pathname, refetchUnreadMessages]);

  const hasSessionProfile = Boolean(
    isAuthenticatedUser
    && meData?.me?.id
    && safeAuth?.id
    && meData.me.id === safeAuth.id,
  );
  const sessionProfile = hasSessionProfile ? meData.me : null;
  const currentUser = sessionProfile || safeAuth;
  const currentName = currentUser?.fullName || safeAuth?.fullName || safeAuth?.username || 'Usuario';
  const resolvedAvatarUrl = resolveAssetUrl(currentUser?.avatarUrl || safeAuth?.avatarUrl);
  const unreadMessageCount = unreadMessagesData?.unreadMessagesCount ?? 0;
  const navigationItems = useMemo(
    () => buildNavigationItems({
      role: safeAuth?.role,
      unreadMessageCount,
      jobOfferBadgeCount: hasJobOfferUpdates ? jobOfferBadgeCount : 0,
    }).filter((item) => !isEmployer || item.id !== 'academic'),
    [hasJobOfferUpdates, isEmployer, jobOfferBadgeCount, safeAuth?.role, unreadMessageCount],
  );
  const {
    containerRef,
    measurementRef,
    overflowMeasurementRef,
    visibleCount,
  } = useProgressiveNavigation(navigationItems.map((item) => item.id));
  const visibleItems = navigationItems.slice(0, visibleCount);
  const overflowItems = navigationItems.slice(visibleCount);
  const overflowBadgeCount = overflowItems.reduce(
    (total, item) => total + Math.max(0, Number(item.badge) || 0),
    0,
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (overflowRef.current && !overflowRef.current.contains(event.target)) {
        setOverflowOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!overflowOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setOverflowOpen(false);
      overflowButtonRef.current?.focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [overflowOpen]);

  useEffect(() => {
    setAvatarFailed(false);
    setDropdownOpen(false);
    setOverflowOpen(false);
  }, [safeAuth?.id, resolvedAvatarUrl, sessionVersion]);

  useEffect(() => {
    if (location.pathname.startsWith('/empleos')) setJobOfferBadgeCount(0);
    setOverflowOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (overflowItems.length === 0) setOverflowOpen(false);
  }, [overflowItems.length]);

  useEffect(() => {
    const offer = jobOfferSubscriptionData?.jobOfferCreated;
    if (!hasJobOfferUpdates || !offer?.id || offer.id === lastJobOfferIdRef.current) return;
    lastJobOfferIdRef.current = offer.id;
    if (!location.pathname.startsWith('/empleos')) {
      setJobOfferBadgeCount((current) => Math.min(current + 1, 9));
    }
  }, [hasJobOfferUpdates, jobOfferSubscriptionData, location.pathname]);

  return (
    <nav aria-label="Navegación principal" className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
      {isAuthenticatedUser ? (
        <div ref={containerRef} data-testid="progressive-navigation-region" className="relative min-w-0 flex-1">
          <div className="flex min-w-0 items-center justify-end gap-1 overflow-visible">
            <ul className="m-0 flex min-w-0 list-none items-center gap-1 p-0">
              {visibleItems.map((item) => (
                <li key={item.id}>
                  <NavigationItem item={item} pathname={location.pathname} />
                </li>
              ))}
            </ul>

            {overflowItems.length > 0 && (
              <div ref={overflowRef} className="relative shrink-0">
                <button
                  ref={overflowButtonRef}
                  type="button"
                  onClick={() => setOverflowOpen((current) => !current)}
                  className={[
                    'relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10',
                    'bg-white/5 text-slate-200 transition hover:-translate-y-0.5 hover:bg-white/10 hover:text-white cursor-pointer',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300',
                    overflowOpen ? 'ring-1 ring-blue-300/30 shadow-[0_4px_14px_rgba(59,130,246,0.34)]' : '',
                  ].join(' ')}
                  aria-label={overflowOpen ? 'Cerrar más opciones de navegación' : 'Abrir más opciones de navegación'}
                  aria-expanded={overflowOpen}
                  aria-haspopup="menu"
                  aria-controls="navigation-overflow-menu"
                  aria-describedby={overflowBadgeCount > 0 && !overflowOpen ? 'navigation-overflow-badge' : undefined}
                >
                  <i aria-hidden="true" className={`fa-solid ${overflowOpen ? 'fa-xmark' : 'fa-ellipsis'} text-sm`} />
                  {overflowBadgeCount > 0 && !overflowOpen && (
                    <>
                      <span id="navigation-overflow-badge" className="sr-only">
                        {overflowBadgeCount} novedades en opciones de navegación
                      </span>
                      <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border border-slate-950 bg-red-700 px-1 text-[9px] font-black leading-none text-white shadow-sm">
                        {formatNavigationBadge(overflowBadgeCount)}
                      </span>
                    </>
                  )}
                </button>

                {overflowOpen && (
                  <div
                    id="navigation-overflow-menu"
                    role="menu"
                    className="absolute right-0 top-[calc(100%+12px)] z-[80] w-[min(18rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-white/10 bg-slate-800/96 p-2 text-slate-100 shadow-[0_24px_70px_rgba(15,23,42,0.38)] backdrop-blur-xl ring-1 ring-blue-400/10"
                  >
                    <div className="grid gap-1">
                      {overflowItems.map((item) => (
                        <NavigationItem
                          key={item.id}
                          item={item}
                          pathname={location.pathname}
                          compact
                          onNavigate={() => setOverflowOpen(false)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            ref={measurementRef}
            aria-hidden="true"
            className="pointer-events-none fixed -left-[10000px] top-0 flex items-center gap-1 invisible"
          >
            {navigationItems.map((item) => (
              <span key={item.id} data-navigation-measure-item className={`${NAV_BASE} ${NAV_INACTIVE}`}>
                <i className={`${item.icon} text-xs`} />
                <span>{item.label}</span>
              </span>
            ))}
            <span ref={overflowMeasurementRef} className="h-9 w-9 shrink-0" />
          </div>
        </div>
      ) : (
        <>
          <div className="min-w-0 flex-1" />
          <button
            type="button"
            role="switch"
            aria-label={(isDark ? 'Tech Noir' : 'Clean Tech') + ' / Modo oscuro'}
            aria-checked={isDark}
            onClick={toggleTheme}
            className="theme-toggle-track inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-slate-400 bg-slate-800 px-3 text-sm font-semibold text-slate-100 hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 dark:border-blue-300 dark:bg-slate-900 dark:text-blue-100 dark:hover:bg-slate-700"
          >
            <i aria-hidden="true" className={`fa-solid ${isDark ? 'fa-moon' : 'fa-sun'}`} />
            {isDark ? 'Tech Noir' : 'Clean Tech'}
          </button>
          <div ref={overflowRef} className="relative md:hidden">
            <button
              ref={overflowButtonRef}
              type="button"
              onClick={() => setOverflowOpen((current) => !current)}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-400 bg-white/5 text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              aria-label={overflowOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              aria-expanded={overflowOpen}
              aria-controls={overflowOpen ? 'public-navigation-menu' : undefined}
            >
              <i aria-hidden="true" className={`fa-solid ${overflowOpen ? 'fa-xmark' : 'fa-bars'} text-sm`} />
            </button>
            {overflowOpen && (
              <div id="public-navigation-menu" className="absolute right-0 top-[calc(100%+12px)] z-[80] w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-white/10 bg-slate-800/96 p-2 shadow-[0_24px_70px_rgba(15,23,42,0.38)] backdrop-blur-xl">
                <div className="grid gap-1">
                  <NavLink to={EMPLOYER_REQUEST_NAVIGATION.path} onClick={() => setOverflowOpen(false)} className={MENU_LINK_INACTIVE + ' ' + MENU_LINK_BASE}>
                    <i aria-hidden="true" className="fa-solid fa-building w-4 text-xs text-cyan-200" />
                    <span>{EMPLOYER_REQUEST_NAVIGATION.shortLabel}</span>
                  </NavLink>
                  <NavLink to="/login" onClick={() => setOverflowOpen(false)} className={MENU_LINK_INACTIVE + ' ' + MENU_LINK_BASE}>
                    <i aria-hidden="true" className="fa-solid fa-right-to-bracket w-4 text-xs text-blue-200" />
                    <span>Iniciar Sesión</span>
                  </NavLink>
                  <NavLink to="/register" onClick={() => setOverflowOpen(false)} className={MENU_LINK_INACTIVE + ' ' + MENU_LINK_BASE}>
                    <i aria-hidden="true" className="fa-solid fa-user-plus w-4 text-xs text-blue-200" />
                    <span>Registrarse</span>
                  </NavLink>
                </div>
              </div>
            )}
          </div>
          <div data-testid="desktop-auth-actions" className="hidden shrink-0 items-center gap-2 md:flex">
            <Link to={EMPLOYER_REQUEST_NAVIGATION.path} className="rounded-lg border border-cyan-300/35 bg-cyan-300/5 px-3 py-1.5 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
              {EMPLOYER_REQUEST_NAVIGATION.shortLabel}
            </Link>
            <Link to="/login" className={`${NAV_BASE} ${NAV_INACTIVE}`}>Iniciar Sesión</Link>
            <Link to="/register" className="rounded-lg border border-transparent bg-blue-700 px-4 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">Registrarse</Link>
          </div>
        </>
      )}

      {isAuthenticatedUser && (
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden max-w-36 truncate text-sm font-medium text-slate-300 2xl:block">
            Hola, <span className="font-semibold text-white">{currentName}</span>
          </span>

          <NotificationBell />

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((current) => !current)}
              className="relative flex cursor-pointer items-center gap-1 rounded-full border border-transparent p-0.5 transition hover:-translate-y-0.5 hover:border-white/20 hover:shadow-[0_4px_14px_rgba(59,130,246,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              ref={userMenuButtonRef}
              aria-label="Menú de usuario"
              aria-expanded={dropdownOpen}
              aria-describedby={openDerivedTickets.length ? supportBadgeId : undefined}
            >
              {!avatarFailed && resolvedAvatarUrl ? (
                <img
                  src={resolvedAvatarUrl}
                  onError={() => setAvatarFailed(true)}
                  className="h-9 w-9 rounded-full object-cover ring-2 ring-white/20"
                  alt="Foto de perfil"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-black text-slate-100 ring-2 ring-white/20" aria-hidden="true">
                  {getInitials(currentName)}
                </span>
              )}
              <i aria-hidden="true" className={`fa-solid fa-chevron-down text-xs text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              <NavigationBadge item={supportBadge} badgeId={supportBadgeId} />
            </button>

            {dropdownOpen && (
              <ul className="absolute right-0 top-[calc(100%+12px)] z-[80] m-0 w-64 list-none overflow-hidden rounded-2xl border border-slate-200 bg-white/95 p-0 py-1.5 text-slate-900 shadow-[0_24px_70px_rgba(15,23,42,0.14)] backdrop-blur-xl ring-1 ring-slate-900/5 dark:border-white/10 dark:bg-slate-800/96 dark:text-slate-100 dark:shadow-[0_24px_70px_rgba(15,23,42,0.36)] dark:ring-blue-400/10">
                <li><NavLink to="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]"><i aria-hidden="true" className="fa-solid fa-user w-4 text-blue-300" />Mi Perfil</NavLink></li>
                <li><NavLink to="/profile/edit" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/[0.05]"><i aria-hidden="true" className="fa-solid fa-pen-to-square w-4 text-blue-300" />Editar Perfil</NavLink></li>
                <li>
                  <button
                    type="button"
                    role="switch"
                    aria-label={(isDark ? 'Tech Noir' : 'Clean Tech') + ' / Modo oscuro'}
                    aria-checked={isDark}
                    onClick={toggleTheme}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 dark:text-slate-200 dark:hover:bg-white/[0.05] dark:focus-visible:outline-blue-300"
                  >
                    <span className="flex items-center gap-3">
                      <i aria-hidden="true" className={`fa-solid ${isDark ? 'fa-moon' : 'fa-sun'} w-4 ${isDark ? 'text-blue-300' : 'text-amber-700'}`} />
                      <span>{isDark ? 'Tech Noir' : 'Clean Tech'}</span>
                    </span>
                    <span aria-hidden="true" className={`theme-toggle-track relative inline-flex h-6 w-11 items-center rounded-full border ${isDark ? 'border-blue-300/70 bg-blue-500/20' : 'border-amber-700 bg-amber-50'}`}>
                      <span className={`theme-toggle-thumb inline-flex h-5 w-5 items-center justify-center rounded-full shadow-sm ${isDark ? 'translate-x-5 bg-blue-300 text-slate-950' : 'translate-x-0.5 bg-white text-amber-700'}`}>
                        <i className={`fa-solid ${isDark ? 'fa-moon' : 'fa-sun'} text-[10px]`} />
                      </span>
                    </span>
                  </button>
                </li>
                <li>
                  <button type="button" aria-haspopup="dialog" aria-label="Soporte / Tickets"
                    aria-describedby={openDerivedTickets.length ? `${supportBadgeId}-menu` : undefined} onClick={() => {
                    userMenuButtonRef.current?.focus();
                    setDropdownOpen(false);
                    setSupportSession({
                      id: safeAuth.id, version: sessionVersion, ticketId: firstDerivedTicket?.id,
                      waitForAssigned: isProfessor && loadingSupport && !supportData,
                    });
                  }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5">
                    <i aria-hidden="true" className="fa-solid fa-ticket w-4 text-blue-300" />Soporte / Tickets
                    <NavigationBadge item={supportBadge} badgeId={`${supportBadgeId}-menu`} compact />
                  </button>
                </li>
                <li className="my-1 border-t border-slate-200 dark:border-white/10" />
                <li><NavLink to="/logout" onClick={() => setDropdownOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10"><i aria-hidden="true" className="fa-solid fa-arrow-right-from-bracket w-4" />Salir</NavLink></li>
              </ul>
            )}
          </div>
        </div>
      )}
      {isAuthenticatedUser && (hasTicketLink || (localSupportOpen && !waitingForAssigned)) && (
        <SupportTicketModal key={`${safeAuth.id}:${sessionVersion}:${hasTicketLink ? location.key : 'menu'}`}
          role={safeAuth.role} viewerId={safeAuth.id} onClose={closeSupport}
          initialTab={hasTicketLink ? linkedTab : menuTicketId ? 'assigned' : 'mine'}
          initialTicketId={hasTicketLink ? linkedTicket : menuTicketId} />
      )}
    </nav>
  );
};
