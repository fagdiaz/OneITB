# Manifiesto Oficial del Release Candidate (Spec 220 y Revisión de Consolidación)

- **Fecha de emisión original:** 2026-11-15 | **Actualización de Cierre `MOD-00`–`MOD-08`, `v3.2` y Programa Claridad `Specs 230–243`:** 2026-12-08
- **Rama activa de cierre (Code Freeze):** `release/2026-11-19-etapa-final-code-freeze` (integrada por merge `fast-forward` autorizado y push desde `feature/2026-12-08-code-clarity-final-polish` en `7e7a1f9`, con código recertificado same-SHA en `c629460` + `R2 APROBADO` y auditoría visual `MOD-06 v3.2` `114/114` PASS)
- **Tracking remoto:** `origin/release/2026-11-19-etapa-final-code-freeze` y `origin/feature/2026-12-08-code-clarity-final-polish`
- **Especificación canónica de RC:** `specs/220-core-closure-and-application-hardening` | **Spec de cierre de programa activa:** `specs/243-code-clarity-final-stabilization-and-audit`
- **Corte Histórico Tag `v1.0.0-rc` (`d806822`):** Anclado al código `37ed3608887f3871a8ca2c555004ab63fd6d1e6a`, 785 pruebas core certificadas (396 backend + 389 frontend en 70 suites).
- **Corte Certificado Vigente (`305fe2b`, archivado en `55156ca`):**
  * **Backend:** `417/417` pruebas xUnit Release en PASS (`+21` pruebas de hardening GraphQL `d715598` y cierre modular `A1–A3` / `OBS-02` `8952144`; `0` cambios en modelo EF Core: 39 entidades / 67 FKs / 38 migraciones).
  * **Frontend:** `420/420` pruebas Vitest en `72` suites en PASS (`oxlint 1.94.0` con `0/0`).
  * **Línea Base Core Certificada Vigente:** **`837/837` core PASS** (`evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`, `WorkingTreeClean: true`) + **`11/11` `GOB12SqlConcurrency`** sobre el mismo SHA limpio (`evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md`); **recertificada same-SHA en rama `feature/2026-12-08-code-clarity-final-polish` sobre `c629460`** (`evidencias/PREFLIGHT_CERTIFIED_SPEC243_2026-12-08.json` `9/9` PASS `WorkingTreeClean: true` + `evidencias/SQL_CONCURRENCY_SPEC243_2026-12-08.md` `11/11` PASS). *(Revisión intermedia previa: `6cd5295` con `803/803` core y `1b92b58` con `829/829` core.)*
- **Dictamen del Auditor Principal (Canal 1 - Astra):**
  * 16/11/2026 (dictamen `RATIFICACION_CF05_2026-11-16.md`, registrado en historial de Canal 1): `APROBADO CON OBSERVACIONES` para alcance académico local (`CF-01` a `CF-05` cerradas y ratificadas sobre `37ed360`).
  * 17/11/2026 (`ratificaciones/DICTAMEN_CONSOLIDACION_6cd5295_2026-11-17.md`): Conformidad acotada a diff y 24/24 pruebas focalizadas de UserAvatar; autorización para iniciar preparación académica (`DF-01` a `DF-08`); Spec 229 formalmente diferida como deuda técnica menor post-defensa.
  * 02/12/2026 (`ratificaciones/RATIFICACION_FINAL_MOD08_2026-12-02_R2.md`, `ratificaciones/RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md` y `ratificaciones/AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md`): **`APROBADO CON OBSERVACIONES`** sobre el cierre documental `MOD-08` y el hardening GraphQL + auditoría modular `A1–A3` (`829` → **`837/837`** core + `11/11` SQL sobre `305fe2b`/`55156ca`).
  * 02/12/2026 (`ratificaciones/AUDITORIA_INSTALADOR_WORKSTATION_2026-12-02.md`): **`APROBADO`** sobre el instalador modular offline-first de Windows (`7ca8fb6`, ampliado posteriormente con instalación guiada en `e3d1421`).
  * 08/12/2026 (`ratificaciones/RATIFICACION_FINAL_SPEC243_2026-12-08.md`, fallback §X.3 `Pool B · Sesión Fresca Aislada Read-Only · Gemini 4 Carbon · Alto`): **`APROBADO`** sobre el cierre integral del Programa de Claridad `Specs 230–243` (`847f36c..c629460`, `0` hallazgos `P0`/`P1`, `5/5` ejes `PASS`, recibos same-SHA `c629460` `837/837` core + `11/11` SQL).
