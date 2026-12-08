# Índice Maestro — Programa Modular de Claridad de Código y Higiene (Specs 230–243)

- **Fecha de diseño:** 2026-12-08
- **Rama base preservada (Code Freeze):** `release/2026-11-19-etapa-final-code-freeze` · `HEAD 847f36c`
- **Rama dedicada de ejecución del programa:** `feature/2026-12-08-code-clarity-final-polish` *(se crea desde `847f36c` al iniciar Spec 230; se integra a la rama de defensa únicamente tras completar Spec 243 con recertificación same-SHA y autorización explícita del titular)*
- **Puntero activo preservado:** `.specify/feature.json` sigue en `specs/220-core-closure-and-application-hardening` (Single-Spec Execution Invariant).
- **Cobertura exacta:** **312 archivos productivos** (**162** C# backend + **150** JS/JSX/TS/TSX frontend, excluyendo `Migrations/`, `Tests/`, `*.test.*` y `src/test/setup.js`; **0** archivos omitidos, **0** solapamientos).
- **Dosificación inteligente de Codex (Constitución `v2.1.0` §X):**
  - **Ejecución por micro-lotes (1–3 archivos):** `Pool A · Canal 2/3 · gpt-6.2-sol (high, workspace-write)`.
  - **Auditoría `R2` rutinaria (módulos de bajo riesgo `B1`, `F2`, `F3`, `F6`):** `Pool A · Canal 2 · gpt-6.2-sol (high, read-only)`.
  - **Auditoría `R2` crítica (gobernanza `230`, seguridad/auth/GraphQL/realtime/admin `B2`–`B6`, `F1`, `F4`, `F5` y cierre `243`):** `Pool A · Canal 1 · gpt-6.2-astra (high, read-only)`.
- **Regla de oro de cierre por spec:** **0 cambios de lógica funcional** → build + tests focalizados + `oxlint@1.94.0` (FE) + `git diff --check` → auditoría `R2` Codex → **minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md`** → `speckit-stabilize` → **`/compact` preventivo**.

## Diagrama de Ejecución Secuencial

```mermaid
flowchart TD
    M0["Spec 230 · Gobernanza v2.2.0, Higiene M0 y Pilotos"] --> B1["Specs 231–236 · Backend B1..B6 (162 arch. C#)"]
    B1 --> F1["Specs 237–242 · Frontend F1..F6 (150 arch. JS/TS)"]
    F1 --> MN["Spec 243 · Recertificación Integral 837/837 + 11/11 SQL"]
    subgraph Ciclo["Ciclo obligatorio por cada Spec (230..243)"]
        direction LR
        C1["Activar 1 spec en feature.json"] --> C2["Micro-lotes 1–3 arch. (6.2 Sol)"]
        C2 --> C3["Build + Tests + oxlint + diff-check"]
        C3 --> C4["Auditoría R2 (6.2 Sol o 6.2 Astra)"]
        C4 --> C5["Minuta en DEVELOPMENT_LOG.md"]
        C5 --> C6["speckit-stabilize + /compact"]
    end
```

## Catálogo Completo de Specs (230 a 243)

*(Nota: `Spec 229` se conserva reservada por decisión histórica en `ROADMAP.md` para el refactor opcional diferido de correo en `Mutation.cs`.)*

| Spec | Código | Capa / Alcance | Archivos | Modo | Auditor `R2` | Enlace |
|---:|:---:|---|---:|:---:|:---:|---|
| **230** | `M0+G` | Gobernanza `v2.2.0` (Principio XI), higiene M0 y 2 pilotos (`safeInternalPath.js`, `MessageAttachmentsController.cs`) | 2 pilotos + gobernanza | `L` | `6.2 Astra` | [spec.md](./spec.md) · [plan.md](./plan.md) · [tasks.md](./tasks.md) |
| **231** | `B1` | Backend: `Entities/*`, `Data/*` (excl. `Migrations/`) | 53 | `L` | `6.2 Sol` | [spec.md](../231-code-clarity-be-entities-and-data/spec.md) · [plan.md](../231-code-clarity-be-entities-and-data/plan.md) · [tasks.md](../231-code-clarity-be-entities-and-data/tasks.md) |
| **232** | `B2` | Backend: `Services/{DTOs,Interfaces,Repositories,Pagination,Accounts,Auth,Email,EmployerOnboarding,Users}` | 26 | `L` | `6.2 Astra` | [spec.md](../232-code-clarity-be-core-auth-users-services/spec.md) · [plan.md](../232-code-clarity-be-core-auth-users-services/plan.md) · [tasks.md](../232-code-clarity-be-core-auth-users-services/tasks.md) |
| **233** | `B3` | Backend: `Services/{Academic,Siu,Jobs,Social,Messaging,Moderation,Notifications,LinkPreviews,Uploads}` | 38 | `T` | `6.2 Astra` | [spec.md](../233-code-clarity-be-domain-services/spec.md) · [plan.md](../233-code-clarity-be-domain-services/plan.md) · [tasks.md](../233-code-clarity-be-domain-services/tasks.md) |
| **234** | `B4` | Backend: `OneITB/{Infrastructure,Services}` | 32 | `L` | `6.2 Astra` | [spec.md](../234-code-clarity-be-host-infra-and-services/spec.md) · [plan.md](../234-code-clarity-be-host-infra-and-services/plan.md) · [tasks.md](../234-code-clarity-be-host-infra-and-services/tasks.md) |
| **235** | `B5` | Backend: `OneITB/GraphQL/*` | 8 | `L` | `6.2 Astra` | [spec.md](../235-code-clarity-be-graphql-layer/spec.md) · [plan.md](../235-code-clarity-be-graphql-layer/plan.md) · [tasks.md](../235-code-clarity-be-graphql-layer/tasks.md) |
| **236** | `B6` | Backend: `OneITB/{Authentication,Controllers}`, `Program.cs`, `Startup.cs` | 5 | `L` | `6.2 Astra` | [spec.md](../236-code-clarity-be-host-entrypoints/spec.md) · [plan.md](../236-code-clarity-be-host-entrypoints/plan.md) · [tasks.md](../236-code-clarity-be-host-entrypoints/tasks.md) |
| **237** | `F1` | Frontend: entrypoints + `auth/`, `context/`, `hooks/`, `router/`, `types/`, `utils/` | 21 | `L` | `6.2 Astra` | [spec.md](../237-code-clarity-fe-core-runtime-hooks-utils/spec.md) · [plan.md](../237-code-clarity-fe-core-runtime-hooks-utils/plan.md) · [tasks.md](../237-code-clarity-fe-core-runtime-hooks-utils/tasks.md) |
| **238** | `F2` | Frontend: `data/` (`graphql/`, `mutations/`, `queries/`) | 29 | `L` | `6.2 Sol` | [spec.md](../238-code-clarity-fe-graphql-data-layer/spec.md) · [plan.md](../238-code-clarity-fe-graphql-data-layer/plan.md) · [tasks.md](../238-code-clarity-fe-graphql-data-layer/tasks.md) |
| **239** | `F3` | Frontend: `Components/{auth,branding,common,institutional,layout,ui,user}` | 32 | `T` | `6.2 Sol` | [spec.md](../239-code-clarity-fe-shell-auth-layout-ui/spec.md) · [plan.md](../239-code-clarity-fe-shell-auth-layout-ui/plan.md) · [tasks.md](../239-code-clarity-fe-shell-auth-layout-ui/tasks.md) |
| **240** | `F4` | Frontend: `Components/{academic,admin,certificates,jobs,moderation,onboarding}` | 25 | `T` | `6.2 Astra` | [spec.md](../240-code-clarity-fe-academic-admin-jobs/spec.md) · [plan.md](../240-code-clarity-fe-academic-admin-jobs/plan.md) · [tasks.md](../240-code-clarity-fe-academic-admin-jobs/tasks.md) |
| **241** | `F5` | Frontend: `Components/{publication,social,chat,notifications}` | 30 | `L` | `6.2 Astra` | [spec.md](../241-code-clarity-fe-social-chat-notifications/spec.md) · [plan.md](../241-code-clarity-fe-social-chat-notifications/plan.md) · [tasks.md](../241-code-clarity-fe-social-chat-notifications/tasks.md) |
| **242** | `F6` | Frontend: `Components/{editor,profile,resume}` | 13 | `T` | `6.2 Sol` | [spec.md](../242-code-clarity-fe-editor-profile-resume/spec.md) · [plan.md](../242-code-clarity-fe-editor-profile-resume/plan.md) · [tasks.md](../242-code-clarity-fe-editor-profile-resume/tasks.md) |
| **243** | `MN` | Cierre integral: citas simulacro/docs, `speckit-stabilize` 9/9 (`WorkingTreeClean: true`) + `11/11` SQL y ratificación final | Integral | Gate | `6.2 Astra` | [spec.md](../243-code-clarity-final-stabilization-and-audit/spec.md) · [plan.md](../243-code-clarity-final-stabilization-and-audit/plan.md) · [tasks.md](../243-code-clarity-final-stabilization-and-audit/tasks.md) |

## Estándar Canónico de Comentario de 1 Línea y Modos `L` / `T`

- **Formato obligatorio (`<= 110` caracteres, español con identificadores técnicos en inglés):**
  `// <origen o entrada> -> <verbo en presente + decisión> -> <resultado, consumidor o efecto>`
- **Exclusiones (evitar inflación):** DTOs y entidades POCO declarativas, getters/setters triviales, `Migrations/`, código generado, `Tests/`, `*.test.*` y callbacks anónimos evidentes.
- **Modo `L`:** únicamente comentarios de 1 línea; **0** reordenamientos.
- **Modo `T`:** comentarios de 1 línea + reordenamiento *top-down* seguro (entrada pública arriba → helpers independientes abajo; en JS/TS solo declaraciones `function` independientes sin TDZ; nunca mover `const`/`let`, React Hooks, middleware, registros DI ni configuración EF).
