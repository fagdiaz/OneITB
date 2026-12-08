<!-- SPECKIT START -->
# OneITB23 Agent Instructions

**Operational cut-off:** 2026-12-08
**Project state:** academic Release Candidate on `release/2026-11-19-etapa-final-code-freeze`;
functional scope 117/117, `CF-01` to `CF-06` and `DF-01` to `DF-07` certified, tag `v1.0.0-rc`
published in `origin`, certified baseline `837/837` core + `11/11` SQL concurrency recertified
same-SHA on `c629460` (`Specs 230–243` merged fast-forward into `release/...` at `7e7a1f9`),
technical memory `v3.2` (`84` págs.) + Paquete Maestro `v3.2` (`16` págs.) + Diapositivas (`14` págs.)
visually audited 100 % (`MOD-06`, `114/114` PASS, `0` blocking, print-ready `LG-01`), guided/offline
Windows installer added (`7ca8fb6`/`e3d1421`), with defense rehearsals (`DF-08`), physical logistics
(`LG-01..05`), and external-provider production gates (`PR-01..04`, `PR-06..07`) still open.

The defense originally planned for 2026-08-07 at 09:00 did not occur because the final
documentation, code refinement/closure, and coordinated manual audit were not completed
in time. Preserve 2026-08-07 as historical antecedent and do not describe a commit or
version as already presented. The official exam table accepted in SIU Guaraní is
**Friday, 2026-12-11, 18:00–22:00** (*Tercer Turno Diciembre 2026 · Prácticas
Profesionalizantes III Regular TN · ISFT N.º 197 Sede Avellaneda*).

## 1. Mandatory Context And Precedence

Before planning or editing:

1. Read `.specify/feature.json` to discover the active feature directory. Never
   hardcode an active spec in this file.
2. Read the active feature's `spec.md`, `plan.md`, `tasks.md`, contracts, and evidence
   when they exist.
3. Read `.specify/memory/constitution.md`.
4. Read `docs/project_docs/ROADMAP.md`, the single source for progress, priorities,
   closure gates, and estimates.
5. Read the canonical document for the affected concern:
   - product contracts: `docs/project_docs/scope-and-requirements.md`;
   - architecture and decisions: `docs/project_docs/architecture-and-design.md`;
   - execution and recovery: `docs/audit/RUNBOOK_DEV.md`;
   - current risks and release recommendation: `docs/audit/FINAL_AUDIT_REPORT.md`;
   - document governance: `docs/audit/DOCUMENTATION_STATUS.md`.

When sources conflict, use this order:

1. executable code, EF model/migrations, and runtime schema;
2. evidence produced on the relevant commit;
3. project constitution;
4. roadmap and canonical contracts;
5. audit and operational documentation;
6. development history, academic summaries, specs, and external-AI packages.

Checked tasks or historical log entries do not prove runtime behavior. Never promote
`[I]` to `[V]` without proportional execution evidence.

## 2. Current Technical Baseline

- Backend: .NET 8, Entity Framework Core 8.0.6, HotChocolate 14.2.0, SQL Server 2022.
- Frontend: React 18, Apollo Client 3.7, Vite 8, Tailwind CSS 4.
- Business contracts use `/graphql` over HTTP or WebSocket.
- Binary transfer uses authenticated `POST /api/upload`; `/uploads/{file}` remains a
  documented authorization gap until delivery is made object-aware.
- Local database runtime is Docker SQL with SQL authentication and secrets outside Git.
- Microsoft Entra uses redirect + PKCE and `/auth/microsoft/callback`; real Microsoft
  365 tenant acceptance remains an external gate.
- Code and GraphQL identifiers are English. User-facing UI is Spanish.
- Roles persisted by the application are Spanish: `Administrador`, `Moderador`,
  `Profesor`, `Estudiante`, `Egresado`, and `Empleador`.

Use `docs/project_docs/ROADMAP.md` for the latest recorded suite counts. For
certification, apply Constitution §IX and record the results for the candidate SHA
in its manifest. Report SQL Server concurrency separately from ordinary regression.

## Single-Spec Execution Invariant & Deep Analysis Rule

1. **Máximo Una Spec a la Vez en Implementación**: Está terminantemente prohibido implementar código o alterar archivos de producción de más de una spec de manera concurrente. Aunque múltiples specs futuras pueden ser diseñadas y planificadas en paralelo (`spec.md`, `plan.md`, `tasks.md`), la ejecución de código es estrictamente secuencial y atómica: cada spec debe completar su ciclo completo (Diseño -> Código -> Tests -> speckit-stabilize -> Release) antes de activar la siguiente en `.specify/feature.json`. La rama Git debe coincidir con la especificación activa para evitar derivas.
2. **Análisis Profundo Pre-Implementación**: Antes de escribir una sola línea de código, el agente debe analizar a fondo la arquitectura, variables compartidas, contratos de EF Core, resolvers GraphQL, estado de Apollo Client y contratos de prueba. Quedan prohibidos los refactors a medias o parches superficiales: toda extracción debe ser limpia, modular, tipada y con retrocompatibilidad garantizada.