- **Estado:** Release Candidate Académico — Core Feature Complete (117/117), Code Freeze Operativo; tag local `v1.0.0-rc` preservado en `d806822` (objeto `9faddd9` anunciado en `origin` según evidencia remota de AGY y ratificado en `ratificaciones/RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md`; consulta directa de Codex bloqueada por red); **mesa oficial aceptada en SIU Guaraní: viernes 11/12/2026, 18:00–22:00 (Tercer Turno Diciembre 2026 · PP3 Regular TN · ISFT N.º 197 Sede Avellaneda)**.

---

## 1. Declaración de Runtimes y Entorno

- **Sistema Operativo:** Microsoft Windows 10.0.26200 (x64)
- **.NET SDK / Runtime:** .NET 8.0.27 (SDK 9.0.314 con target net8.0)
- **Node.js / npm:** Node v22.13.0, npm v10.8.2
- **Base de Datos Local:** Microsoft SQL Server 2022 (`mcr.microsoft.com/mssql/server:2022-latest`, contenedor `oneitb23-sql` Up/healthy en `127.0.0.1:1433`)
- **Herramientas de Análisis:** Oxlint (96 reglas en 8 hilos), Vitest v4.1.10, HotChocolate 14.2.0

---

## 2. Inventario Reconciliado de Suites Automatizadas

Conforme a la Constitución §IX y a la reconciliación oficial de [ROADMAP.md](../project_docs/ROADMAP.md), se distinguen el baseline histórico certificado y el baseline informado de la revisión actual:

### A. Corte Histórico Certificado (`v1.0.0-rc` / `d806822` sobre `37ed360`)

| Categoría | Total | Pasadas | Falladas | Omitidas | Duración | Comando / Filtro |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **Backend Ordinario (xUnit Release)** | **396** | **396** | 0 | 0 | 39 s | `dotnet test Services.Tests.csproj -c Release --no-restore --filter "Category!=GOB12SqlConcurrency&Category!=GOB15BcryptBenchmark&Category!=VendorAdvisoryGHSA"` |
| **Frontend Ordinario (Vitest)** | **389** | **389** | 0 | 0 | 38 s | `npm.cmd run test -- --run` (70 suites en verde) |
| **Subtotal Línea Base Core Histórica** | **785** | **785** | **0** | **0** | **1m 17s** | **100% PASS** |
| **Opt-in: Concurrencia SQL (GOB12)** | **11** | **11** | 0 | 0 | 14 s | `dotnet test --filter "Category=GOB12SqlConcurrency"` (SQL Server 2022 real, aislamiento serializable, ganador atómico, validación de ReceiverId en RC-04 y RowVersion) |
| **Opt-in: Canario Upstream (GHSA)** | **1** | **0** | 1 | 0 | 2 ms | `dotnet test --filter "Category=VendorAdvisoryGHSA"` (Aviso canario upstream HotChocolate 14.2.0 / GHSA-qr3m-xw4c-jqw3; conservado formalmente como FAIL documentado. Requiere actualización vendor de HotChocolate a 14.3.1+ que incorpore ParserOptions.MaxAllowedRecursionDepth; riesgo aceptado para demo académica local sin exposición pública directa) |
| **Herramienta: Calibración BCrypt (GOB15)** | N/A | N/A | N/A | N/A | 15 s | `Invoke-BCryptWorkFactorBenchmark.ps1 -EffectiveWorkFactor 12` (Benchmark standalone: dictamen `PASS_SCREENING`, factor 12) |

### B. Revisión Histórica Intermedia de Consolidación (`6cd5295`)

| Categoría | Total | Pasadas | Falladas | Omitidas | Duración | Notas de Ejecución |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **Backend Ordinario (xUnit Release)** | **396** | **396** | 0 | 0 | 41 s | Código `API Graphql` 100% inmutable respecto a `37ed360` (informada por AGY). |
| **Frontend Ordinario (Vitest)** | **407** | **407** | 0 | 0 | 40 s | 71 suites en verde (+1 suite `UserAvatar.test.jsx`, 18 tests). Suite completa informada por AGY; validada focalizadamente en 24/24 PASS por Auditoría (Astra). |
| **Subtotal Línea Base Core Certificada** | **803** | **803** | **0** | **0** | **1m 39s** | **Línea base certificada en corte 6cd5295 mediante preflight oficial (`evidencias/PREFLIGHT_CERTIFIED_6cd5295.json`)** |
| **Opt-in: Concurrencia SQL (GOB12)** | **11** | **11** | 0 | 0 | 14 s | Evidencia conservada de su ejecución original sobre `a62c4e3` (código idéntico a `37ed360`). No re-ejecutada sobre `6cd5295`. |

