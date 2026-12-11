import React from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../branding/BrandLogo';
import { BrandLockup } from '../branding/BrandLockup';
import { RevealOnScroll } from '../common/RevealOnScroll';
import { usePointerSpotlight } from '../../hooks/usePointerSpotlight';
import { EMPLOYER_REQUEST_NAVIGATION } from '../jobs/employerNavigation';
import { ExternalInstitutionalLink } from '../institutional/ExternalInstitutionalLink';
import { INSTITUTIONAL_SERVICES } from '../institutional/institutionalLinks';

const PRODUCT_AREAS = [
  {
    icon: 'fa-solid fa-users',
    title: 'Comunidad académica',
    description: 'Compartí consultas, recursos y experiencias con estudiantes, docentes y egresados de tu carrera.',
  },
  {
    icon: 'fa-solid fa-graduation-cap',
    title: 'Seguimiento académico',
    description: 'Consultá tu avance por materia y las calificaciones registradas por docentes de tu carrera.',
  },
  {
    icon: 'fa-solid fa-briefcase',
    title: 'Bolsa laboral y CV',
    description: 'Buscá ofertas, postulate con tu CV y exportalo en formato A4.',
  },
  {
    icon: 'fa-solid fa-comments',
    title: 'Mensajería en tiempo real',
    description: 'Conversá en privado con otros miembros de la comunidad y recibí avisos de nuevos mensajes.',
  },
  {
    icon: 'fa-solid fa-shield-halved',
    title: 'Moderación',
    description: 'Reportá publicaciones o comentarios para que el equipo de moderación los revise.',
  },
];

const ROLE_PATHS = [
  { label: 'Estudiantes', detail: 'Aprender, participar y construir una identidad profesional.' },
  { label: 'Docentes', detail: 'Validar el progreso académico y compartir recursos en sus carreras.' },
  { label: 'Egresados', detail: 'Mantener vínculos y acercar experiencia a la comunidad.' },
  { label: 'Empleadores', detail: 'Publicar ofertas y gestionar las postulaciones que reciban.' },
];

const focusClasses = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50 dark:focus-visible:ring-cyan-300 dark:focus-visible:ring-offset-slate-900';

