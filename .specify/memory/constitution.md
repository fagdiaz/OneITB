<!--
SYNC IMPACT REPORT · GOB-20261208-04 · 2026-12-08
Version 2.1.0 -> 2.2.0 (MINOR). Backward-compatible governance expansion adding Principle XI
(Flow Clarity, Safe Top-Down Ordering, and Mandatory Closeout Traceability):
institutes the canonical 1-line flow comment standard (<= 110 chars, Spanish prose with English
technical identifiers, `// <origen o entrada> -> <verbo en presente + decisión> -> <resultado,
consumidor o efecto>`) for non-trivial production functions, explicit exclusions against code
bloat (DTOs/POCOs, trivial getters/setters/DI constructors, Migrations, generated code, Tests,
obvious callbacks), safe Mode L (comment-only) vs Mode T (top-down helper ordering without
behavioral changes, TDZ, React Hooks, middleware, DI, EF configuration, or CallerLineNumber
regressions), and reinforces automatic per-spec minute logging in `docs/audit/DEVELOPMENT_LOG.md`.
Principles I-X unchanged.
Updated: AGENTS.md, GUIA_SPECKIT.md, docs/audit/DOCUMENTATION_STATUS.md.
Prior ratifications retained: v2.0.0 (`GOB-20261201-01-R2`), v2.1.0 (`GOB-20261201-03` /
`GOB-20261207-02`); v2.2.0 ratified by `Pool A · 6.2 Astra` (`GOB-20261208-04-R3`).
-->

# OneITB23 Constitution

## Core Principles

### I. Contract-First Boundaries and Service Ownership

The React frontend and .NET backend MUST remain independently buildable applications.
Business reads, writes, and events MUST use the canonical GraphQL endpoint `/graphql`
over HTTP or WebSocket. Authenticated binary transfer MAY use `POST /api/upload`, and
stored objects MAY be delivered through an approved file-delivery route; these are the
only REST exceptions. A new REST business endpoint requires a constitutional amendment.

GraphQL resolvers MUST remain transport adapters. Non-trivial validation, authorization,
transactions, integration, and domain behavior MUST be delegated to services. Contracts
MUST use English technical identifiers; user-facing interface copy MUST use Spanish.
Changes to GraphQL, persistence, or integration contracts MUST include compatibility and
consumer impact in their plan.

### II. Identity, Authorization, and Privacy

Local passwords MUST be hashed with BCrypt and stored as `char(60)`. Plaintext storage,
logging, recovery, or comparison is forbidden. External identity tokens MUST be validated
cryptographically for signature, issuer, audience, lifetime, tenant, subject/object ID,
and required scope before OneITB issues its own JWT. External claims MUST NOT grant an
elevated OneITB role without an explicit trusted mapping and server-side policy.

Every protected GraphQL operation MUST declare authentication or role requirements and
MUST also enforce contextual authorization in the service layer when ownership, career,
subject, participant, resource state, or target identity matters. A client-supplied user
ID MUST NOT replace the authenticated actor from claims. Frontend controls are UX only,
never a security boundary.

Sensitive profile, academic, employment, messaging, and moderation data MUST be minimized
and masked server-side. Public flows MUST prevent account/email enumeration and MUST NOT
create `Administrador`, `Moderador`, or `Empleador` without an approved privileged flow.
Privacy access based on social relationships MUST require the explicit policy documented
in the product contract; a unilateral relationship MUST NOT silently expand sensitive
access in a public-production release.

### III. Input, Abuse, and File Security

All external input MUST be normalized, bounded, and validated on the backend. Regex used
for untrusted input MUST have an explicit timeout; email validation uses 250 ms. Public
and expensive operations MUST apply proportional rate limiting. GraphQL MUST retain
bounded depth, cost/parser controls, and global pagination limits.

Uploads MUST validate authentication, per-file and aggregate size, extension, declared
content type, magic bytes or structure, generated storage name, and persisted URL prefix.
Original names are display metadata only and MUST NOT determine storage paths. File URLs
from external storage MUST use an allowlist. Untrusted active content MUST NOT execute in
the application origin.