> **Declaración de Procedencia de Métricas y Preflight:** Conforme a la corrida oficial de certificación ejecutada el 18/11/2026 (`evidencias/PREFLIGHT_CERTIFIED_6cd5295.json`), la línea base de **803 pruebas** (396 backend xUnit + 407 frontend Vitest) ha quedado formalmente **CERTIFICADA** al 100% PASS sobre el corte `6cd5295d7768c34c32d37d54e0aad3d01f4749f6`, con 9/9 compuertas aprobadas, 0 pruebas fallidas y 0 omitidas (`-ExpectedBackendBaseline 396 -ExpectedFrontendBaseline 407`).

### C. Revisión de Auditoría Manual Rol Estudiante y Estabilización (Rama `release/2026-11-19-etapa-final-code-freeze`)

| Categoría | Total | Pasadas | Falladas | Omitidas | Duración | Notas de Ejecución |
|---|:---:|:---:|:---:|:---:|:---:|---|
| **Backend Ordinario (xUnit Release)** | **396** | **396** | 0 | 0 | 41 s | Código `API Graphql` 100% inmutable respecto a `37ed360` (informada por AGY). |
| **Frontend Ordinario (Vitest)** | **420** | **420** | 0 | 0 | 33 s | 72 suites en verde (+1 suite `RichPublicationText.test.jsx`, +13 tests totales). Suite completa en PASS; ratificada por Canal 1 (`6.2 Astra`). |
| **Subtotal Línea Base Core Certificada** | **816** | **816** | **0** | **0** | **1m 14s** | **Línea base certificada mediante preflight oficial (`evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`)** |
| **Opt-in: Concurrencia SQL (GOB12)** | **11** | **11** | 0 | 0 | 14 s | Evidencia conservada de su ejecución original sobre `a62c4e3`. |

> **Declaración de Procedencia de Métricas y Preflight R5:** Conforme a la corrida oficial de certificación ejecutada el 19/11/2026 (`evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`), la línea base de **816 pruebas** (396 backend xUnit + 420 frontend Vitest) ha quedado formalmente **CERTIFICADA** al 100% PASS sobre la rama `release/2026-11-19-etapa-final-code-freeze`, con 9/9 compuertas aprobadas, 0 pruebas fallidas y 0 omitidas (`-ExpectedBackendBaseline 396 -ExpectedFrontendBaseline 420`).

### D. Cierre Técnico-Documental Integrado `MOD-00` a `MOD-08` + Hardening GraphQL y Auditoría Modular `A1–A3` (2026-12-02 — Árbol Limpio `WorkingTreeClean: true`)

