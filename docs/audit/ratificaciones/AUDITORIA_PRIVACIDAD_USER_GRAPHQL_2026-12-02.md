# Dictamen de Auditoría de Seguridad & Arquitectura — Hardening de Privacidad GraphQL (`User` / `Account` / `Subject` / `JobOfferFilter`)

- **Fecha:** 2026-12-02
- **Rama:** `release/2026-11-19-etapa-final-code-freeze`
- **Origen del hallazgo:** Auditoría `Pool C · Claude Sonnet 5.5` + Auditoría forense Pass 1 (`6c56a0a2`) + Re-auditoría Pass 2 (`3ed88e72`)
- **Canal / Pool / Modelo del dictamen:** `Pool B · Antigravity Gemini 4 (Subagente research aislado, Model: pro)` — fallback constitucional (`Constitución v2.1.0 §X`) ante agotamiento temporal de cuota de 5h en `Pool A` (Codex) y `Pool C` (Anthropic). *Pendiente ratificación cruzada de familia cuando se renueve cuota en Pool A / Pool C (registrado en `prompt.txt`).*
- **Veredicto Pass 2:** **`APROBADO`** (con 1 mejora menor `user.Account?.Email` integrada inmediatamente tras el dictamen y observaciones residuales documentadas).

---

## 1. Alcance Auditado (Cirugía sobre `37ed360`, 0 cambios EF Core / 0 migraciones)

- `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs` (nuevo): extracción desde `Startup.cs`, `BindFieldsExplicitly()` en `ObjectType<Account>` y `ObjectType<User>`, `.IsProjected(true)` en claves necesarias para middleware bajo `[UseProjection]`, registro explícito de `JobOfferFilter` y `JobOfferSort`, gate `CanViewAccountOrEmail` + `UserEmailByIdDataLoader` en `User.email`, gate `IsModerationStaff` en `User.totalReportsReceived`, `Inquiry.reportCount` y `Comment.reportCount`, y exclusión de `Subject.AcademicResources` en `ObjectType<Subject>`.
- `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs`: agregado `UserEmailByIdDataLoader` (`BatchDataLoader<Guid, string?>`, `IDbContextFactory<OneItbContext>`, `AsNoTracking()`, sin N+1).
- `API Graphql/OneITB/GraphQL/Query.cs`: cableado de `[UseFiltering(typeof(JobOfferFilter))]` y `[UseSorting(typeof(JobOfferSort))]` en `GetJobOffers` y `GetMyJobOffers`.
- `API Graphql/OneITB/Startup.cs`: delegación limpia a `GraphQlTypeConfiguration.ConfigureTypes(graphQlBuilder)`.
- `FrontEnd/OneItb-FE/src/data/graphql/jobs.js` y `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`: eliminación de `employer.email` y `totalReportsReceived` no renderizados en vistas sociales/empleos.
- `API Graphql/Tests/Services.Tests/GraphQL/UserGraphQlPrivacyHardeningTests.cs` (nuevo): **13 pruebas de integración adversariales y positivas** con el pipeline real de HotChocolate 14 + `IDbContextFactory<OneItbContext>`.

---

## 2. Cierre de los 5 Hallazgos de Pass 1 (`6c56a0a2` -> `3ed88e72`)