Protected file delivery MUST authorize the requesting identity against the referenced
domain object. Until object-aware delivery or signed private URLs are implemented, static
`/uploads/{file}` delivery is restricted to controlled local/academic environments and
MUST NOT be represented as ready for an untrusted public-production deployment.

### IV. Relational Integrity and Data Lifecycle

Foreign keys MUST be explicit and EF Core shadow properties are forbidden. Social,
academic, messaging, employment, moderation, and identity relationships MUST use
`DeleteBehavior.Restrict` unless an aggregate boundary is documented, migrated, and
tested. `Inquiry` and `Comment` MUST use soft delete; moderation hiding MUST preserve a
separate audit trail and MUST NOT rewrite another user's content.

Database constraints and unique indexes MUST enforce invariants that cannot safely depend
on application code alone, including mutually exclusive relationships. Multi-entity
provisioning and state transitions MUST be transactional and idempotent. External side
effects that follow a committed transaction MUST use a recoverable mechanism such as an
Outbox when loss or duplication is material. Operational timestamps MUST be stored in UTC.

Schema changes MUST use reviewed EF Core migrations. Destructive reset, reseeding, or
data repair requires an explicit target, backup decision, and verification plan.

### V. Session and Realtime Identity Isolation

JWT access tokens MUST expire, and the backend pipeline MUST authenticate before it
authorizes. CORS MUST list approved origins. Apollo MUST inject the bearer token for
protected HTTP operations and the authenticated WebSocket connection. Frontend session
state MUST use the canonical `token` and `user` keys.

Logout, token expiry, and account replacement MUST stop session-bound transports,
dispose subscriptions, purge Apollo cache, clear local identity state, and hydrate only
the new account. Realtime topics MUST derive from authenticated identity and MUST NOT
trust a caller-selected participant ID. Reconnect, optimistic updates, and subscription
delivery MUST be idempotent or deduplicated. Tokens and provider credentials MUST NOT be
logged, placed in URLs, or persisted in diagnostic metadata.

### VI. Bounded Performance and Operational Resilience

Request paths MUST use asynchronous I/O and propagate `CancellationToken` through EF Core,
network, and service operations. Read-only queries SHOULD use `AsNoTracking()`; graph
loading MUST use bounded pagination, projections, split queries, or DataLoaders as
appropriate. List queries and nested relations MUST NOT introduce unbounded reads or N+1
behavior.

Background work MUST be bounded, cancellation-aware, idempotent, and observable. Retry
policies MUST have finite limits and avoid multiplying side effects; distributed work
MUST use ownership, lease, or equivalent concurrency protection when duplicate execution
is possible. User-facing React flows MUST expose loading, empty, error, and recovery
states, and effects/subscriptions MUST clean up on unmount or identity change.

Failures MUST be mapped to controlled GraphQL/HTTP responses and structured logs with a
correlation identifier. Internal stack traces, secrets, message contents, CV data, and
other unnecessary PII MUST NOT be exposed to clients or logs.

### VII. Evidence-Based Completion and Release Truth

Compilation is necessary but insufficient. Affected GraphQL contracts, authorization,
cache behavior, persistence, migrations, integrations, and browser workflows MUST be
executed when the environment permits. Positive and negative cases MUST be proportional
to the change risk. Blocked checks MUST name the missing credential, provider, runtime,
browser, or approval and MUST NOT be reported as verified.

`[I]` means implemented with code/build/migration/test evidence. `[V]` requires runtime
evidence for the affected actor, contract, and environment. Baselines from different
commits or dates MUST NOT be combined as if they were one release run. A release claim
MUST identify the candidate commit and record commands, environment, results, deviations,
and process cleanup on that same cut.

During Code Freeze, new functionality requires explicit approval. Accepted changes SHOULD
be the smallest repair for a reproducible defect and MUST add a proportional regression
check. “Feature complete”, “production-ready”, and “zero debt” MUST be qualified by the
actual evidence and residual risks.

### VIII. External Adapters and Environment Safety