| Categoría | Total | Pasadas | Falladas | Omitidas | Notas de Ejecución |
|---|:---:|:---:|:---:|:---:|---|
| **Backend Ordinario (xUnit Release)** | **417** | **417** | 0 | 0 | Delta quirúrgico autorizado en esquema GraphQL (`GraphQlTypeConfiguration.cs`, `UserEmailByIdDataLoader`, `JobOfferFilter`/`JobOfferSort`, `Subject.AcademicResources`) + cierre `OBS-02` (`+4` tests incl. suscripción `MessageReceived`) + cierre `A1-03/04`, `A2-04`, `A3-01/02/04/05` (`+4` tests; `+21` tests totales sobre `396`); `0` cambios en modelo EF Core (`39` `DbSet`s / `67` FKs / `38` migraciones / `0` drift respecto de `37ed360`); `0` advertencias / `0` errores. |
| **Frontend Ordinario (Vitest)** | **420** | **420** | 0 | 0 | `72` suites en verde (`0` omitidas); limpieza de campos no usados (`employer.email` en `jobs.js` y `totalReportsReceived` en `inquiries.js`); `oxlint 1.94.0` con `0` advertencias / `0` errores; build Vite de producción en verde. |
| **Subtotal Línea Base Core Certificada** | **837** | **837** | **0** | **0** | **Preflight oficial sobre árbol limpio (`WorkingTreeClean: true`) en `evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json` (`9/9` PASS, `Certified: true`; evolución sobre `829/829` en `1b92b58` y `816/816` en `5b09284`).** |
| **Opt-in: Concurrencia SQL (`GOB12SqlConcurrency`)** | **11** | **11** | 0 | 0 | Ejecutada y reportada por separado sobre el mismo SHA limpio contra SQL Server 2022 real (`oneitb23-sql`; `evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md`). |
| **Smoke HTTP en Vivo (`/graphql` Kestrel + SQL)** | **6 sondas** | **6 sondas** | 0 | 0 | Sondas positivas y negativas en vivo (`Subject.academicResources` y oráculo `JobOfferFilter` rechazados, `0` leaks en `inquiriesPage`/`jobOffers`, `me` preserva email propio, `17/17` emails resueltos por `UserEmailByIdDataLoader` para `Administrador`, `KESTREL_CLEANUP_ALIVE=False`; `ratificaciones/AUDITORIA_PRIVACIDAD_USER_GRAPHQL_2026-12-02.md`). |
| **QA Manual en Vivo (6/6 Roles Institucionales)** | **6 roles** | **6 roles** | 0 | 0 | Estudiante (`2026-11-19`) + Profesor, Moderador, Administrador, Egresado y Empleador (`2026-12-01`, `MOD-00_CHECKLIST_QA_5_ROLES.md`); `0` errores consola/GraphQL y `0` defectos funcionales/seguridad. |
| **Auditoría Visual Paquete Oficial (`v3.2` 100 % cerrada)** | **114 págs. (`v3.2`)** | **114 págs. (`v3.2`)** | 0 bloq. | 0 | `v3_OFICIAL.pdf` (`v3.2`, `84/84` págs., `C0E19A7C...`, 30 figs., 38 refs., mesa `11/12/2026`) + `OneITB23-Paquete-maestro.pdf` (`v3.2`, `16/16` págs., `8602A273...`) + `OneITB23-Diapositivas.pdf` (`14/14` págs., `D1992272...`) auditados en 5 subagentes aislados (`2026-12-08`, `MOD-06_ACTA_VISUAL_V3_OFICIAL.md`, `PASS CON OBSERVACIONES MENORES`, `0` pág. en blanco, `.provenance.json`: `APROBADO_CON_OBSERVACIONES_MOD06_V3_2`; **apto imprenta `LG-01`**). |

---

## 3. Compuertas de Preflight y Certificación Oficial (speckit-stabilize)

Ejecución oficial mediante `.agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1 -RunTests $true -Certify -ExpectedBackendBaseline 417 -ExpectedFrontendBaseline 420 -AuthorizedBranch "release/2026-11-19-etapa-final-code-freeze"`:

* **Veredicto Oficial:** **PASS (CERTIFICADO)**
* **Salida Certificada Vigente (`MOD-08` + Hardening GraphQL y `A1–A3` 02/12/2026 — Árbol Limpio):** [`./evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`](./evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json) (`Certified: true`, `WorkingTreeClean: true`, 837 pruebas PASS: `417` xUnit + `420` Vitest, 9/9 compuertas sobre árbol limpio) + [`./evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md`](./evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md) (`11/11` SQL Server 2022 mismo SHA).
* **Salida Certificada Previa (Lote Estudiante 19/11/2026):** [`./evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`](./evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json) (`Certified: true`, 816 pruebas PASS, 9/9 compuertas).
* **Salida Certificada Previa (Corte 6cd5295):** [`./evidencias/PREFLIGHT_CERTIFIED_6cd5295.json`](./evidencias/PREFLIGHT_CERTIFIED_6cd5295.json) (`Certified: true`, 803 pruebas PASS, 9/9 compuertas).
* **Salida Histórica de Referencia (Corte 37ed360):** [`./evidencias/PREFLIGHT_CERTIFIED_91d57f9.json`](./evidencias/PREFLIGHT_CERTIFIED_91d57f9.json) (785 pruebas core).