## Model Workload, 3-Pool Routing, Cross-Family Fallback & Preventive Context Protocol

1. **Three Independent Quota Pools (Constitución v2.2.0 §X):**
   - **Pool B — Antigravity Gemini 4 (`Hydrogen`, `Neon`, `Carbon`)**:
     - **`Gemini 4 Neon (High)`** (default; `Medium` only for bounded low-complexity steps): **Master Orchestrator & Disk Integrator** in Local AGY for architecture synthesis, disk integration, dual-stack validation (`speckit-stabilize`), canonical tracking, and serialized `prompt.txt` dispatching.
     - **`Gemini 4 Hydrogen` (`Medium` / `High`)**: High-speed, quota-efficient tier for mechanical read-only scans, log parsing, and high-volume file surveys.
     - **`Gemini 4 Carbon` (`High` default; `xHigh` strictly restricted)**: Frontier deep-reasoning engine inside Antigravity for heavy architectural arbitration, complex debugging, or isolated-context adversarial review when Pool A and Pool C are unavailable.
   - **Pool A — Dedicated External Channels (Codex CLI / ChatGPT Plus)**:
     - **Canal 1: `[OneITB] Auditoría & Arquitectura` (`6.2 Astra`)**: `Alto` (architecture, contracts, ratifications); `Muy Alto` (strictly reserved for deep security/token/RBAC/GraphQL threat modeling); `Ultra` (terminal crisis only after documented `Muy Alto`).
     - **Canal 2: `[OneITB] Hardening & Testing` (`6.2 Sol`)**: `Alto` (concurrency, WebSockets, Apollo cache, scoped `R2` diff checks); `Medio` (unit tests, mocks, bounded script/docs checks).
     - **Canal 3: `[OneITB] Implementador Core` (`6.2 Sol`, `Alto` / `Muy Alto` solo si se justifica)**: bounded proposals under Single-Spec; Local AGY integrates and validates.
   - **Pool C — Antigravity Anthropic (`Claude Sonnet`, `Claude Opus` — Independent Quota Pool)**:
     - Separate quota bucket from both Gemini (Pool B) and Codex (Pool A), enabling **true cross-family independence** (Claude auditing Gemini's disk integration).
     - **`Claude Sonnet` (`Medium` / `High`)**: Scoped cross-family diff re-verifications (`R2`), code/React/C# review, test authoring, and APA 7 docs QA.
     - **`Claude Opus` (`High` default; max/extended thinking strictly restricted)**: Frontier cross-family adversarial auditor & principal architect fallback when `6.2 Astra` (Pool A) is out of quota.
2. **Strict Separation of Duties & Non-Blocking Codex Fallback**:
   - The Integrator MUST NOT absorb specialized or context-heavy workloads: delegate multi-file/PNG/PDF inspections to isolated **`research`** subagents, live UI/mockups to **`browser`** (`Model: "flash"`), and infographics to **`image-generator`** / **`agent-ui-ux`**.
   - **When Codex (Pool A) quota is exhausted**, DO NOT stall work: route independent `read-only` audits and `R2` re-checks first to **Pool C (`Claude Opus` `Alto` / `Claude Sonnet` `Alto`)** for cross-family independence on a separate quota; if Pool C is unavailable, use **Pool B (`Gemini 4 Carbon` / `Neon` `Alto`)** strictly in a **fresh isolated session/subagent** (never self-ratifying in the same Integrator turn). Tag fallback receipts with exact pool, model, and reasoning level.
3. **Unified Effort Discipline, Scope Dosing & Prohibitions**:
   - Reasoning `Bajo` / `Low` is **STRICTLY PROHIBITED** everywhere.
   - Reasoning `Muy Alto` / `xHigh` / `Max-Extended` is **STRICTLY RESTRICTED** to exclusive high-complexity security/architecture needs — never use it for routine docs, broad sweeps, or `R2` diff re-checks.
   - Scope external/cross-pool audits to 1–2 modules or exact diff checklists.
   - Sub-optimal/legacy models (`6 Luna`, `6.1 Terra`, series `5.6`, retired `Gemini 3.8 Flash`) remain **STRICTLY PROHIBITED**.
4. **Preventive Context Management & Serialized `prompt.txt`**:
   - Proactively preserve context headroom via isolated subagents and recommend `/compact` or clean handoff via `prompt.txt` BEFORE context pressure or at major module boundaries (qualitatively, without asserting unexposed percentages).
   - Cada agente devuelve el contenido de continuidad; únicamente **Local AGY (Orquestador)** lo persiste en `prompt.txt` de forma serializada. Los agentes `read-only` no escriben en el repositorio.
5. **Mandatory Console Notification Block**: At the end of EVERY response, explicitly inform the user:
   - Canal / Pool / Agente de destino (`Local AGY [Pool B]`, Subagente especializado, `Pool A · Canal 1/2/3 Codex`, o `Pool C · Anthropic Read-Only`).
   - Modelo a seleccionar (`Gemini 4 Hydrogen/Neon/Carbon`, `Claude Sonnet/Opus`, `6.2 Astra`, o `6.2 Sol`).
   - Nivel de razonamiento requerido (`Medio`, `Alto`, o `Muy Alto`/`xHigh` solo bajo justificación exclusiva; `Ultra` solo crisis Canal 1).
   - Estado preventivo de contexto (`Saludable` / `Recomendar /compact` / `Relevo preventivo`).

## 3. Active Priorities And Code Freeze

The project is under functional Code Freeze. Do not add scope unless the user explicitly
authorizes it. Prefer the smallest change that removes a reproducible defect and add a
regression check proportional to its risk.

Work in this order:

1. **Documentary and editorial consistency (`v3.2` & SpecKit):** keep canonical docs,
   export manifests, and SpecKit scripts/skills aligned with the repository state (historical
   `2026-08-07` preserved only as antecedent; `CF-01`–`CF-06`, `DF-01`–`DF-07`, `Specs 230–243`,
   and `MOD-06 v3.2` `114/114` visual audit already certified).
2. **Readiness for the official defense (Friday, 2026-12-11, 18:00–22:00):** timed
   20–30 minute rehearsals (`DF-08`), notebook/HDMI verification, verified pendrive/offline
   installer snapshot, and one color printed bound copy (`LG-01`–`LG-05`).
3. **External production acceptance:** SMTP (`PR-01`), managed Redis (`PR-02`), Cloudinary
   (`PR-03`), full Microsoft Entra tenant closure (`PR-04`), centralized observability
   (`PR-06`), and malware/CDR scanning (`PR-07`). (`PR-05` BCrypt screening benchmark is
   already `[x] [V]`.) These external gates do not block the controlled academic defense
   but do block a claim of full public-production readiness.

The following gap identifiers must remain explicit; do not infer final public-production
acceptance from academic closure alone:

- `GAP-AUTH-01`: remediated by Spec 201 with Student-only institutional public
  registration, anti-enumeration, and rate limiting; verified on certified same-SHA cuts
  (`CF-03`–`CF-06`, `305fe2b`/`55156ca`).
- `GAP-AUTH-02`: remediated by Spec 201 with tested `UserCareer`-based Professor scope as
  the freeze-safe equivalent policy and verified on certified same-SHA cuts; finer
  Professor-to-Subject modeling remains post-freeze future scope.
- `GAP-PRIV-01`: remediated by Spec 201 and reinforced by GraphQL privacy hardening
  (`d715598`, `8952144`); unilateral Follow no longer grants private profile access.
  Verified on certified same-SHA cuts (`305fe2b`/`55156ca`).
- `GAP-FILE-01`: open; static upload delivery (`/uploads/{file}`) lacks per-object
  authorization (private message attachments use authenticated `/api/message-attachments/{attachmentId}`).
- `GAP-INFRA-01`: tracked production template remediated; real destination TLS/certificate
  acceptance remains open.
- `GAP-OPS-01`: open; no accepted centralized production observability platform.

## 4. Engineering Constraints

- Preserve the decoupled React/Apollo and .NET/HotChocolate architecture.
- Keep non-trivial business rules in services, not GraphQL resolver bodies.
- Require backend authorization for every protected action; frontend visibility is not
  a security boundary.
- Use explicit foreign keys and `DeleteBehavior.Restrict`; preserve social soft delete
  and the prohibition on EF shadow properties.
- Use asynchronous EF Core APIs with `CancellationToken` in request paths and
  `AsNoTracking()` for read-only queries where identity tracking is unnecessary.
- Bound external input, set regex timeouts, and validate upload authentication, total
  size, extension, magic bytes, generated names, and persisted URL prefixes.
- Keep JWTs, passwords, provider credentials, connection strings, and local helper
  secrets out of tracked files, logs, screenshots, and documentation.
- Preserve Apollo session boundaries: logout/account replacement must stop transports,
  clear subscriptions, purge cache, and hydrate only the new identity.
- Do not silence browser, compiler, GraphQL, or infrastructure errors to obtain a clean
  result. Fix owned failures; classify third-party noise honestly.
- Apply Constitution `v2.2.0` Principle XI (**Flow Clarity & Safe Ordering**): document
  non-trivial production functions with a single-line Spanish flow comment (`<= 110` chars,
  `// <origen> -> <acción> -> <destino>`, preserving English identifiers), exclude
  declarative DTOs/POCOs, trivial DI constructors, `Migrations/`, and tests, and restrict
  top-down helper reordering to audited Mode `T` scopes without TDZ, Hooks, middleware,
  DI, EF, or `CallerLineNumber` risks.

## 5. Required Validation

Select checks by blast radius and record exactly what ran.

### Backend

```powershell
dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore --filter "Category!=GOB12SqlConcurrency&Category!=GOB15BcryptBenchmark&Category!=VendorAdvisoryGHSA"
dotnet ef migrations has-pending-model-changes --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj"
```

### Frontend

From `FrontEnd/OneItb-FE`:

```powershell
npm.cmd run test -- --run
npm.cmd run build
npm.cmd audit --omit=dev
```

### Contracts And Runtime

- GraphQL changes: inspect the actual schema and execute the affected operation with
  the required role, including denial cases.
- EF model changes: review the generated migration, apply it only to the intended
  environment, and check for model drift.
- User-facing changes: perform browser QA when the runtime is available, including
  loading, empty, error, keyboard, responsive, theme, and authorization states.
- Realtime/session changes: use two isolated browser profiles or clients and prove
  identity/topic isolation, logout cleanup, reconnect behavior, and unread state.
- Documentation changes: validate links, Mermaid syntax/fences, terminology, metrics,
  source precedence, and `git diff --check`.

Compilation alone is not proof that GraphQL, persistence, authorization, browser flows,
or external integrations work.

## 6. Process And Server Safety

- Prefer finite commands. Do not run `dotnet run`, `npm run dev`, or another blocking
  server unless runtime validation is explicitly required and the user has not forbidden
  it.
- When a temporary server is necessary, launch it with a bounded lifecycle, capture PID
  and logs, perform the smoke, stop only that process, and record cleanup evidence.
- Never leave a required execution session running when returning control to the user.
- Do not reset or rebuild the demo database without explicit approval and a verified
  backup/target. Use the guarded scripts documented in the runbook.
- Do not turn an unavailable provider, credential, browser, or network into a PASS.
  Record the check as blocked with its exact dependency.

## 7. Spec Definition Of Done

Every implemented spec must:

1. Complete the agreed scope with no placeholders.
2. Check every completed item in `tasks.md`; leave blocked work visibly blocked.
3. Store commands, environment, results, deviations, and cleanup in evidence.
4. Run risk-proportional tests and negative authorization/security cases.
5. Update `docs/project_docs/ROADMAP.md` only from evidence.
6. **Mandatory Automatic Minute:** add exactly one concise reverse-chronological entry to
   `docs/audit/DEVELOPMENT_LOG.md` immediately below its introductory block at the end of
   every spec run (never omitting it and never editing historical entries).
7. Update `docs/audit/DOCUMENTATION_STATUS.md` when canonical documents or status change.
8. Synchronize scope, architecture, runbook, audit, academic summaries, and final memory
   when their owned contracts change.
9. State what was not run and why. Do not use “complete”, “verified”, “production-ready”,
   or “zero debt” beyond the evidence actually obtained.
10. Leave the worktree understandable without reverting unrelated user changes.
11. Execute `speckit-stabilize` as the authoritative quality, dual-stack compilation (.NET 8 Release + Vite React 18), full test regression bound to the candidate SHA under Constitution §IX, and safe release closeout gate before final commit/push. If any gate fails, address findings before proceeding.

## 8. Git And Documentation Hygiene

- Do not create automatic commits or pushes. Perform them only when the user explicitly
  requests them, and keep each commit feature-scoped.
- Do not commit secrets, `.env` files, runtime uploads, generated logs, temporary audit
  notes, local specs/tooling, or external-AI context packages excluded by `.gitignore`.
- Before committing, inspect staged files, run `git diff --check`, and identify unrelated
  worktree changes without reverting them.
- `docs/project_docs/ROADMAP.md` is the only roadmap.
- `docs/audit/DEVELOPMENT_LOG.md` is historical, not a status source.
- `core-web/` is derived context for external AI and must be regenerated after canonical
  changes; it is not part of the institutional deliverable.
- The user manual remains integrated into the final memory; do not create a separate
  deliverable unless the institution changes its requirement.

<!-- SPECKIT END -->