SMTP, storage, Pub/Sub, institutional identity, SIU, and future providers MUST be behind
interfaces so business rules remain provider-independent. Configuration and secrets MUST
come from approved environment variables, user-secrets, or secret stores and MUST NOT
enter tracked files, documentation, test output, or screenshots.

Development fallbacks MAY use local disk, pickup email, in-memory Pub/Sub, mock SIU, or
Docker services only when their scope is explicit. Production MUST fail closed when a
required security-sensitive integration is absent or incomplete; it MUST NOT silently
fall back to demo behavior. Health checks and logs MUST identify the selected adapter
without exposing credentials.

Production MUST NOT use wildcard CORS, trust arbitrary SQL Server certificates, expose
development secrets, or enable debug error detail. Local certificate exceptions MUST
remain environment-scoped. External-provider acceptance requires real configuration and
an executed smoke; conditional registration or a mock is implementation evidence only.

### IX. Single-Spec Execution Invariant & Pre-Implementation Deep Analysis Rule

At any given moment, **AT MOST ONE SPEC MAY BE ACTIVELY IMPLEMENTED OR MODIFIED IN CODE**.
1. **Sequential Atomic Lifecycle**: While multiple future specs may be designed, drafted, and planned in advance (`spec.md`, `plan.md`, `tasks.md`), code implementation and production modifications are strictly sequential.
2. **No Spec Cross-Contamination**: Agents and models MUST NOT mix, merge, or implement changes belonging to multiple specs within the same turn or branch. The Git branch name MUST stay aligned with the active specification in `.specify/feature.json`.
3. **Full Spec Closeout Gate**: Before activating a new spec for code modification in `.specify/feature.json`, the preceding active spec MUST complete its entire lifecycle:
   - 100% of tasks checked in `tasks.md`.
   - Every official suite required by the roadmap for this candidate MUST run in full
     on the same identified commit, with zero failures and zero omitted tests.
     Record the full SHA, tree state, environment, exact commands and filters, tool
     versions and discovered/passed/failed/skipped counts in the candidate manifest.
     Use the evidence fields in `docs/audit/RUNBOOK_DEV.md` §14.1.
     Reconcile the counts with the versioned test inventory and the baseline in
     `docs/project_docs/ROADMAP.md`; explain additions or removals before closeout.
     Record ordinary xUnit regression, opt-in SQL Server concurrency and frontend
     Vitest separately. An absent dependency is BLOCKED and prevents certification.
     A historic count, a preflight minimum or a simulated run cannot satisfy this gate.
   - Preflight verification and documentary normalization via `speckit-stabilize`.
   - Recording in `docs/audit/DEVELOPMENT_LOG.md`.
   - Feature-scoped commit.
4. **Pre-Implementation Deep Analysis**: Before modifying code, models MUST analyze shared state, Apollo cache boundaries, EF Core relationships, and authorization contracts. Partial or unmigrated refactors are strictly forbidden.

### X. Model Workload, 3-Pool Multi-Model Routing, Cross-Family Fallback & Preventive Context Doctrine

Under the Antigravity Pro ecosystem, **Gemini 4 Neon (High)** (replacing the retired Gemini 3.8 Flash High) MUST operate as the default **Master Orchestrator & Disk Integrator** in Local AGY. Tasks MUST be executed in iterative, bounded turns across **three independent quota pools** with strict separation of duties, non-blocking continuity, and disciplined reasoning effort:

1. **Integrator Role Discipline (Non-Hoarding Rule):**
   - Local AGY (`Gemini 4 Neon (High)`) owns orchestration, architecture synthesis, disk integration, dual-stack validation (`speckit-stabilize`), canonical tracking (`ROADMAP.md`, `DEVELOPMENT_LOG.md`, `CANDIDATE_MANIFEST_RC.md`), and serialized handoff dispatching (`prompt.txt`).
   - Local AGY MUST NOT absorb heavy, specialized, or high-token tasks that belong to isolated subagents or independent audit/specialist pools:
     - Multi-file surveys, visual PNG/PDF inspections, and inventory audits MUST be delegated to isolated **`research`** subagents returning concise structured summaries.
     - Live UI verification and high-resolution mockup captures MUST be delegated to the **`browser`** subagent (`TypeName: "browser"`, `Model: "flash"`; permitted fallback if unavailable: controlled local browser session or user-assisted manual QA without skipping verification gates).
     - Institutional infographics and visual asset creation/refinement MUST be delegated to **`image-generator`** or **`agent-ui-ux`**.