| N.º | Compuerta | Severidad | Estado | Respaldo / Detalle (`MOD-08` + Hardening GraphQL y `A1–A3`, árbol limpio) |
|---|---|:---:|:---:|---|
| 1 | `git-diff-check` | P1 | **PASS** | 0 conflictos de formato o saltos de línea (0 errores). |
| 2 | `secret-leak-and-untracked-configs` | P0 | **PASS** | 0 tokens JWT, contraseñas planas o archivos `.env` en seguimiento. |
| 3 | `backend-dotnet-build` | P0 | **PASS** | Compilación Release net8.0: 0 errores / 0 advertencias. |
| 4 | `frontend-vite-build` | P0 | **PASS** | Empaquetado de producción Vite en verde (`0` errores). |
| 5 | `backend-regression-suite` | P0 | **PASS** | 417/417 xUnit superadas sin omisiones (`+21` pruebas de hardening GraphQL, suscripciones, alcance docente/regularidad y Outbox). |
| 6 | `frontend-regression-suite` | P0 | **PASS** | 420/420 Vitest superadas en 72 suites sin omisiones. |
| 7 | `frontend-oxlint-check` | P1 | **PASS** | 0 advertencias y 0 errores sobre 222 archivos analizados (`oxlint 1.94.0`). |
| 8 | `ef-pending-model-changes` | P1 | **PASS** | 0 cambios pendientes entre modelo de entidades EF Core 8 (39 `DbSet`s / 67 FKs / 38 migraciones) y snapshot (0 drift vs `37ed360`). |
| 9 | `speckit-dod-compliance` | P0 | **PASS** | 100% de tareas completas en `tasks.md`, branch autorizado y bitácora `2026-12-02` trazable (`WorkingTreeClean: true`). |

---

## 4. Estado y Cierre de Compuertas de Release Candidate (CF-01 a CF-06)

Conforme a la gobernanza de [ROADMAP.md](../project_docs/ROADMAP.md):

### CF-01: Consolidación y Publicación del Corte
- **Estado:** `[CERRADO]` (Specs 198 a 201 y Spec 220 consolidadas en rama `feature/2026-11-01-debugger-cv-builder` y publicadas en remoto `origin`).

### CF-02: Auditoría de Archivos Auxiliares y Secretos
- **Estado:** `[CERRADO]` (Raíz depurada de prompts antiguos; secretos resguardados en user-secrets y variables de entorno excluidas por `.gitignore`).

### CF-03: Gates Integrales, Infraestructura Local y Base Demo
- **Estado:** `[CERRADO / CERTIFICADO]` (Regresión automatizada core 785/785 PASS, suite opt-in SQL concurrente 11/11 PASS sobre SQL Server 2022, aceptación integral de infraestructura local y base demo certificadas, BCrypt calibrado y preflight oficial certificado con `Certified: true`).
- **Evidencias adjuntas:**
  * Contenedor Docker `oneitb23-sql` verificado (puerto 1433 Up/healthy).
  * Validación integral de infraestructura local y aceptación de servicios: [`./evidencias/INFRASTRUCTURE_ACCEPTANCE_RESULTS.md`](./evidencias/INFRASTRUCTURE_ACCEPTANCE_RESULTS.md) (`scripts/validate-local-infrastructure.ps1` PASS con exit code 0; Redis 7, Mailpit, integración real de infra, regresión de aislamiento de sesión, suites completas y cleanup sin residuos).
    - *Declaración de procedencia del script:* El script ejecutado `scripts/validate-local-infrastructure.ps1` posee hash SHA256 `7FCC83CE6D637D520C90ACB29759DFA91E9C1F4829E25F43B54C6DA55B066511` (modificado en commit `31e59a2` para filtro de exclusión de categorías opt-in y bucle acotado de liberación de puertos). Se declara formalmente como herramienta de soporte diferenciada del árbol inmutable del código candidato de producción `37ed3608887f3871a8ca2c555004ab63fd6d1e6a`.
  * Validación de integridad relacional y base demo: [`./evidencias/DEMO_DATABASE_VALIDATION_RESULTS.md`](./evidencias/DEMO_DATABASE_VALIDATION_RESULTS.md) (`scripts/validate-demo-database.ps1` PASS con exit code 0; 0 violaciones relacionales en 10 dimensiones, 6 logins de rol, smokes de 8 dominios GraphQL, upload y cleanup).
  * Suite opt-in de concurrencia SQL (`GOB12SqlConcurrency`) ejecutada con **11/11 PASS** sobre SQL Server 2022 ([`./evidencias/SQL_CONCURRENCY_RESULTS.md`](./evidencias/SQL_CONCURRENCY_RESULTS.md); ejecutada sobre árbol limpio en HEAD `a62c4e3`, código idéntico a `37ed360`).
  * Calibración BCrypt (`GOB15BcryptBenchmark`) con dictamen `PASS_SCREENING` ([`./evidencias/bcrypt-report.json`](./evidencias/bcrypt-report.json)).
  * Verificador `Test-DefenseDemoReadiness.ps1` ejecutado en 478 ms con 10/10 pilares en PASS.
  * Preflight oficial certificado: [`./evidencias/PREFLIGHT_CERTIFIED_91d57f9.json`](./evidencias/PREFLIGHT_CERTIFIED_91d57f9.json).