| # | Severidad | Hallazgo Pass 1 | Estado | Evidencia (`archivo:línea`) |
|---|---|---|---|---|
| 1 | CRÍTICA | `JobOfferFilter`/`JobOfferSort` sin registrar ni cablear en `Query` (oráculo relacional `where: { employer / applications }`) | **CERRADO** | `JobOfferFilters.cs:8-38`, `GraphQlTypeConfiguration.cs:25-26`, `Startup.cs:199`, `Query.cs:706-707, 719-720`. |
| 2 | ALTA | `User.email` devolvía `null` bajo `[UseProjection]` sin seleccionar `account` | **CERRADO** | `GraphQlTypeConfiguration.cs:92, 127-144`, `GraphQLMetricsDataLoaders.cs:7-35` (pulido con `!string.IsNullOrEmpty(user.Account?.Email)` para proyección parcial de `account { createdAt }`). |
| 3 | ALTA | `totalReportsReceived` y `reportCount` sin gate de moderación; `inquiries.js` pedía `totalReportsReceived` | **CERRADO** | `GraphQlTypeConfiguration.cs:208-220, 247-280, 428-432` (`IsModerationStaff` = `Administrador` o `Moderador`); `inquiries.js:27-36, 76-85`. |
| 4 | MEDIA | `ObjectType<Subject>` exponía `AcademicResources` en catálogo público | **CERRADO** | `GraphQlTypeConfiguration.cs:281-287` (`Subject.AcademicResources.Ignore()`). |
| 5 | MEDIA | Cobertura de pruebas DataLoader, `JobOfferFilter`, contadores de reportes, `Subject` y proyección de sender propio + `cvExperiences` | **CERRADO** | `UserGraphQlPrivacyHardeningTests.cs` (`13/13` PASS). |

---

## 3. Verificación de Compatibilidad y Regresión Ejecutada

- `UserGraphQlPrivacyHardeningTests`: **13/13 PASS**.
- Backend xUnit Release (filtro canónico `preflight_stabilize.ps1`): **409/409 PASS** (`0` fallidas, `0` omitidas).
- Concurrencia SQL Server 2022 (`GOB12SqlConcurrency`, separada): **11/11 PASS**.
- EF Core drift (`dotnet ef migrations has-pending-model-changes`): **0 cambios pendientes** (39 entidades / 67 FKs / 38 migraciones sin cambios).
- Frontend Vitest: **72/72 suites / 420/420 PASS** (**829/829** pruebas core totales).
- `vite build`: **PASS** (`571` módulos); `oxlint src`: **0 warnings / 0 errors**.
- **Smoke HTTP en vivo contra Kestrel (`127.0.0.1:5057`, `PID 26252`) + SQL Server 2022 (`oneitb23-sql`): `6/6` PASS** (`KESTREL_CLEANUP_ALIVE=False`):
  1. `PROBE1_ANON_SUBJECT_RESOURCES_REJECTED=True` (traversal anónimo `subjects { academicResources }` rechazado).
  2. `PROBE2_JOBOFFER_FILTER_ORACLE_REJECTED=True` (oráculo `jobOffers(where: { employer: ... })` rechazado).
  3. `PROBE3_FEED_PRIVACY_MASKED=True` (`10` ítems, `peerLeaks=0`, `reportLeaks=0`).
  4. `PROBE4_JOBS_EMPLOYER_MASKED=True` (`5` ofertas, `empLeaks=0`).
  5. `PROBE5_ME_SELF_EMAIL_OK=True` (`estudiante1.ads@itbeltran.com.ar` conserva su propio `email` y `account.email`).
  6. `PROBE6_ADMIN_USERS_DATALOADER_EMAIL_OK=True` (`17/17` usuarios con `email` resuelto vía `UserEmailByIdDataLoader` bajo `[UseProjection]`).

---

## 4. Observaciones Residuales No Bloqueantes (Fuera de Alcance Pass 2)

1. `Query.cs:306` (`SearchPublicProfiles`) y `SocialService.cs:125` (`BuildInquiriesQuery` `searchTerm`) filtran por `Account.Email.Contains(...)` en el predicado SQL (comportamiento preexistente de línea base; documentado como mejora futura post-defensa).
2. `ObjectType<Reaction>` no ignora explícitamente `User`/`Inquiry` (sin `.Include` activo y protegido igualmente por `ObjectType<User>`).
3. `AuthenticationSocketSessionInterceptor.cs:48-87` valida JWT e `IsActive` durante el handshake WebSocket; revocaciones posteriores requieren cierre/reconexión del socket.