// Portada pública -> coordina spotlight, áreas, roles y servicios externos -> guía al acceso.
export const Landing = () => {
  const { containerRef, spotlightHandlers } = usePointerSpotlight();

  return (
    <div
      ref={containerRef}
      {...spotlightHandlers}
      className="relative isolate min-h-screen overflow-hidden bg-slate-50 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
    >
      <div
        aria-hidden="true"
        className="landing-spotlight pointer-events-none absolute inset-0 z-0 opacity-80 motion-reduce:hidden dark:opacity-0"
        style={{
          background: 'radial-gradient(860px circle at var(--spotlight-x) var(--spotlight-y), rgba(56,189,248,0.24), rgba(254,215,170,0.12) 46%, transparent 76%)',
        }}
      />
      <div
        aria-hidden="true"
        className="landing-spotlight pointer-events-none absolute inset-0 z-0 opacity-0 motion-reduce:hidden dark:opacity-90"
        style={{
          background: 'radial-gradient(920px circle at var(--spotlight-x) var(--spotlight-y), rgba(59,130,246,0.25), rgba(139,92,246,0.14) 44%, transparent 76%)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[42rem] bg-[radial-gradient(circle_at_75%_20%,rgba(56,189,248,0.15),transparent_34%),radial-gradient(circle_at_15%_35%,rgba(129,140,248,0.12),transparent_30%)] dark:bg-[radial-gradient(circle_at_75%_20%,rgba(37,99,235,0.16),transparent_34%),radial-gradient(circle_at_15%_35%,rgba(91,33,182,0.13),transparent_30%)]" />

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-3.5rem)] max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:px-10 lg:py-20">
        <div className="min-w-0 max-w-3xl">
          <BrandLockup
            variant="full"
            label="OneITB, red académica del Instituto Tecnológico Beltrán"
            fetchpriority="high"
          />
          <p className="mt-10 inline-flex items-center gap-2 rounded-full border border-cyan-700/15 bg-cyan-50/70 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cyan-800 shadow-sm backdrop-blur-md dark:border-cyan-300/15 dark:bg-cyan-300/5 dark:text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.7)]" />
            Proyecto académico institucional
          </p>
          <h1 className="mt-6 break-words text-4xl font-extrabold leading-[1.04] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-slate-100">
            Tu recorrido académico,
            <span className="block text-cyan-800 dark:text-cyan-200"> conectado con tu futuro.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 dark:text-slate-300">
            OneITB es un proyecto académico complementario al portal oficial. Compartí recursos, consultá tu avance con validación docente y encontrá oportunidades laborales en la comunidad del Instituto Beltrán.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/login"
              className={`group inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-slate-100 shadow-lg shadow-slate-900/15 transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-cyan-900/20 dark:bg-cyan-400 dark:text-slate-950 dark:hover:bg-cyan-300 ${focusClasses}`}
            >
              Iniciar sesión
              <i className="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className={`inline-flex items-center justify-center rounded-xl border border-slate-500 bg-slate-100 px-5 py-3 text-sm font-bold text-slate-800 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-slate-200 dark:border-slate-400 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 ${focusClasses}`}
            >
              Crear cuenta institucional
            </Link>
            <Link
              to={EMPLOYER_REQUEST_NAVIGATION.path}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border border-blue-700 bg-blue-50 px-5 py-3 text-sm font-bold text-blue-800 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-blue-100 dark:border-blue-300 dark:bg-slate-800 dark:text-blue-200 dark:hover:bg-slate-700 ${focusClasses}`}
            >
              <i className="fa-solid fa-building" aria-hidden="true" />
              {EMPLOYER_REQUEST_NAVIGATION.fullLabel}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div aria-hidden="true" className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-cyan-400/18 via-blue-500/12 to-indigo-500/18 blur-3xl dark:from-cyan-400/12 dark:via-blue-600/15 dark:to-violet-600/15" />
          <div className="relative overflow-hidden rounded-[2rem] border border-slate-300/70 bg-slate-100/65 p-4 shadow-[0_30px_80px_rgba(15,23,42,0.16)] backdrop-blur-2xl sm:p-5 dark:border-white/10 dark:bg-slate-800/45 dark:shadow-[0_34px_90px_rgba(2,6,23,0.45)]">
            <div className="rounded-[1.55rem] border border-slate-300/60 bg-slate-50/80 p-5 dark:border-white/10 dark:bg-slate-900/70">
              <div className="flex items-center gap-3">
                <BrandLogo variant="symbol" decorative className="h-11 w-11 object-contain" loading="lazy" />
                <div>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Comunidad OneITB</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">Ejemplos de actividad en el muro</p>
                </div>
              </div>
              <div className="mt-6 space-y-3">
                {['Recursos de Base de Datos', 'Consulta sobre Programación III', 'Nueva oportunidad para estudiantes'].map((item, index) => (
                  <div key={item} className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-100/75 p-3.5 dark:border-white/5 dark:bg-slate-800/65">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${index === 0 ? 'bg-cyan-100 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300' : index === 1 ? 'bg-blue-100 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300'}`}>
                      <i className={index === 0 ? 'fa-solid fa-file-lines' : index === 1 ? 'fa-solid fa-comments' : 'fa-solid fa-briefcase'} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{item}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <RevealOnScroll as="section" className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10" aria-labelledby="platform-title">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="platform-title" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">Qué podés hacer en OneITB</h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCT_AREAS.map((area, index) => (
            <RevealOnScroll key={area.title} as="article" delay={index * 90} className="group rounded-2xl border border-slate-300/65 bg-slate-100/70 p-6 shadow-sm backdrop-blur-xl transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-cyan-500/35 hover:shadow-xl hover:shadow-cyan-900/5 dark:border-white/10 dark:bg-slate-800/45 dark:hover:border-cyan-300/20 dark:hover:shadow-cyan-950/20">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-600/10 bg-cyan-100 text-cyan-700 shadow-sm transition-transform duration-300 group-hover:scale-105 dark:border-cyan-300/10 dark:bg-cyan-300/10 dark:text-cyan-300"><i className={area.icon} aria-hidden="true" /></span>
              <h3 className="mt-5 text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">{area.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{area.description}</p>
            </RevealOnScroll>
          ))}
        </div>
      </RevealOnScroll>

      <RevealOnScroll as="section" className="relative z-10 border-y border-slate-300/60 bg-stone-100/65 py-20 dark:border-white/10 dark:bg-slate-950/35" aria-labelledby="institution-title">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-300">Contexto institucional</p>
              <h2 id="institution-title" className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">Tecnología educativa con identidad Beltrán</h2>
            </div>
            <div className="space-y-3 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
              <p>OneITB se desarrolla para la comunidad del <strong className="font-bold text-slate-800 dark:text-slate-100">Instituto Superior de Formación Técnica N.º 197</strong>, dentro de una institución orientada a la educación tecnológica, el trabajo y la vinculación con la comunidad.</p>
              <p>Para gestiones oficiales de las sedes Avellaneda y Ezeiza, usá los canales del Instituto.</p>
            </div>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {INSTITUTIONAL_SERVICES.map((service) => (
              <ExternalInstitutionalLink key={service.id} service={service} />
            ))}
          </div>

          <p className="mt-5 text-xs leading-5 text-slate-600 dark:text-slate-300">
            Los enlaces anteriores abandonan OneITB y conducen a servicios externos. Fuente institucional consultada el 5 de agosto de 2026.
          </p>
        </div>
      </RevealOnScroll>

      <RevealOnScroll as="section" className="relative z-10 py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-300">Construida para toda la comunidad</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">Un punto de encuentro que evoluciona con vos</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">OneITB acompaña distintas etapas y responsabilidades con herramientas específicas, una identidad consistente y datos vinculados a tu experiencia académica.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLE_PATHS.map(({ label, detail }) => (
              <div key={label} className="rounded-2xl border border-slate-300/65 bg-slate-50/70 p-4 shadow-sm backdrop-blur-lg dark:border-white/10 dark:bg-slate-800/45">
                <h3 className="font-extrabold text-slate-900 dark:text-slate-100">{label}</h3>
                <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </RevealOnScroll>

      <RevealOnScroll as="section" className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
        <div className="grid overflow-hidden rounded-[2rem] border border-slate-300/70 bg-slate-100/75 shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur-2xl lg:grid-cols-[0.9fr_1.1fr] dark:border-white/10 dark:bg-slate-800/45 dark:shadow-[0_24px_70px_rgba(2,6,23,0.35)]">
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-indigo-700 dark:text-indigo-300">Identidad OneITB</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">Tecnología, institución y comunidad en una misma experiencia.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-300">Elegí la visibilidad de tu perfil y decidí si querés mostrar tu teléfono.</p>
          </div>
          <div className="relative flex min-h-72 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_70%_25%,rgba(34,211,238,0.28),transparent_30%),linear-gradient(135deg,#e2e8f0,#dbeafe_48%,#e0e7ff)] p-10 dark:bg-[radial-gradient(circle_at_70%_25%,rgba(34,211,238,0.17),transparent_30%),linear-gradient(135deg,#0f172a,#172554_48%,#1e1b4b)]">
            <div aria-hidden="true" className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(71,85,105,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(71,85,105,0.12)_1px,transparent_1px)] [background-size:32px_32px] dark:opacity-25" />
            <BrandLockup variant="full" label="Identidad visual de OneITB" className="relative z-10" loading="lazy" />
          </div>
        </div>
      </RevealOnScroll>

      <RevealOnScroll as="section" className="relative z-10 px-5 pb-20 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-5xl rounded-[2rem] border border-cyan-700/15 bg-gradient-to-br from-cyan-100/70 via-slate-100/80 to-indigo-100/70 p-8 text-center shadow-xl shadow-cyan-950/5 sm:p-12 dark:border-cyan-300/10 dark:from-cyan-950/35 dark:via-slate-800/70 dark:to-indigo-950/35 dark:shadow-cyan-950/20">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">Tu comunidad ya tiene un lugar.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">Ingresá con tu identidad institucional y empezá a construir una experiencia académica más conectada.</p>
          <Link to="/register" className={`mt-7 inline-flex items-center justify-center rounded-xl bg-blue-800 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/15 transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 dark:bg-blue-300 dark:text-slate-950 dark:hover:bg-blue-200 ${focusClasses}`}>Sumarme a OneITB</Link>
        </div>
      </RevealOnScroll>

      <footer className="relative z-10 border-t border-slate-300/60 bg-slate-100/70 px-5 py-9 backdrop-blur-lg dark:border-white/10 dark:bg-slate-950/45">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <BrandLockup label="OneITB" loading="lazy" />
          <p className="text-center text-xs leading-5 text-slate-600 sm:text-right dark:text-slate-300">Proyecto académico para la comunidad del Instituto Tecnológico Beltrán · 2026</p>
        </div>
      </footer>
    </div>
  );
};