### CF-04: Recorrido Guiado por Roles (Seis Roles Institucionales)
- **Estado:** `[CERRADO / CERTIFICADO]` (Recorrido manual y visual en vivo de los seis roles institucionales completado con **30/31 casos en PASS** y 1 observación de runtime solventada tras reinicio del daemon Kestrel con binario fresco).
- **Evidencias adjuntas:**
  * Acta formal de auditoría de roles: [`./evidencias/CF04_ROLE_WALKTHROUGH.md`](./evidencias/CF04_ROLE_WALKTHROUGH.md).
  * 0 errores no controlados de JavaScript en DevTools / 0 UUIDs de GlobalErrorBoundary / 0 respuestas HTTP 500.
  * Accesibilidad WCAG 2.1 AA verificada: foco confinado en modales y atajo `Escape` determinístico en modales de publicación, silenciamiento (`SilenceUserModal`), razón de moderación (`ModerationReasonModal`), ofertas laborales y visor de CV ATS con retorno al disparador.
  * Daemon Kestrel reiniciado con binario compilado y query `moderationAudits` validada con HTTP 200 para rol Moderador.

### CF-05: Validación Realtime y Aislamiento Multi-Sesión
- **Estado:** `[CERRADO / CERTIFICADO / RATIFICADO]` (Transporte WebSocket real, entrega en vivo, relectura de persistencia en base de datos de `isRead = true`, reconexión natural en 2316 ms `>= 1300 ms`, 4 controles negativos validados en PASS; y recorrido UI multi-sesión en vivo acreditado al 100% PASS mediante navegador con contextos aislados, ratificado formalmente el 16/11/2026 por el Auditor Principal Astra en `RATIFICACION_CF05_2026-11-16.md`).
- **Evidencias adjuntas:**
  * Dictamen formal de ratificación (16/11/2026): emitido externamente en Canal 1 (`6.2 Astra`, archivo de sesión `RATIFICACION_CF05_2026-11-16.md`, no versionado en `docs/audit/ratificaciones/`; dictamen `APROBADO CON OBSERVACIONES` para alcance académico local, referenciado en [`./evidencias/CF05_UI_WALKTHROUGH.md`](./evidencias/CF05_UI_WALKTHROUGH.md) y [`../project_docs/ROADMAP.md`](../project_docs/ROADMAP.md)).
  * Acta formal de validación realtime (Transporte): [`./evidencias/CF05_REALTIME_VALIDATION.md`](./evidencias/CF05_REALTIME_VALIDATION.md).
  * Acta formal de recorrido UI multi-sesión en vivo: [`./evidencias/CF05_UI_WALKTHROUGH.md`](./evidencias/CF05_UI_WALKTHROUGH.md) (UI-01 a UI-05 en 100% PASS; aserciones DOM estrictas, ciclo determinístico de badges 5->6->4, reconexión CDP en 591 ms sin recarga de página, cambio de cuenta en SPA limpia sin reload y delimitación de InMemoryCache).
  * Evidencia literal de máquina UI (Chrome Headless CDP): [`./evidencias/CF05_UI_AUTOMATED_RUNNER_OUTPUT.md`](./evidencias/CF05_UI_AUTOMATED_RUNNER_OUTPUT.md) (`scripts/run-cf05-ui-live-validation.ps1` y `scripts/verify-cf05-ui-live.mjs` con salida 0 / 100% PASS, selector real verificado `form.flex.flex-col` con `h1: Iniciar Sesión`, y timestamps de reloj de máquina en vivo).
  * Capturas binarias de pantalla en disco: [`./screenshots/`](./screenshots/) (capturas PNG generadas en runtime para UI-01 a UI-05: feed incrementado, chat renderizado, reconexión y logout).
  * Registro original y traza de recorrido UI: [`./evidencias/CF05_UI_WALKTHROUGH_TRACE.md`](./evidencias/CF05_UI_WALKTHROUGH_TRACE.md) (registro protocolar estructurado y trazable).
  * Traza cronológica y metodológica detallada: [`./evidencias/CF05_REALTIME_TRACE.md`](./evidencias/CF05_REALTIME_TRACE.md).
  * Salida literal del runner unmocked y controles negativos: [`./evidencias/CF05_LIVE_RUNNER_OUTPUT.md`](./evidencias/CF05_LIVE_RUNNER_OUTPUT.md) (`scripts/run-cf05-live-validation.ps1` y `scripts/verify-cf05-realtime-live.mjs` con `graphql-ws` v5.16.0 sin mock, aserciones estrictas, salida 0 en la corrida principal y salida 1 en los 4 controles negativos).
  * Métricas del último pendiente resuelto (UI-03 Badge Hardening):
    - Baseline de Profesor (B) en `/feed` asentado esperando hidratación completa de contactos: 5 no leídos (1 del interlocutor Estudiante + 4 de otros contactos de demo).
    - Mensaje reactivo único (ID `64a98c62-ce6e-408b-9967-9905b2761178`): sube de 5 a 6 en el badge del feed (`exactIncrement = 1`).
    - En `/chat`, hilo de conversación previo a la apertura: 2 no leídos (1 inicial + 1 reactivo).
    - Apertura del hilo: mensaje único renderizado en DOM, badge de conversación reseteado determinísticamente a 0.
    - Preservación de otros contactos: contador global del navbar pasa a 4 (igual a los 4 pendientes ajenos preservados, `otherInterlocutorsPreserved: true`).
  * Aislamiento de topic verificado sin fuga observada en los casos ejecutados hacia terceros observadores (Sesión C / Moderador recibió 0 tramas; `leaksDetected: 0`, DOM de C con 0 residuos).
  * Handshake WebSocket validado en 60 ms en vivo, entrega reactiva inmediata sin recarga de página, marcado de conversación persistido y re-leído en DB (`isRead = true`), reconexión automática tras terminación forzada de socket (`client.terminate()`, código 4499) en 2316 ms (verificada `>= 1300 ms`), entrega de segundo mensaje post-reconexión y resolución de identidad de Sesión C por token.
  * Falsabilidad del checker demostrada mediante 4 controles negativos deliberados (`id-mismatch`, `leak-to-c`, `observer-error`, `short-wait`), bloqueando con código 1.
  * Inspección programática de InMemoryCache: `window.__APOLLO_CLIENT__` verificado en runtime como objeto (`hasExtract: true`), 111 claves extraídas en la caché normalizada tras el reemplazo de sesión, 0 residuos de sesión previa (búsqueda de datos del estudiante y mensajes confidenciales de la prueba en `false`), certificando la purga efectiva de memoria tras `client.clearStore()`, con respaldo unitario complementario en `FrontEnd/OneItb-FE/src/context/sessionTabs.adversarial.test.jsx` (5/5 PASS).
    - *Salvedad explícita:* La inspección demuestra ausencia de los residuos concretos buscados en esa ejecución evaluada, no una garantía universal matemática de ausencia de toda PII.
  * Suites de respaldo automatizadas en PASS: 22 pruebas (19 en frontend: `privateChatRecovery.gob12.test.jsx` 6/6, `FrontEnd/OneItb-FE/src/context/sessionTabs.adversarial.test.jsx` 5/5, `chatRealtime.adversarial.test.jsx` 8/8; y 3 en backend: `PrivateMessageTopicAdversarialTests.cs` 3/3). Conforme a la Constitución §IX, estas 22 pruebas forman parte integral de la línea base canónica de 785 pruebas, no de un baseline paralelo.

