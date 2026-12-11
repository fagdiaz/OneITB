import React, { useEffect, useMemo, useRef, useState } from 'react';
import { resolveRootAvatarPath } from '../../../utils/avatarAssetPath';
import { useQuery } from '@apollo/client';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';
import { GET_SUBJECTS } from '../../../data/graphql/queries/subjects';
import { GET_USER_PROFILE } from '../../../data/graphql/queries/getUserProfile';
import { GET_CAREERS } from '../../../data/graphql/queries/careers';
import { SEARCH_PUBLIC_PROFILES } from '../../../data/graphql/queries/searchPublicProfiles';
import { apiBaseUrl } from '../../../utils/uploadFile';

// Ruta de avatar -> normaliza URL absoluta o prefija apiBaseUrl -> alimenta img.
const resolveAssetUrl = (value) => {
  if (!value) return null;
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
  if (value.startsWith('/')) return resolveRootAvatarPath(value, apiBaseUrl);
  return value;
};

// Nombre de perfil -> extrae hasta dos iniciales en mayúscula -> nutre avatar fallback.
const getInitials = (name = 'U') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';

// Lista de IDs y valor -> agrega o quita elemento sin mutar -> actualiza selección.
const toggleNumber = (items, id) =>
  items.includes(id) ? items.filter((item) => item !== id) : [...items, id];