2. **Three Independent Quota Pools & Specialized Model Routing:**
   - **Pool A — Codex CLI / ChatGPT Plus (External Dedicated Channels):**
     - **Canal 1: `[OneITB] Auditoría & Arquitectura` (`6.2 Astra`)**: *`Alto`* (default for architecture, contracts, and formal ratifications); *`Muy Alto`* (strictly reserved for deep security/token/RBAC/GraphQL adversarial audits); *`Ultra`* (terminal crisis option only after a documented `Muy Alto` attempt).
     - **Canal 2: `[OneITB] Hardening & Testing` (`6.2 Sol`)**: *`Alto`* (concurrency, WebSockets, Apollo cache, scoped diff re-verifications); *`Medio`* (exhaustive unit tests, mocks, bounded script/docs checks).
     - **Canal 3: `[OneITB] Implementador Core` (`6.2 Sol`, `Alto` or `Muy Alto` only when strictly justified)**: bounded implementation proposals under Single-Spec; Local AGY integrates and validates.
   - **Pool B — Antigravity Gemini 4 Family (`Hydrogen`, `Neon`, `Carbon`):**
     - **`Gemini 4 Hydrogen` (`Medio` / `Alto`)**: High-speed, quota-efficient tier for mechanical read-only scans, log parsing, formatting, and high-volume file inventories (replaces retired `3.8 Flash` in economy tier).
     - **`Gemini 4 Neon` (`Alto` default; `Medio` for bounded low-complexity steps)**: Master Orchestrator & Disk Integrator (`Local AGY`), code integration, build/test orchestration, and editorial pipelines.
     - **`Gemini 4 Carbon` (`Alto` default; `xHigh` strictly restricted)**: Frontier deep-reasoning engine inside Antigravity for complex architectural arbitration, hard root-cause debugging, or isolated adversarial review when Pool A and Pool C are unavailable.
   - **Pool C — Antigravity Anthropic Family (`Claude Sonnet`, `Claude Opus` — Independent Quota Pool):**
     - Operates on a **quota pool completely independent from both Gemini (Pool B) and Codex (Pool A)**, enabling sustained throughput and **true cross-family independence** (Anthropic auditing Gemini's disk integration).
     - **`Claude Sonnet` (`Medio` / `Alto`)**: Independent cross-family diff re-verification (`R2`), surgical code/React/C# review, test authoring, and APA 7 editorial/documentation auditing.
     - **`Claude Opus` (`Alto` default; maximum/extended thinking strictly restricted)**: Frontier cross-family adversarial auditor and principal architect fallback when `6.2 Astra` (Pool A) quota is exhausted.
3. **Resilient Cross-Pool Continuity (Non-Blocking Codex Quota Fallback):**
   - Exhaustion of Codex CLI quota (`Pool A`) MUST NOT stall project execution. When Pool A is unavailable, Local AGY MUST route independent `read-only` audits, diff re-verifications, and specialist workloads through the following deterministic fallback order:
     1. **Primary Fallback (Cross-Family + Separate Quota):** **Pool C** (`Claude Opus` `Alto` for critical security/architecture/ratification; `Claude Sonnet` `Alto` for scoped `R2` diff re-verifications, scripts, tests, and APA 7 docs) in a clean `read-only` session.
     2. **Secondary Fallback (Same-Platform Isolated Clean Context):** If both Pool A and Pool C are unavailable, **Pool B** (`Gemini 4 Carbon` `Alto` for critical architecture/adversarial audit; `Gemini 4 Neon` `Alto` for scoped re-checks) strictly inside a **fresh isolated session/subagent** (never the same producing turn).
   - **Anti-Self-Ratification Guard:** The producing Integrator session MUST NOT self-ratify its own deliverables. Every fallback ratification receipt MUST record the exact pool (`Pool A` / `Pool B Isolated` / `Pool C`), model, reasoning level, and scope; final Release Candidate closeout (`MOD-08`) SHOULD include at least one cross-family verification (`Pool A` or `Pool C`).
4. **Unified Reasoning Effort Discipline & Scope Dosing (All Pools):**
   - **`Bajo` / `Low` is STRICTLY PROHIBITED** across every model and pool.
   - **`Muy Alto` / `xHigh` / `Max-Extended` is STRICTLY RESTRICTED** to exclusive high-complexity needs (deep security/crypto/RBAC threat modeling, circular bugs, or high-stakes final arbitration). It MUST NOT be used for routine documentation, multi-module sweeps, or scoped diff re-checks.
   - **Scope Dosing:** External and cross-pool audits MUST be scoped to 1–2 modules or an exact diff checklist (never dumping raw binaries or full repositories in one shot).
   - **Atomic Micro-Task Modulation & Deterministic Offload (`Pool A` Token Efficiency):** When dispatching implementation passes to `Pool A` (`6.2 Sol`), split work into small atomic micro-tasks (1 module / 2–6 explicit files per invocation) instead of multi-module mega-sessions: route bounded UI, styling, CRUD, filters, and unit tests to **`6.2 Sol` (`Medio`)**, and reserve **`6.2 Sol` (`Alto`)** for RBAC/privacy boundaries, EF migrations, realtime/WebSockets, and concurrency. Pass explicit target file paths, skip redundant `SKILL.md` reads inside Codex, and run full dual-stack builds/test suites (`dotnet build/test`, `npm test/build`, SHA-256, Git/PowerShell scripts) deterministically in **Local AGY** at `0` Codex tokens, running only focused tests inside each Codex micro-task.
   - **Model Prohibitions:** Sub-optimal/legacy models (`6 Luna`, `6.1 Terra`, all series `5.6`, and retired `Gemini 3.8 Flash`) remain STRICTLY PROHIBITED.
5. **Preventive Context Budget, Serialized `prompt.txt` & Mandatory Console Block:**
   - Agents MUST proactively protect context fidelity by isolating heavy reads/visual inspections in subagents and recommending `/compact` or a clean handoff via `prompt.txt` BEFORE context pressure or at major module boundaries (as a qualitative preventive rule without asserting unexposed percentages).
   - Cada agente devuelve el contenido de continuidad (bloque formal de consola y texto de relevo) indicando canal/pool/agente de destino, modelo recomendado, nivel de razonamiento, estado preventivo de contexto y objetivo inmediato acotado; únicamente **Local AGY (Orquestador)** lo persiste en `prompt.txt` de forma serializada. Los agentes `read-only` no escriben en el repositorio.

### XI. Flow Clarity, Safe Top-Down Ordering, and Mandatory Closeout Traceability

Production code MUST remain lightweight, readable, and self-explanatory for technical review and academic defense without introducing runtime overhead or behavioral drift:

1. **Canonical One-Line Flow Comment Standard:**
   - Every non-trivial production method, GraphQL resolver, controller action, service operation, hook, component, or utility helper SHOULD carry a single concise flow comment immediately above its declaration (or above its primary attribute/export line) using the exact format:
     `// <origen o entrada> -> <verbo en presente + decisión> -> <resultado, consumidor o efecto>`
   - Comments MUST be written in Spanish while preserving English technical identifiers, MUST NOT exceed **110 characters** (total line length excluding leading indentation, and preferring `<= 110` characters including indentation when practical), and MUST describe real runtime behavior rather than restating parameter names.
   - Comments are stripped by the C# compiler and Vite production bundler and MUST NEVER be accompanied by speculative refactors or runtime changes.
2. **Explicit Anti-Bloat Exclusions:**
   - Declarative DTOs, EF Core POCO entities without non-trivial domain logic, auto-properties, trivial getters/setters, simple DI assignment constructors, `Migrations/`, generated code, test suites (`Tests/`, `*.test.*`), and self-evident inline callbacks are EXCLUDED to prevent noise and line inflation.
3. **Safe Top-Down Ordering (`Mode L` vs `Mode T`):**
   - **Mode `L` (Comments Only):** Zero code movement; mandatory for security, auth, GraphQL schemas/resolvers, realtime/Apollo state, DI/Startup pipelines, and EF Core configuration.
   - **Mode `T` (Safe Top-Down Ordering):** Permitted ONLY when explicitly scoped by the active spec and audited for zero behavioral change. High-level public entrypoints appear first, followed by independent supporting helpers below. Moving JS/TS `const`/`let` bindings with Temporal Dead Zone (TDZ) risk, React Hooks, `memo`/`forwardRef` wrappers, ASP.NET middleware order, DI registrations, EF Core configuration order, or C# code relying on `CallerLineNumber` is STRICTLY PROHIBITED.
   - Whenever line shifts affect tracked code citations in defense/audit documents (such as `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`), those citations MUST be synchronized before release closeout.
4. **Mandatory Automatic Closeout Minute:**
   - At the end of EVERY spec execution—after completing implementation, validation, and audit checks, and reconciled with the final `speckit-stabilize` preflight outcome before declaring the spec closed—the orchestrator MUST record a single concise reverse-chronological minute immediately below the introductory block of `docs/audit/DEVELOPMENT_LOG.md` (preserving all historical entries intact) summarizing scope executed, validation evidence, audit verdict, and residual items.

## Development Workflow and Quality Gates

- Resolve the active feature from `.specify/feature.json`; do not hardcode a spec path.
- Read active spec artifacts, this Constitution, and `docs/project_docs/ROADMAP.md` before
  implementation.
- Use Specify, Clarify when needed, Plan, Tasks, Analyze, and risk-based QA before code.
- Apply schema changes through reviewed EF Core migrations and execute the relevant gates
  documented in `docs/audit/RUNBOOK_DEV.md`.
- Execute `speckit-stabilize` as the authoritative quality, dual-stack compilation (.NET 8 + React 18), test regression, and safe release closeout gate before final commit/push.
- Every completed spec MUST update tasks and evidence, the single Roadmap, exactly one
  reverse-chronological `DEVELOPMENT_LOG.md` entry, and `DOCUMENTATION_STATUS.md` when a
  canonical document or status changes.
- Documentation-only work MUST still validate links, terminology, metrics, formatting,
  and `git diff --check`.
- Prefer finite commands. A temporary server MUST have a captured PID/log, readiness
  check, bounded smoke, targeted shutdown, and recorded cleanup.
- Git auto-commits and auto-pushes MUST remain disabled. Commits are explicit,
  feature-scoped, reviewed, and requested by the user.

## Governance

This Constitution supersedes conflicting repository documentation. When non-constitutional
sources conflict, precedence is:

1. executable code, EF model/migrations, and runtime schema;
2. evidence produced on the relevant commit;
3. `docs/project_docs/ROADMAP.md` and canonical product/architecture contracts;
4. current audit and runbook;
5. development history, academic summaries, specs, and derived AI packages.

`docs/project_docs/ROADMAP.md` is the only progress and stabilization roadmap. Its
percentages MUST be calculated from its declared checklist universe. Historical logs and
checked spec tasks MUST NOT independently change current status.

Amendments MUST include a sync impact report and review dependent guidance. Versioning
follows semantic versioning: MAJOR for incompatible governance changes, MINOR for new or
materially expanded principles, and PATCH for clarifications. Exceptions MUST identify
scope, owner, risk, compensating control, expiration or review condition, and canonical
tracking location; undocumented exceptions are invalid.

Direct commits to `main` or `master` are forbidden. Integration uses a feature branch and
review. Existing gaps do not weaken a principle: they remain visible until remediated,
accepted with compensating controls, or removed from the deployment scope.

**Version**: 2.2.0 | **Ratified**: 2026-06-05 | **Last Amended**: 2026-12-08