### CF-06: Manifiesto Consolidado y Congelamiento del Candidato
- **Estado:** `[CONSOLIDADO DOCUMENTALMENTE / TAG VERIFICADO]` (Evidencias, suites y ratificación consolidadas; tag local `v1.0.0-rc` registrado sobre `d806822` y publicación en remoto `origin` acreditada en objeto `9faddd9` bajo ratificación formal, conservando la salvedad de conectividad directa de Codex).
- **Dictamen:** Se formaliza este manifiesto consolidado vinculando con rigor documental las métricas, suites, salidas y salvedades del Release Candidate.
  * **Corte Histórico Tag `v1.0.0-rc`:** El objeto tag anotado (`9faddd97...`) se encuentra registrado localmente sobre `d806822102eb7eec7542318c3d134eadadd390ea` anclado a código candidato `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` (785 pruebas core certificadas). La evidencia remota aportada por AGY (`git ls-remote --tags origin v1.0.0-rc`) acredita la existencia del objeto `9faddd9` en `origin` coincidente con el tag local, ratificado formalmente por Astra en `ratificaciones/RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md` con la salvedad de que la consulta remota directa de Codex quedó impedida por conectividad a GitHub.
  * **Revisión Intermedia (`6cd5295`) y Corte Vigente (`305fe2b`/`55156ca`):** `6cd5295` incorporó `UserAvatar` (803 core). El corte certificado vigente (`305fe2b`, archivado en `55156ca`) añade hardening GraphQL (`d715598`) y cierre modular `A1–A3` / `OBS-02` (`8952144`), alcanzando **`837/837` core** (`417` xUnit + `420` Vitest en `72` suites) + **`11/11` SQL** sobre el mismo SHA limpio (`evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json` y `evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md`).
  * **Arbitraje Spec 229 (Backend):** Conforme al dictamen del Auditor Principal del 17/11/2026, se difiere formalmente el refactor opcional de composición de correo en `Mutation.cs` como deuda técnica menor post-defensa para no alterar el contenedor DI de .NET en vísperas de la entrega, sin que ello impida futuras correcciones necesarias de backend ante defectos reales.
  * **Programa Modular de Claridad de Código (`Specs 230–243`, 2026-12-08, Constitución `v2.2.0` Principio XI):** Ejecutado y cerrado al 100 % en rama dedicada `feature/2026-12-08-code-clarity-final-polish` sobre `847f36c` (`312/312` archivos productivos auditados: `162` BE + `150` FE; `216` documentados con `1.216` comentarios de flujo `<= 110` chars, `96` declarativos excluidos, `0` cambios funcionales y `0` drift EF Core). Recertificado same-SHA sobre árbol limpio `c629460` (`evidencias/PREFLIGHT_CERTIFIED_SPEC243_2026-12-08.json` `9/9` PASS `837/837` core + `evidencias/SQL_CONCURRENCY_SPEC243_2026-12-08.md` `11/11` SQL PASS) y ratificado **`APROBADO`** en `ratificaciones/RATIFICACION_FINAL_SPEC243_2026-12-08.md` (pendiente autorización explícita del titular para merge hacia `release/2026-11-19-etapa-final-code-freeze`).
  * **Corte Documental y Herramientas:** Gobernanza, tooling y paridad de CI consolidados en `88faa50` (Specs 221-227); procedencia editorial y hashes reconciliados en `EXPORT_CHECKLIST.md`.