// Buscador global privado -> combina filtros de carrera/materia y perfiles -> navega a /feed.
export const GlobalSearch = () => {
  const { auth, isAuthenticated, token, sessionVersion } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCareerIds, setSelectedCareerIds] = useState([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);
  const [allSubjectsSelected, setAllSubjectsSelected] = useState(true);
  const searchRef = useRef(null);
  const triggerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const safeAuth = auth ?? {};
  const isLoggedIn = Boolean(isAuthenticated && token && safeAuth?.id);
  const canSearchGlobally = safeAuth?.role === 'Administrador' || safeAuth?.role === 'Moderador';

  const { data: meData } = useQuery(GET_USER_PROFILE, {
    skip: !isLoggedIn,
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  });
  const { data: careersData } = useQuery(GET_CAREERS, {
    skip: !isLoggedIn,
    fetchPolicy: 'cache-first',
  });

  const hasSessionProfile = Boolean(
    isLoggedIn &&
    meData?.me?.id &&
    safeAuth?.id &&
    meData.me.id === safeAuth.id
  );
  const sessionProfile = hasSessionProfile ? meData.me : null;
  const myCareers = useMemo(
    () =>
      (sessionProfile?.userCareers ?? [])
        .map((link) => link?.career)
        .filter((career) => career?.id && career?.isActive !== false),
    [sessionProfile],
  );

  const careerOptions = canSearchGlobally ? careersData?.careers ?? [] : myCareers;
  const shouldShowCareerFilter = canSearchGlobally || myCareers.length > 1;
  const effectiveCareerIds = useMemo(
    () =>
      selectedCareerIds.length > 0
        ? selectedCareerIds
        : canSearchGlobally
          ? []
          : myCareers.map((career) => career.id),
    [canSearchGlobally, myCareers, selectedCareerIds],
  );
  const subjectQueryCareerId = effectiveCareerIds.length === 1 ? effectiveCareerIds[0] : null;

  const { data: subjectsData } = useQuery(GET_SUBJECTS, {
    variables: { careerId: subjectQueryCareerId },
    skip: !isLoggedIn,
    fetchPolicy: 'cache-first',
  });

  const trimmedTerm = searchTerm.trim();
  const {
    data: profilesData,
    loading: profilesLoading,
    error: profilesError,
  } = useQuery(SEARCH_PUBLIC_PROFILES, {
    variables: { searchTerm: trimmedTerm, first: 10 },
    skip: !isLoggedIn || !isOpen || trimmedTerm.length < 2,
    fetchPolicy: 'cache-and-network',
  });

  const subjects = useMemo(() => {
    const allSubjects = subjectsData?.subjects || [];
    if (effectiveCareerIds.length === 0) return allSubjects;
    return allSubjects.filter((subject) => effectiveCareerIds.includes(subject.career?.id));
  }, [effectiveCareerIds, subjectsData]);
  const profileResults = profilesData?.searchPublicProfiles;
  const matchingSubjects = useMemo(() => {
    if (trimmedTerm.length < 2) return [];
    const normalizedTerm = trimmedTerm.toLowerCase();
    return subjects
      .filter((subject) =>
        [subject.code, subject.name]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedTerm)),
      )
      .slice(0, 6);
  }, [subjects, trimmedTerm]);
  const activeSearch = isOpen || (location.pathname.startsWith('/feed') && Boolean(location.search));

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname, sessionVersion]);

  useEffect(() => {
    if (!careerOptions.length) return;
    const validCareerIds = new Set(careerOptions.map((career) => career.id));
    setSelectedCareerIds((current) => {
      const next = current.filter((id) => validCareerIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [careerOptions]);

  useEffect(() => {
    if (!subjects.length) {
      setSelectedSubjectIds((current) => (current.length === 0 ? current : []));
      setAllSubjectsSelected(true);
      return;
    }
    if (allSubjectsSelected) {
      const visibleSubjectIds = subjects.map((subject) => subject.id);
      setSelectedSubjectIds((current) => {
        if (
          current.length === visibleSubjectIds.length &&
          current.every((id) => visibleSubjectIds.includes(id))
        ) {
          return current;
        }
        return visibleSubjectIds;
      });
      return;
    }
    const validSubjectIds = new Set(subjects.map((subject) => subject.id));
    setSelectedSubjectIds((current) => {
      const next = current.filter((id) => validSubjectIds.has(id));
      return next.length === current.length ? current : next;
    });
  }, [allSubjectsSelected, subjects]);

  // Envío del buscador -> serializa término, carreras y materias -> redirige a /feed.
  const handleSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (trimmedTerm) params.append('q', trimmedTerm);
    if (effectiveCareerIds.length > 0) params.append('careers', effectiveCareerIds.join(','));
    if (!allSubjectsSelected && selectedSubjectIds.length > 0) {
      params.append('subjects', selectedSubjectIds.join(','));
    }

    setIsOpen(false);
    navigate(params.toString() ? `/feed?${params.toString()}` : '/feed');
  };

  // Selección de perfil -> cierra popover y navega -> abre /profile/:userId.
  const handleProfileNavigate = (userId) => {
    setIsOpen(false);
    navigate(`/profile/${userId}`);
  };

  // Checkbox de carrera -> alterna carrera activa y resetea materias -> recalcula filtro.
  const handleCareerToggle = (careerId) => {
    const currentEffective = selectedCareerIds.length > 0
      ? selectedCareerIds
      : canSearchGlobally
        ? []
        : careerOptions.map((career) => career.id);
    const next = currentEffective.includes(careerId)
      ? currentEffective.filter((id) => id !== careerId)
      : [...currentEffective, careerId];

    setSelectedCareerIds(next);
    setSelectedSubjectIds([]);
    setAllSubjectsSelected(true);
  };

  // Botón limpiar -> reinicia término, carreras y materias -> restaura estado inicial.
  const handleClear = () => {
    setSearchTerm('');
    setSelectedCareerIds([]);
    setSelectedSubjectIds([]);
    setAllSubjectsSelected(true);
  };

  // Opción Todas las materias -> alterna selección completa o vacía -> sincroniza filtros.
  const handleAllSubjectsToggle = () => {
    if (allSubjectsSelected) {
      setAllSubjectsSelected(false);
      setSelectedSubjectIds([]);
      return;
    }

    setAllSubjectsSelected(true);
    setSelectedSubjectIds(subjects.map((subject) => subject.id));
  };

  // Checkbox de materia -> alterna ID individual sin bloquear Todas -> actualiza filtro.
  const handleSubjectToggle = (subjectId) => {
    if (allSubjectsSelected) {
      setAllSubjectsSelected(false);
      setSelectedSubjectIds(subjects.map((subject) => subject.id).filter((id) => id !== subjectId));
      return;
    }

    setAllSubjectsSelected(false);
    setSelectedSubjectIds((current) => toggleNumber(current, subjectId));
  };

  if (!isLoggedIn) return null;

  return (
    <div className="relative h-9 w-9 shrink-0" ref={searchRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className={[
          'flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 ease-out',
          'hover:-translate-y-0.5 hover:border-white/15 hover:bg-white/10 hover:text-white',
          'hover:shadow-[0_4px_14px_rgba(59,130,246,0.35),0_1px_4px_rgba(0,0,0,0.25)]',
          activeSearch
            ? 'border-blue-300/30 bg-white/10 text-white ring-1 ring-blue-300/20 shadow-[0_4px_14px_rgba(59,130,246,0.34)]'
            : 'border-transparent bg-slate-800 text-slate-300',
        ].join(' ')}
        aria-label="Buscar"
        aria-expanded={isOpen}
      >
        <i className="fa-solid fa-magnifying-glass text-sm" />
      </button>

      {isOpen && (
        <div className="absolute -left-12 top-full z-[70] mt-2 max-h-[calc(100dvh-4rem)] w-[min(420px,calc(100vw-1rem))] overflow-y-auto rounded-2xl border border-white/10 bg-slate-950 p-3 text-slate-100 shadow-[0_24px_70px_rgba(15,23,42,0.45)] sm:left-0">
          <form onSubmit={handleSearch} className="space-y-3">
            <div className="flex h-10 items-center gap-2 rounded-full border border-blue-300/30 bg-white/10 px-3 ring-1 ring-blue-300/20 focus-within:ring-2 focus-within:ring-blue-300">
              <i className="fa-solid fa-magnifying-glass text-sm text-blue-200" />
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Buscar publicaciones o perfiles"
                placeholder="Buscar publicaciones o perfiles..."
                className="min-w-0 flex-1 bg-transparent text-sm font-medium text-white placeholder:text-slate-400 outline-none"
                autoFocus
              />
              {(searchTerm || selectedCareerIds.length > 0 || !allSubjectsSelected) && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="Limpiar búsqueda"
                >
                  <i className="fa-solid fa-xmark text-xs" />
                </button>
              )}
            </div>

            {shouldShowCareerFilter && careerOptions.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <details>
                  <summary className="cursor-pointer list-none text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Carreras ({effectiveCareerIds.length || (canSearchGlobally ? 'todas' : myCareers.length)})
                  </summary>
                  <div className="mt-2 grid max-h-32 gap-1.5 overflow-y-auto pr-1">
                    {careerOptions.map((career) => {
                      const isSelected = effectiveCareerIds.includes(career.id);
                      return (
                      <label
                        key={career.id}
                        className={[
                          'flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-semibold transition',
                          isSelected
                            ? 'bg-slate-200 text-slate-900 ring-1 ring-blue-300/40 hover:bg-slate-100'
                            : 'text-slate-200 hover:bg-white/10',
                        ].join(' ')}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleCareerToggle(career.id)}
                          className="h-3.5 w-3.5 rounded border-white/20 bg-slate-900 text-blue-500"
                        />
                        <span className="min-w-0 truncate">
                          {career.code ? `${career.code} - ${career.name}` : career.name}
                        </span>
                      </label>
                      );
                    })}
                  </div>
                </details>
              </div>
            )}

            {subjects.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <details>
                  <summary className="cursor-pointer list-none text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                    Materias ({allSubjectsSelected ? 'todas' : selectedSubjectIds.length})
                  </summary>
                  <div className="mt-2 grid max-h-36 gap-1.5 overflow-y-auto pr-1">
                    <label
                      className={[
                        'flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-black transition',
                        allSubjectsSelected
                          ? 'bg-slate-200 text-slate-900 ring-1 ring-blue-300/40 hover:bg-slate-100'
                          : 'text-blue-100 hover:bg-white/10',
                      ].join(' ')}
                    >
                      <input
                        type="checkbox"
                        checked={allSubjectsSelected}
                        onChange={handleAllSubjectsToggle}
                        className="h-3.5 w-3.5 rounded border-white/20 bg-slate-900 text-blue-500"
                      />
                      <span className="min-w-0 truncate">Todas</span>
                    </label>
                    <div className="h-px bg-white/10" />
                    {subjects.map((subject) => {
                      const isSelected = allSubjectsSelected || selectedSubjectIds.includes(subject.id);
                      return (
                      <label
                        key={subject.id}
                        className={[
                          'flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-xs font-semibold transition',
                          isSelected
                            ? 'bg-slate-200 text-slate-900 ring-1 ring-indigo-300/40 hover:bg-slate-100'
                            : 'text-slate-200 hover:bg-white/10',
                        ].join(' ')}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSubjectToggle(subject.id)}
                          className="h-3.5 w-3.5 rounded border-white/20 bg-slate-900 text-indigo-500"
                        />
                        <span className="min-w-0 truncate">
                          {[subject.code, subject.name].filter(Boolean).join(' - ')}
                        </span>
                      </label>
                      );
                    })}
                  </div>
                </details>
              </div>
            )}

            {trimmedTerm.length >= 2 && matchingSubjects.length > 0 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Materias
                </p>
                <div className="mt-2 grid gap-1.5">
                  {matchingSubjects.map((subject) => (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => {
                        setSelectedSubjectIds((current) =>
                          allSubjectsSelected
                            ? [subject.id]
                            : current.includes(subject.id) ? current : [...current, subject.id],
                        );
                        setAllSubjectsSelected(false);
                        if (subject.career?.id) {
                          setSelectedCareerIds((current) =>
                            current.includes(subject.career.id) ? current : [...current, subject.career.id],
                          );
                        }
                      }}
                      className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-xs transition hover:bg-white/10"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-bold text-white">{subject.name}</span>
                        <span className="block truncate text-slate-400">
                          {[subject.code, subject.career?.name].filter(Boolean).join(' - ')}
                        </span>
                      </span>
                      <i className="fa-solid fa-filter text-[10px] text-indigo-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {trimmedTerm.length >= 2 && (
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
                  Perfiles
                </p>
                <div className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
                  {profilesLoading ? (
                    <p role="status" className="px-3 py-2 text-xs text-slate-300">Buscando perfiles…</p>
                  ) : profilesError ? (
                    <p role="alert" className="px-3 py-2 text-xs text-red-200">No se pudieron buscar perfiles.</p>
                  ) : profileResults?.length === 0 ? (
                    <p role="status" className="rounded-xl bg-white/[0.04] px-3 py-2 text-xs text-slate-300">
                      Sin perfiles coincidentes.
                    </p>
                  ) : (
                    profileResults?.map((profile) => {
                      const avatarUrl = resolveAssetUrl(profile.avatarUrl);
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => handleProfileNavigate(profile.id)}
                          aria-label={profile.fullName}
                          aria-describedby={`search-profile-details-${profile.id}`}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-cyan-300"
                        >
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt=""
                              className="h-9 w-9 rounded-full object-cover ring-1 ring-white/15"
                            />
                          ) : (
                            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-black text-slate-200 ring-1 ring-white/10">
                              {getInitials(profile.fullName)}
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-white">{profile.fullName}</span>
                            <span id={`search-profile-details-${profile.id}`} className="block wrap-break-word text-xs text-slate-300">
                              {profile.canViewSensitiveProfile === false
                                ? `${profile.role} - Perfil privado`
                                : [profile.role, ...(profile.careers || []).slice(0, 1)].filter(Boolean).join(' - ')}
                            </span>
                          </span>
                          {profile.canViewSensitiveProfile === false && (
                            <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-amber-200 ring-1 ring-amber-300/20">
                              Privado
                            </span>
                          )}
                          <i aria-hidden="true" className="fa-solid fa-arrow-right text-xs text-slate-400" />
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-500"
            >
              <i className="fa-solid fa-newspaper text-xs" />
              Buscar publicaciones
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