---

## 5. Delimitación de F05 y Alcance de Demo

- **Hallazgo F05 (Gestión de Comisiones y Calificaciones):**
  * **Estado:** `[ALCANCE DIFERIDO]`. Aceptado por gobernanza como alcance diferido para evolución post-defensa; no como interfaz implementada en frontend.
  * **Backend:** 100% implementado, migrado y probado en xUnit (`SaveSectionGradeAsync`, comisiones, concurrencia optimista `RowVersion` y `ConcurrencyConflict`).
  * **Frontend:** La interfaz actual opera de forma freeze-safe con el alcance de carrera validado institucionalmente (`UserCareer` / `GAP-AUTH-02`). La selección granular por comisión queda formalmente delimitada como alcance diferido para proteger los componentes consolidados bajo Code Freeze sin alterar contratos probados.

---

## 6. Brechas Externas Residuales (Sin Alteración de Código)

- `GAP-AUTH-01`, `GAP-AUTH-02`, `GAP-PRIV-01`: Remediadas en Spec 201 y ratificadas en Delta 4.
- `GAP-FILE-01`: Abierta; descarga estática en `/uploads` sin autorización por objeto (aceptación exclusiva para demo académica local).
- `GAP-INFRA-01`: Abierta; provisión de certificados TLS del destino productivo.
- `GAP-OPS-01`: Abierta; integración con plataforma centralizada de observabilidad cloud.
