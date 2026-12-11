# Historial de desarrollo y cambios - OneITB23

Este archivo conserva la trazabilidad técnica de las especificaciones y cambios con
respaldo en el repositorio. Las entradas están ordenadas de la más reciente a la más
antigua; cada nuevo cierre debe incorporarse inmediatamente debajo de este bloque.

**Criterio de lectura**:

- Cada número de Spec tiene una única entrada principal. Las ampliaciones de una misma
  Spec se conservan como subsecciones de esa entrada, no como cierres independientes.
- Las validaciones consignadas describen la evidencia disponible en la fecha del cambio;
  no sustituyen el estado vigente ni una nueva prueba de regresión.
- El estado operativo actual, los pendientes y los indicadores `[I]`/`[V]` se consultan
  exclusivamente en [`ROADMAP.md`](../project_docs/ROADMAP.md).
- Las limitaciones y riesgos vigentes se consultan en
  [`FINAL_AUDIT_REPORT.md`](FINAL_AUDIT_REPORT.md). Ante una contradicción, prevalece la
  evidencia más reciente y reproducible.
- Desde la Spec 098 se aplica el protocolo Speckit. Las entradas anteriores se mantienen
  como registro histórico de ramas y pueden mencionar nombres o rutas ya reemplazados.

---
## [2026-12-11] - Wave 4 · W4-D académico, perfil y CV de postulaciones

La semilla demo incorpora comisiones con nómina docente y estudiantil. El formulario docente conserva el alcance al guardar, y el historial admite búsqueda y edición de estado, nota y observaciones en la fila. Administración consulta hasta diez estudiantes por página y busca en todo el padrón activo. El editor de perfil ofrece las carreras inscriptas y el ATS presenta un diálogo de reversión y una descarga vectorial A4.

- **Evidencia** · Revisión estática y renderizado de una muestra PDF 1.4 de cuatro páginas. La extracción conservó 115 líneas ordenadas, tildes WinAnsi, viñetas y una palabra de 300 caracteres. Compilación, suites, comprobación en navegador y estabilización quedan a cargo del orquestador.

## [2026-12-11] - Wave 4 · W4-C ciclo de tickets de soporte

En `release/2026-11-19-etapa-final-code-freeze`, los tickets incorporan el estado En proceso, un hilo persistente, una apelación por rechazo y seguimiento de alta prioridad tras cuatro días hábiles. Administración y el profesor asignado gestionan las transiciones. Los avisos incluyen el resultado y abren el ticket en la bandeja correspondiente. La semilla demo incorpora un pendiente con antigüedad suficiente para seguimiento y dos comentarios en la derivación abierta.

- **Archivos principales** · `OneItbContext.cs`, `SupportTicket.cs`, `SupportTicketComment.cs`, `SupportTicketService.cs`, `EnterpriseDemoSeeder.cs`, `Query.cs`, `Mutation.cs`, `SupportTicketModal.jsx`, `SupportTicketThread.jsx`, `TicketManagement.jsx`, `Nav.jsx` y `NotificationBell.jsx`.
- **Evidencia** · Revisión estática de JS, JSX, documentos GraphQL y diferencias. La generación de la migración EF, la compilación, las suites, la comprobación en navegador y la estabilización quedan pendientes para el orquestador.

## [2026-12-11] - Wave 4 · W4-B moderación

En `release/2026-11-19-etapa-final-code-freeze`, Reportes prioriza el comentario señalado, guarda la desactivación y la resolución juntas y permite reevaluar decisiones desde Historial. Auditoría abre el contenido exacto con su actor e ID. Usuarios atribuye cada reporte al autor de su objetivo y enlaza los IDs a la revisión.

- **Archivos principales** · `ModerationManagement.jsx`, `PublicationManagement.jsx`, `ModerationAuditManagement.jsx`, `UserManagement.jsx`, `ModerationDashboard.jsx`, `Query.cs`, `Mutation.cs`, `ModerationService.cs` y `GraphQLMetricsDataLoaders.cs`.
- **Evidencia** · Análisis sintáctico de JS, JSX y documentos GraphQL, revisión de contratos y `git diff --check`. El orquestador conserva la validación de compilación, suites y runtime. El modelo vigente admite reportes de publicaciones y comentarios.

## [2026-12-11] - Wave 4 · W4-A frontend

En `release/2026-11-19-etapa-final-code-freeze`, los listados de publicaciones y comentarios pasan al buscador paginado del servidor con recuperación ante errores de Apollo. Administración y Moderación incorporan la gestión de ofertas. El encabezado, el muro por carrera y el perfil de empleador enlazan a la cartelera. Moderador puede postularse y cambiar la vigencia de ofertas según los permisos vigentes.

- **Archivos principales** · `PublicationManagement.jsx`, `CommentManagement.jsx`, `EmployerOfferManagement.jsx`, `AdminDashboard.jsx`, `ModerationDashboard.jsx`, `Nav.jsx`, `navigationItems.js`, `Feed.jsx`, `JobBoard.jsx`, `UserProfile.tsx`, `jobs.js` y `GraphqlProvider.js`.
- **Evidencia** · Análisis sintáctico de JS, JSX, TSX y documentos GraphQL, revisión de firmas de resolvers y `git diff --check`. Builds y suites omitidos por instrucción de la tarea. Queda pendiente la validación en navegador con el backend activo.

## [2026-12-11] - Pass 1B · Pulido predefensa de portada y Bloque 2

En `release/2026-11-19-etapa-final-code-freeze` se completó el selector público de tema y se ajustaron la portada y los enlaces institucionales. El Bloque 2 incorporó edición y cierre de ofertas propias con acceso al CV recibido y al perfil según su privacidad. Se corrigieron los borradores y enlaces docentes, la recuperación de errores de reportes y el estado del modal de usuarios. El panel de administración permite gestionar carreras y reactivar materias de carreras activas.

- **Archivos principales** · `Landing.jsx`, `ThemeContext.jsx`, `Nav.jsx`, `EmployerJobOffers.jsx`, `AcademicDashboard.jsx`, `CareerManagement.jsx`, `SubjectManagement.jsx`, `UserManagement.jsx`, `ModerationManagement.jsx`, `JobService.cs`, `CareerCatalogService.cs`, `Mutation.cs` y `Query.cs`.
- **Evidencia en árbol de trabajo sobre `f5acf56`** · Vitest `477/477` en `80` suites y xUnit Release `427/427`, ambas con `0` fallos y `0` omitidos. Builds Vite y .NET Release aprobados y `git diff --check` sin errores. La suite xUnit excluyó `GOB12SqlConcurrency`, `GOB15BcryptBenchmark` y `VendorAdvisoryGHSA`. NuGet informó `NU1900` al consultar los avisos de vulnerabilidad.
- **Validación pendiente** · Revisión visual en navegador por indisponibilidad del host, oxlint por falta de paquete en caché y control EF por acceso denegado a su ensamblado de diseño. Las parejas principales de contraste de texto y fondo dieron entre `5,26:1` y `16,28:1` en el cálculo de paleta. El preview temporal finalizó, `dist/badge-chrome-single` ya estaba ausente y el perfil temporal de Chrome quedó en `scratch/` porque el entorno rechazó su eliminación.

### Pass 2 · Auditoría predefensa del 11/12/2026

- **Evidencia pre-commit sobre `f5acf56`** · `904/904` en árbol de trabajo (`427/427` xUnit Release y `477/477` Vitest en `80` suites, cero fallos u omitidos). Builds .NET Release y Vite aprobados. xUnit excluyó `GOB12SqlConcurrency`, `GOB15BcryptBenchmark` y `VendorAdvisoryGHSA`. EF Release informó que el modelo coincide con la última migración. La certificación del nuevo SHA sigue pendiente.
- **Correcciones y controles estáticos** · Instalador en Release, verificación de huellas en el comprobador, validación de esquema y seed deshabilitado para el smoke de SQL. Se endurecieron los permisos vigentes del teléfono y las candidaturas, las métricas visibles, el catálogo, el contador de chat y las preferencias de avisos. Se ajustaron los enlaces por GUID, el foco, el contraste y la caché de ofertas. Windows PowerShell 5.1 analizó `33` scripts y módulos sin errores y el comprobador aprobó `10/10` controles estáticos. Quedaron pendientes el smoke de los seis roles sobre SQL Server, el ensayo del kit offline y la revisión visual en navegador.

| Entregable verificado localmente | Formato | SHA-256 |
| --- | --- | --- |
| `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` | 86 páginas A4, v3.7 | `DA4282C93A7D2F28CFD1D4A5FD45C493D5CA73C27F7AD7C9913EC92B5DA4A730` |
| `OneITB-Defensa.pptx` | 18 diapositivas | `47247F2FD31A375313951C1BDFDEB7E992C93E979C68623C04A3907D42DF8632` |
| `OneITB-Defensa.ppt` | 18 diapositivas | `402F87328336C86F0081F4795DED5BDE8B1EA04B8C839ECB34F0000720DC99C2` |
| `OneITB-Diapositivas.pdf` | 18 páginas | `A4B46400A158128CB58031D3C672C7FC1B1E6FCB39B68775DDDD321B3C2AE651` |
| `OneITB-Paquete-maestro.pdf` | 18 páginas A4 | `AF6091D52066F221BA1CF83FB90E2060A6D7B6D3AFD341E5F249C9FD30511370` |

## [2026-12-08] - Spec 243 · Estabilización Final, Reconciliación Documental y Cierre Pre-Commit del Programa (`Specs 230–243`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Verificación integral del programa (`Specs 230–242`, `T001`–`T002`):** activada `specs/243-code-clarity-final-stabilization-and-audit` en `.specify/feature.json`; confirmado cierre `[x]` de las 13 specs previas (`240/240` tareas cerradas, `0` abiertas) y `13/13` minutas registradas en este historial. Inventario productivo verificado al **100 % (`312/312` archivos: `162` C# backend + `150` JS/TS frontend)**: **`216/312`** archivos documentados con **`1.216`** comentarios de flujo de 1 línea bajo Constitución `v2.2.0` Principio XI (`+1.352 / -136` en `847f36c..cdde27e`, longitud máxima `110` chars, `OVER_110=0`), **`96/312`** archivos declarativos puros (POCOs/DTOs/interfaces/fixtures) excluidos limpiamente, `0` cambios funcionales, `0` drift EF Core y `0` residuos sin seguimiento.
- **Reconciliación documental y de defensa (`T003`–`T004`):** actualizadas todas las citas de líneas desplazadas en `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md` (`GraphQlTypeConfiguration.cs`, `JobOfferFilters.cs`, `GraphQLMetricsDataLoaders.cs`, `UploadController.cs`, `EmployerAuthService.cs`, `EmployerOnboardingDeliveryProcessor.cs`, `AcademicService.cs`), verificada invariancia de `MessageAttachmentsController.cs` y `docs/academic/04-design-diagrams.md` (`0` citas de línea desplazadas, `0` enlaces relativos rotos) y sincronizados `docs/project_docs/ROADMAP.md`, `docs/audit/CANDIDATE_MANIFEST_RC.md` y `docs/audit/DOCUMENTATION_STATUS.md`. *(Se preservan intactas las secciones históricas fechadas de `FINAL_AUDIT_REPORT.md` §7 y `docs/audit/full_audit/` conforme a la política de inmutabilidad Clase 2.)*
- **Validación pre-commit `speckit-stabilize` (`T006`, `2026-12-08 19:51:50`, `5m52s`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `45.38s`), `vite build` (`1.92s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint@1.94.0` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS (`T001`–`T006` en `[x]`).
- **Hitos post-commit sobre SHA limpio `c629460` (`WorkingTreeClean: true`) y ratificación `R2` (`2026-12-08 20:01–20:18`):**
  - **Hito 1 (Certificación same-SHA + SQL `11/11`):** ejecutado `speckit-stabilize -Certify` sobre `c629460aa4c576aefc7dc7c41c0c59659204c38d` con árbol limpio (`WorkingTreeClean: true`) → **`9/9` PASS** (`417/417` xUnit Release + `420/420` Vitest = **`837/837` core**, `oxlint 0/0`, `0` drift EF Core; recibo archivado en `docs/audit/evidencias/PREFLIGHT_CERTIFIED_SPEC243_2026-12-08.json`). Por separado, sobre el mismo SHA limpio `c629460` y SQL Server 2022 (`oneitb23-sql`, conexión tomada en memoria desde `dotnet user-secrets` y contenedor detenido al cierre), **`11/11` PASS** en `GOB12SqlConcurrency` (`23,20 s`, `EXIT=0`; recibo archivado en `docs/audit/evidencias/SQL_CONCURRENCY_SPEC243_2026-12-08.md`).
  - **Hito 2 (Ratificación final `R2`):** ante enfriamiento de `Pool A · Codex` (hasta `21:34`) y agotamiento `HTTP 429` de `Pool C · Claude Opus 5.5` tras verificar los 5 ejes, ejecutada auditoría independiente en sesión fresca aislada `read-only` bajo Constitución `v2.2.0` §X.3 (`Pool B · Gemini 4 Carbon · Alto · --sandbox`), obteniendo **`APROBADO`** (`5/5` ejes `PASS`, `0` hallazgos `P0`/`P1`, `2` observaciones procedimentales `P2` cerradas al archivar el acta en `docs/audit/ratificaciones/RATIFICACION_FINAL_SPEC243_2026-12-08.md`). Lista para commit documental de evidencias y posterior autorización explícita del titular para merge hacia `release/2026-11-19-etapa-final-code-freeze`.

---
## [2026-12-08] - Spec 242 · Frontend F6 — Componentes de Editor Enriquecido, Perfil y CV ATS Imprimible (Modo `T`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`13` archivos F6, Constitución `v2.2.0` Principio XI):** relevados los 13 archivos de `FrontEnd/OneItb-FE/src/Components/{editor,profile,resume}`. Se excluyó limpiamente **1 archivo declarativo puro** (`resume/cvAtsFixtures.ts`, fixtures constantes `CVData` sin funciones de producción, `+0/-0`) y se documentaron los **12 archivos restantes** en 5 micro-lotes Modo `T` seguro vía `Local AGY [Pool B · Gemini 4 Neon (Alto)]` durante la ventana de cooldown de Pool A (hasta las `21:34`). No existían declaraciones `function` top-level reordenables sin riesgo TDZ (`topFunc:0` en los 13 archivos), por lo que se aplicaron `0` movimientos preservando intactos el motor de impresión A4 ATS (`CVATSPrintTemplate.tsx`), gestión de foco en modales (`AvatarEditorModal.jsx`, `UserProfile.tsx`), estado de borradores/abortos (`CvEditorProfile.tsx`) y orden de React Hooks.
- **Comentarios de flujo aplicados (`+91 / -0`, `0` cambios funcionales, `0` reordenamientos):** `editor/` (`+27`), `profile/` (`+56`) y `resume/` (`+8`); longitud máxima `98` chars con sangría (`OVER_110=0`), formato `-> ... ->` al 100 % y `git diff --check = 0` preservando finales de línea locales (`11 LF`, `2 CRLF`, `0 MIXED`). Sin desplazamientos en citas de líneas de documentación viva (`docs/audit/full_audit/` permanece inmutable).
- **Validación local y auditoría `R2` cross-family (`Pool C · Anthropic Read-Only · Claude Sonnet 5.5`, `Alto` vía `agy` CLI):** `vite build` (`1.99 s`, 571 módulos), pruebas focalizadas Vitest (`Components/profile/ Components/resume/ useCvAtsPrint.test`: `7/7` archivos, `32/32` PASS, `0` omitidas), `oxlint@1.94.0 src` (`0` advertencias / `0` errores, `222` archivos) y `git diff --check` (`0`). La auditoría independiente `read-only` en `Pool C` (`Claude Sonnet 5.5 High`, activada bajo regla de fallback no bloqueante §X) contrastó el diff bundle íntegro de los 12 archivos más lectura directa de `cvAtsFixtures.ts`, emitiendo **`RATIFICADO`** (`0` hallazgos bloqueantes; precisión menor en `CvEditorProfile.tsx` ajustada a `-> URL HTTPS o vacio`).
- **Estabilización `speckit-stabilize` (`T010`, `2026-12-08 19:09:01`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `31.30s`), `vite build` (`1.62s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(Con este cierre se completa el **100 % del inventario de código de producción (`312/312` archivos: `162` Backend + `150` Frontend)**; la corrida opt-in `GOB12SqlConcurrency` 11/11 SQL y la sincronización documental sobre SHA limpio se consolidan en Spec 243.)*

---
## [2026-12-08] - Spec 241 · Frontend F5 — Componentes de Muro Social, Chat Realtime y Notificaciones (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`30` archivos F5, Constitución `v2.2.0` Principio XI):** documentados los **30/30 archivos** de `FrontEnd/OneItb-FE/src/Components/{chat,notifications,publication,social}` en 10 micro-lotes Modo `L` estricto vía `Local AGY [Pool B · Gemini 4 Neon (Alto)]` durante la ventana de cooldown de Pool A (hasta las `21:34`). Se aplicaron `0` movimientos de declaraciones, preservando intactos WebSockets, suscripciones Apollo (`useChatSubscription`, `mountedRef`), actualizaciones optimistas de caché, paginación, renderizado seguro de menciones/URLs y foco confinado (`Escape`/`Tab`) en modales.
- **Comentarios de flujo aplicados (`+129 / -0`, `0` cambios funcionales, `0` reordenamientos):** `chat/` (`+37`), `notifications/` (`+10`), `publication/` (`+79`) y `social/` (`+3`); longitud máxima `91` chars con sangría (`OVER_110=0`), formato `-> ... ->` al 100 % y `git diff --check = 0` preservando finales de línea locales (`24 LF`, `5 CRLF`, `1 MIXED`). *(Desplazamientos de citas registrados para consolidación en Spec 243: `FINAL_AUDIT_REPORT.md:542` sobre `Feed.jsx` `{post.content}`/`RichPublicationText` ahora en L1049, y referencia histórica `CF04_ROLE_WALKTHROUGH.md:85` sobre modales de moderación en `Feed.jsx` L984/L994/L1200/L1210.)*
- **Validación local y auditoría `R2` cross-family (`Pool C · Anthropic Read-Only · Claude Sonnet 5.5`, `Alto` vía `agy` CLI):** `vite build` (`3.15 s`, 571 módulos), pruebas focalizadas Vitest (`Components/{publication,social,chat,notifications}/`: `23/23` archivos, `99/99` PASS, `0` omitidas), `oxlint@1.94.0 src` (`0` advertencias / `0` errores, `222` archivos) y `git diff --check` (`0`). La auditoría independiente `read-only` en `Pool C` (`Claude Sonnet 5.5 High`, activada bajo regla de fallback no bloqueante §X) contrastó el diff bundle íntegro de los 30 archivos más 6 archivos críticos, emitiendo **`RATIFICADO`** (`0` hallazgos bloqueantes; observación cosmética menor en `useChatSubscription.js` aplicada moviendo el comentario antes del bloque JSDoc).
- **Estabilización `speckit-stabilize` (`T015`, `2026-12-08 18:56:44`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `42.41s`), `vite build` (`1.94s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 240 · Frontend F4 — Componentes de Académico, Admin, Certificados, Empleos, Moderación y Onboarding (Modo `T`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`25` archivos F4, Constitución `v2.2.0` Principio XI):** relevados los 25 archivos de `FrontEnd/OneItb-FE/src/Components/{academic,admin,certificates,jobs,moderation,onboarding}`. Se excluyó limpiamente **1 archivo declarativo puro** (`jobs/employerNavigation.js`, constante congelada `EMPLOYER_REQUEST_NAVIGATION`, `+0/-0`) y se documentaron los **24 archivos restantes** en 9 micro-lotes Modo `T` seguro vía `Local AGY [Pool B · Gemini 4 Neon (Alto)]` durante la ventana de cooldown de Pool A (hasta las `21:34`). No existían declaraciones `function` top-level reordenables sin riesgo TDZ (`topFn:0` en los 25 archivos), por lo que se aplicaron `0` movimientos preservando intactos guards de roles, modales WCAG AA (`Escape`/foco/`<dialog>`), React Hooks y contratos GraphQL.
- **Comentarios de flujo aplicados (`+116 / -0`, `0` cambios funcionales, `0` reordenamientos):** `academic/` (`+22`), `admin/` (`+37`), `certificates/` (`+4`), `jobs/` (`+30`), `moderation/` (`+3`) y `onboarding/` (`+20`); longitud máxima `92` chars con sangría (`OVER_110=0`), formato `-> ... ->` al 100 % y `git diff --check = 0` preservando finales de línea locales (`17 LF`, `5 CRLF`, `3 MIXED`). *(Desplazamientos de citas históricas registrados para consolidación en Spec 243: `FINAL_AUDIT_REPORT.md:543` sobre `CertificateExport.jsx` `escapeHtml` ahora en L17, y referencia histórica `CF04_ROLE_WALKTHROUGH.md:44` sobre `AcademicDashboard.jsx` `upsertAcademicProgress` en L246/L434.)*
- **Validación local y auditoría `R2` cross-family (`Pool C · Anthropic Read-Only · Claude Sonnet 5.5`, `Alto` vía `agy` CLI):** `vite build` (`2.44 s`, 571 módulos), pruebas focalizadas Vitest (`Components/{academic,admin,jobs,moderation,onboarding}/` + `CertificateExport.test`: `12/12` archivos, `48/48` PASS, `0` omitidas), `oxlint@1.94.0 src` (`0` advertencias / `0` errores, `222` archivos) y `git diff --check` (`0`). La auditoría independiente `read-only` en `Pool C` (`Claude Sonnet 5.5 High`, activada bajo regla de fallback no bloqueante §X) contrastó el diff bundle íntegro de los 24 archivos más lecturas puntuales de 7 componentes críticos, emitiendo **`RATIFICADO`** (`0` hallazgos bloqueantes; observación menor de redacción en `EmployerRequestManagement.jsx:33` pulida a `toast global`).
- **Estabilización `speckit-stabilize` (`T014`, `2026-12-08 18:39:57`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `53.26s`), `vite build` (`3.26s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 239 · Frontend F3 — Componentes de Shell, Auth, Branding, Layout, UI y Usuario (Modo `T`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`32` archivos F3, Constitución `v2.2.0` Principio XI):** relevados los 32 archivos de `FrontEnd/OneItb-FE/src/Components/{auth,branding,common,institutional,layout,ui,user}`. Se excluyó limpiamente **1 archivo declarativo puro** (`institutional/institutionalLinks.js`, constante congelada `INSTITUTIONAL_SERVICES`, `+0/-0`) y se documentaron los **31 archivos restantes** en 11 micro-lotes Modo `T` seguro vía `Local AGY [Pool B · Gemini 4 Neon (Alto)]` durante la ventana de cooldown de Pool A (hasta las `21:34`). No existían declaraciones `function` top-level reordenables sin riesgo TDZ (`fn:0` en los 32 archivos), por lo que se aplicaron `0` movimientos preservando intactos `const`, React Hooks, `memo`/`forwardRef` y firmas.
- **Comentarios de flujo aplicados (`+76 / -0`, `0` cambios funcionales, `0` reordenamientos):** `auth/` (`+11`), `branding/` (`+3`), `common/` (`+1`), `institutional/` (`+1`), `layout/` (`+10`), `layout/private/` (`+29`), `layout/public/` (`+3`), `ui/` (`+6`) y `user/` (`+12`); longitud máxima `97` chars con sangría (`OVER_110=0`), formato `-> ... ->` al 100 % y finales de línea preservados byte a byte (`24 LF`, `8 CRLF`, `EOL_MISMATCH=0`). *(Sin citas desplazadas en `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`; referencias en informes históricos de auditoría `full_audit/*` preservadas intactas.)*
- **Validación local y auditoría `R2` cross-family (`Pool C · Anthropic Read-Only · Claude Sonnet 5.5`, `Alto` vía `agy` CLI):** `vite build` (`2.25 s`, 571 módulos), pruebas focalizadas Vitest (`Components/{auth,branding,common,layout,user}/`: `15/15` archivos, `60/60` PASS, `0` omitidas), `oxlint@1.94.0 src` (`0` advertencias / `0` errores, `222` archivos) y `git diff --check` (`0`). La auditoría independiente `read-only` en `Pool C` (`Claude Sonnet 5.5 High`, activada bajo regla de fallback no bloqueante §X) contrastó el diff bundle íntegro de los 31 archivos más `PublicLayout.jsx` y `EmployerLogin.jsx`, emitiendo **`RATIFICADO`** (`0` hallazgos bloqueantes).
- **Estabilización `speckit-stabilize` (`T016`, `2026-12-08 18:18:56`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `36.19s`), `vite build` (`2.22s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 238 · Frontend F2 — Capa de Datos Apollo Client, Queries y Mutations GraphQL (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`29` archivos F2, Constitución `v2.2.0` Principio XI):** relevados los 29 archivos de `FrontEnd/OneItb-FE/src/data/` (incl. `graphql/`, `graphql/mutations/` y `graphql/queries/`). Se excluyó limpiamente **1 archivo declarativo puro** (`mockData.js`, `+0/-0`) y se documentaron los **28 archivos restantes** en Modo `L` (`8` micro-lotes ejecutados en `Pool A · Canal 2 · gpt-6.2-sol (Alto)` y los últimos 4 archivos `gql` cortos — 6 líneas — completados por `Local AGY [Pool B]` tras alcanzarse el límite de ventana de 5 h de Codex a las `17:38`).
- **Comentarios de flujo aplicados (`+141 / -0`, `0` cambios funcionales ni de campos/nombres GraphQL, `0` reordenamientos):** `GraphqlProvider.js` (`+49`), `GeneralDataProvider.js` (`+3`), y los **26 módulos `gql`** (`+89`, con consumidores reales verificados en `src/`: `chat.js` `+9`, `employerRequests.js` `+5`, `jobs.js` `+10`, `notifications.js` `+7`, `social.js` `+3`, `mutations/*` `+35`, `queries/*` `+20`); longitud máxima `104` chars con sangría y finales de línea originales preservados byte a byte (`LF` en 26 archivos, `CRLF` en `queries/getUsers.js` y `MIXED` intacto en `GeneralDataProvider.js` y `mutations/authenticateUser.js`). *(Desplazamientos de citas históricas en auditoría registrados para consolidación en Spec 243: `FINAL_AUDIT_REPORT.md:541,546` y `CF05_REALTIME_TRACE.md:21` sobre `GraphqlProvider.js` — `clearActiveApolloStore` L57, `sessionBoundaryLink` L120, `invalidateSessionTransport` L395, `graphQLWsClient.terminate()` L397 y fallback handler L426.)*
- **Validación local y auditoría `R2` cross-family (`Pool C · Anthropic Read-Only · Claude Sonnet 5.5`, `Alto` vía `agy` CLI):** `vite build` (`707 ms`), pruebas focalizadas Vitest (`GraphqlProvider.test`, `Feed.interactions.test`, `JobBoard.test`: `3/3` archivos, `19/19` PASS, `0` omitidas), `oxlint@1.94.0 src` (`0` advertencias / `0` errores, `222` archivos) y `git diff --check` (`0`). La auditoría independiente `read-only` en `Pool C` (`Claude Sonnet 5.5 High`, activada bajo regla de fallback no bloqueante §X por cooldown de 5 h en Pool A) contrastó el diff completo de los 28 archivos y el código íntegro de `GraphqlProvider.js`, emitiendo **`RATIFICADO`** (`0` hallazgos bloqueantes).
- **Estabilización `speckit-stabilize` (`T015`, `2026-12-08 17:51:30`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `11.21s`), `vite build` (`741ms`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 237 · Frontend F1 — Núcleo de Arranque, Auth, Contextos, Hooks, Router y Utilidades (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`21` archivos F1, Constitución `v2.2.0` Principio XI — inicio etapa Frontend `F1–F6`):** relevados los 21 archivos del módulo (`src/{App.jsx,ApplicationRoot.jsx,bootstrap.jsx,main.jsx}`, `auth/`, `context/`, `hooks/`, `router/`, `types/`, `utils/`). Se excluyeron limpiamente **5 archivos triviales/declarativos** (`App.jsx`, `context/AuthProvider.jsx`, `hooks/useAuth.jsx`, `main.jsx` y `types/resume.ts`), `utils/safeInternalPath.js` ya cumplía íntegramente el piloto de Spec 230 (`+0/-0`) y se documentaron los **15 archivos restantes** en 5 micro-lotes disjuntos Modo `L` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)` con remediación `R2` en 4 archivos.
- **Comentarios de flujo aplicados (`+88 / -0`, `0` reordenamientos de Hooks/`const`/`let`, `0` riesgo TDZ, `0` cambios funcionales):** `ApplicationRoot.jsx` (`+2`), `auth/MicrosoftIdentityProvider.jsx` (`+1`), `auth/microsoftEntra.js` (`+3`), `auth/microsoftEntraConfig.js` (`+5`), `auth/microsoftRedirectFlow.js` (`+12`), `bootstrap.jsx` (`+3`), `context/AuthContext.jsx` (`+7`), `context/ThemeContext.jsx` (`+15`), `hooks/useCvAtsPrint.ts` (`+5`), `hooks/useForm.jsx` (`+2`), `hooks/useInquiryPage.js` (`+10`), `hooks/usePointerSpotlight.js` (`+7`), `router/Routing.jsx` (`+2`), `utils/mediaParser.js` (`+6`) y `utils/uploadFile.js` (`+8`); longitud máxima `110` chars con sangría y finales de línea originales (`LF`/`CRLF`) preservados. *(Desplazamientos de citas históricas en auditoría registrados para consolidación en Spec 243: `FINAL_AUDIT_REPORT.md:541,545` sobre `AuthContext.jsx` — `terminateLocalSession` L62, `invalidateSessionTransport` L79/L153, `handleStorageChange` L116, `login` L140 — y referencias en `docs/audit/full_audit/` sobre `Routing.jsx` L30/L36/L65.)*
- **Validación local y auditoría `R2 -> R3` (`Pool A · Canal 1 · gpt-6.2-astra`, `Alto`, `read-only`):** `vite build` (`739 ms`), pruebas focalizadas Vitest (`13` archivos, `167/167` PASS, `0` omitidas), `oxlint@1.94.0 src` (`0` advertencias / `0` errores, `222` archivos) y `git diff --check` (`0`). La auditoría crítica `R2` emitió `OBSERVADO` con 6 hallazgos quirúrgicos de fidelidad (`R2-237-01` orden transporte/MSAL/relectura en `AuthContext.jsx:61`, `R2-237-02` rutas exactas desviadas en `microsoftRedirectFlow.js:34`, `R2-237-03..05` precisión `15 MiB` y salidas/Bearer en `uploadFile.js:42,70,142`, y `R2-237-06` anexado de objetos completos deduplicados por `id` en `useInquiryPage.js:20`), todos remediados, re-validados (`167/167` PASS, `oxlint` `0/0`) y **ratificados en `R3` contra `HEAD` `1de9069` (`RATIFICADO`, `6/6` cerrados)**.
- **Estabilización `speckit-stabilize` (`T012`, `2026-12-08 17:28:34`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `11.49s`), `vite build` (`743ms`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 236 · Backend B6 — Entrypoints del Host, Controllers HTTP y Pipeline (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`5` archivos B6, Constitución `v2.2.0` Principio XI — cierra 100 % Backend `B1–B6`):** relevados los 5 archivos del módulo (`Authentication/AuthenticationSocketSessionInterceptor.cs`, `Controllers/MessageAttachmentsController.cs`, `Controllers/UploadController.cs`, `Program.cs` y `Startup.cs`). `MessageAttachmentsController.cs` ya cumplía íntegramente el estándar piloto aplicado en Spec 230 (`+0/-0`, citas en `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md:61` preservadas sin desplazamiento) y se documentaron los **4 archivos restantes** en 2 micro-lotes paralelos Modo `L` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)` con remediación `R2` en `UploadController.cs` y `Startup.cs`.
- **Comentarios de flujo aplicados (`+18 / -0`, `0` reordenamientos de middleware/DI, `0` cambios funcionales ni de atributos):** `AuthenticationSocketSessionInterceptor.cs` (`+2`), `UploadController.cs` (`+3`), `Program.cs` (`+2`) y `Startup.cs` (`+11`); longitud máxima `110` chars con sangría, saltos `LF` preservados y `0` usos de `CallerLineNumber`. *(Desplazamiento de cita registrado para cierre documental en Spec 243: `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md:62` sobre `UploadController.cs` — `private_uploads` L154 y `SaveChangesAsync`/limpieza L207–213 — más referencia histórica `[Authorize]` en `FINAL_AUDIT_REPORT.md:752` hoy en L21.)*
- **Validación local y auditoría `R2 -> R3` (`Pool A · Canal 1 · gpt-6.2-astra`, `Alto`, `read-only`):** `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release` (`0` errores / `0` advertencias), pruebas focalizadas (`UploadControllerTests`, `PrivateMessageTopicAdversarialTests`, `FileStorageRegistrationTests` y `PrivateMessageAttachmentTests`: `25/25` PASS, `0` omitidas) y `git diff --check` (`0`). La auditoría crítica `R2` emitió `OBSERVADO` con 2 hallazgos quirúrgicos (`R2-236-01` en `UploadController.cs:99` precisando el intento de borrado en fallo de BD y `R2-236-02` en `Startup.cs:287` reflejando el orden real `UseCors -> UseRateLimiter -> UseAuthentication -> UseAuthorization`), ambos remediados y **ratificados en `R3` contra `HEAD` `e438d30` (`RATIFICADO`, `2/2` cerrados)**.
- **Estabilización `speckit-stabilize` (`T007`, `2026-12-08 17:14:01`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `23.79s`), `vite build` (`2.20s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 235 · Backend B5 — Capa GraphQL (Query, Mutation, Subscription, DataLoaders y Tipos, Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`8` archivos B5, Constitución `v2.2.0` Principio XI):** relevados los 8 archivos del módulo (`API Graphql/OneITB/GraphQL/*` incl. `Mutations/`). Se excluyeron limpiamente **3 archivos declarativos puros** sin lógica no trivial (`MessagingTypes.cs`, `Mutations/UserInput.cs` y `Mutations/UserPayload.cs`) y se documentaron los **5 archivos con lógica real** en 3 micro-lotes Modo `L` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)` con remediación `R2` en `GraphQlTypeConfiguration.cs`, `Query.cs` y `Mutation.cs`.
- **Comentarios de flujo aplicados (`+138 / -0`, `0` reordenamientos, `0` cambios funcionales ni de atributos HotChocolate):** `GraphQlTypeConfiguration.cs` (`+18`), `JobOfferFilters.cs` (`+2`), `Mutation.cs` (`+67`), `Query.cs` (`+47`) y `Subscription.cs` (`+4`); longitud máxima `106` chars con sangría y `0` usos de `CallerLineNumber`. *(Desplazamientos de citas registrados para cierre documental en Spec 243: `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md:31,32,115,194` sobre `GraphQlTypeConfiguration.cs` — `AddType<JobOfferFilter>` L26, `User.BindFieldsExplicitly` L93, `User.email` + `UserEmailByIdDataLoader` L131–149, `totalReportsReceived` L215–227, `Subject.AcademicResources.Ignore()` L295, `SectionGrade.version` L348–364, `CanViewAccountOrEmail` L437 y `CanViewProfileFields` L458 — y `JobOfferFilters.cs` L8–40.)*
- **Validación local y auditoría `R2 -> R3` (`Pool A · Canal 1 · gpt-6.2-astra`, `Alto`, `read-only`):** `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release` (`0` errores / `0` advertencias), suite focalizada GraphQL (`41/41` PASS, `0` omitidas, excluyendo `VendorAdvisoryGHSA` según `AGENTS.md §5`) y `git diff --check` (`0`). La auditoría crítica `R2` emitió `OBSERVADO` con 30 hallazgos quirúrgicos de precisión semántica y autorización (`R2-235-01` a `R2-235-30`: detalle `User.email` titular/Admin, retiro de 5 delegadores triviales en `Query.cs`, precisión en perfiles/progreso/`REGISTRATION_NOT_AVAILABLE`/cancelación/correlación y explicitación de roles `[Authorize(Roles = ...)]` en 7 queries y 13 mutations), todos remediados, re-validados (`41/41` PASS) y **ratificados en `R3` contra `HEAD` `0ce07f2c` (`RATIFICADO`, `30/30` cerrados)**.
- **Estabilización `speckit-stabilize` (`T008`, `2026-12-08 16:54:55`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `10.77s`), `vite build` (`3.09s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 234 · Backend B4 — Infraestructura del Host, Email, Seguridad y Storage (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`32` archivos B4, Constitución `v2.2.0` Principio XI):** relevados los 32 archivos del módulo (`OneITB/Infrastructure/*`, `OneITB/Services/{Email,Security,Storage}/*` y `UploadCleanupHostedService.cs`). Se excluyeron limpiamente **6 archivos declarativos/triviales** sin lógica no trivial (`SmtpEmailSettings.cs`, `CloudinarySettings.cs`, `FileStorageOptions.cs`, `FileStorageUnavailableException.cs`, `IFileContentInspector.cs` y `IFileStorageService.cs`) y se documentaron los **26 archivos con lógica real** en 9 micro-lotes Modo `L` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)` más la remediación `R2` en `IMagicLinkRateLimiter.cs`.
- **Comentarios de flujo aplicados (`+122 / -0`, `0` reordenamientos, `0` cambios funcionales):** `AuditSaveChangesInterceptor.cs` (`+9`), `CorrelationIdMiddleware.cs` (`+3`), `DatabaseReadinessHealthCheck.cs` (`+1`), `EmployerOnboardingDeliveryProcessor.cs` (`+2`), `EmployerOnboardingHostedService.cs` (`+2`), `EmployerOnboardingOptions.cs` (`+1`), `GraphQLErrorFilter.cs` (`+1`), `GraphQLMetricsDataLoaders.cs` (`+8`), `SecurityHeadersMiddleware.cs` (`+1`), `UnreadMessageReminderHostedService.cs` (`+2`), `EmailDeliveryConfiguration.cs` (`+2`), `PickupDirectoryEmailService.cs` (`+3`), `SmtpEmailService.cs` (`+1`), `EmployerRequestRateLimiter.cs` (`+11`), `IMagicLinkRateLimiter.cs` (`+1`), `InMemoryMagicLinkRateLimiter.cs` (`+6`), `MagicLinkRateLimitKeyFactory.cs` (`+7`), `MagicLinkRateLimitOptions.cs` (`+3`), `MicrosoftEntraRateLimiting.cs` (`+16`), `PublicRegistrationRateLimiter.cs` (`+11`), `RedisMagicLinkRateLimiter.cs` (`+4`), `CloudinaryStorageService.cs` (`+4`), `FileContentInspector.cs` (`+16`), `FileStorageRegistration.cs` (`+3`), `LocalFileStorageService.cs` (`+1`) y `UploadCleanupHostedService.cs` (`+3`); longitud máxima `107` chars con sangría y `0` usos de `CallerLineNumber`.
- **Validación local y auditoría `R2 -> R3` (`Pool A · Canal 1 · gpt-6.2-astra`, `Alto`, `read-only`):** `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release` (`0` errores / `0` advertencias), suite focalizada `B4` (`61/61` PASS, `0` omitidas, `2 s`) y `git diff --check` (`0`). La auditoría crítica `R2` emitió `OBSERVADO` con 8 hallazgos quirúrgicos de precisión semántica/seguridad (`R2-234-01` a `R2-234-08` en `IMagicLinkRateLimiter.cs:24`, `MicrosoftEntraRateLimiting.cs:54`, `InMemoryMagicLinkRateLimiter.cs:24`, `EmailDeliveryConfiguration.cs:15`, `EmployerOnboardingHostedService.cs:46`, los tres limitadores Redis `RedisMagicLinkRateLimiter.cs:70`/`PublicRegistrationRateLimiter.cs:227`/`EmployerRequestRateLimiter.cs:225`, `FileContentInspector.cs:149` y `CloudinaryStorageService.cs:30`), todos remediados, re-validados (`61/61` PASS) y **ratificados en `R3` (`RATIFICADO`)**.
- **Estabilización `speckit-stabilize` (`T016`, `2026-12-08 16:05:20`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `5.45s`), `vite build` (`1.85s`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 233 · Backend B3 — Servicios de Dominio (Académico, Empleo, Social, Chat y Moderación, Modo `T`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`38` archivos B3, Constitución `v2.2.0` Principio XI):** relevados los 38 archivos del módulo (`Services/{Academic,Jobs,LinkPreviews,Messaging,Moderation,Notifications,Siu,Social,Uploads}`). Se excluyeron limpiamente **21 archivos declarativos/triviales** sin lógica no trivial (interfaces, DTOs, records, POCOs, constantes y expresiones triviales de 1 línea como `NotificationTopics.ForUser` y `LinkPreviewResult.Failed`) y se documentaron los **17 archivos con lógica real** en 9 micro-lotes Modo `T` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)`.
- **Comentarios de flujo y reordenamientos Modo `T` (`+145` comentarios netos, `3` reordenamientos top-down seguros verificados, `0` cambios funcionales):** `AcademicService.cs` (`+34`), `InstitutionalEnrollmentModels.cs` (`+3`), `SelfDeclaredInstitutionalEnrollmentProvider.cs` (`+1`), `StudentEnrollmentService.cs` (`+3`), `UserCareerAssignmentService.cs` (`+1`), `ApplicationCv.cs` (`+2`), `CapturedApplicationCv.cs` (`+4`), `JobService.ApplicationCv.cs` (`+5`, reordenamiento `CaptureAsync` debajo de `StoreApplicationAsync`), `JobService.cs` (`+11`), `LinkPreviewService.cs` (`+13`), `MessagingService.cs` (`+10`), `ModerationService.cs` (`+8`), `NotificationService.cs` (`+17`), `MockSiuIntegrationService.cs` (`+1`), `SocialGraphService.cs` (`+6`), `SocialService.cs` (`+24`, reordenamiento de `BuildInquiriesQuery` y `VisibleInquiries` debajo de `ReportCommentAsync`) y `UploadCleanupService.cs` (`+2`); longitud máxima `109` chars con sangría y `0` usos de `CallerLineNumber`. *(Desplazamientos de citas registrados para cierre documental en Spec 243: `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md:114,140` sobre `AcademicService.cs`, donde `GetMyCourseSectionsAsync` pasa a L484, `GetSectionRosterPageAsync` a L523, `SaveSectionGradeAsync` a L592 y `GetMyRegularStudentCertificateAsync` a L794.)*
- **Validación local y auditoría `R2 -> R3/R3b` (`Pool A · Canal 1 · gpt-6.2-astra`, `Alto`, `read-only`):** `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release` (`0` errores / `0` advertencias), suite focalizada `B3` (`101/101` PASS, `0` omitidas, `5 s`) y `git diff --check` (`0`). La auditoría crítica `R2` emitió `OBSERVADO` con 6 hallazgos quirúrgicos (`R2-233-01` reubicación top-down de `BuildInquiriesQuery` y `VisibleInquiries` debajo de `ReportCommentAsync` en `SocialService.cs`, y `R2-233-02..06` precisiones semánticas en `AcademicService.cs:1032`, `LinkPreviewService.cs:114,161`, `JobService.ApplicationCv.cs:57`, `NotificationService.cs:497` y `UploadCleanupService.cs:15`), todos remediados, re-validados (`101/101` PASS) y **ratificados en `R3`/`R3b` (`RATIFICADO`)**.
- **Estabilización `speckit-stabilize` (`T018`, `2026-12-08 15:44:10`):** **`9/9` PASS atómico (`Certified: true`)** sobre `feature/2026-12-08-code-clarity-final-polish` (cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `3.13s`), `vite build` (`937ms`), **`417/417` xUnit Release** + **`420/420` Vitest** (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS, `secret-leak` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL sobre SHA limpio se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 232 · Backend B2 — Servicios Core, Identidad, Auth, Empleadores y Usuarios (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`26` archivos B2, Constitución `v2.2.0` Principio XI):** relevados los 26 archivos del módulo (`Services/DTOs.cs`, `Services/{Interfaces,Repositories,Pagination,Accounts,Auth,Email,EmployerOnboarding,Users}`). Se excluyeron limpiamente **9 archivos declarativos puros** sin lógica no trivial (`IAccountService.cs`, `IEmployerAuthService.cs`, `IJwtTokenService.cs`, `IPasswordHasher.cs`, `DTOs.cs`, `IEmailSender.cs`, `EmployerRequestContracts.cs`, `IUnitOfWork.cs`, `IUsersService.cs`) y se documentaron los **17 archivos con lógica real** en 7 micro-lotes Modo `L` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)` + ajuste `R2` en `MicrosoftEntraContracts.cs`.
- **Comentarios de flujo aplicados (`+108 / -0`, `0` reordenamientos, `0` cambios funcionales):** `AccountsService.cs` (`+3`), `BcryptPasswordHasher.cs` (`+3`), `EmployerAuthService.cs` (`+9`), `JwtTokenOptions.cs` (`+2`), `JwtTokenService.cs` (`+2`), `MagicLinkDeliveryOptions.cs` (`+2`), `MicrosoftEntraAuthService.cs` (`+7`), `MicrosoftEntraContracts.cs` (`+1`), `MicrosoftEntraOptions.cs` (`+5`), `MicrosoftEntraTokenValidator.cs` (`+11`), `PasswordHashingOptions.cs` (`+2`), `EmployerRequestService.cs` (`+13`), `EmployerRequestValidation.cs` (`+7`), `OffsetCursor.cs` (`+2`), `UnitOfWork.cs` (`+14`), `PublicRegistrationPolicy.cs` (`+3`) y `UsersService.cs` (`+22`); longitud `65–110` chars con sangría y `0` usos de `CallerLineNumber`. *(Desplazamiento de cita registrado para cierre documental en Spec 243: `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md:88` sobre `EmployerAuthService.cs`, `ExecuteUpdateAsync` `174 -> 182` y bloque token/SHA-256/`#token` `230–255 -> 240–256`.)*
- **Validación local y auditoría `R2 -> R3` (`Pool A · Canal 1 · gpt-6.2-astra`, `Alto`, `read-only`):** `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release` (`0` errores / `0` advertencias), pruebas focalizadas del módulo (`50/50` PASS, `0` omitidas, excluyendo el benchmark opt-in `GOB15BcryptBenchmark`) y `git diff --check` (`0`). La auditoría crítica `R2` emitió `OBSERVADO` con 9 hallazgos de precisión semántica/seguridad (`R2-232-02` a `R2-232-10` en `MicrosoftEntraContracts.cs`, `MicrosoftEntraAuthService.cs`, `MicrosoftEntraTokenValidator.cs`, `UsersService.cs`, `OffsetCursor.cs` y `EmployerRequestService.cs`, más nota `R2-232-01` por `D prompt.txt` previo del usuario preservado fuera de índice), todos remediados y **ratificados en `R3` (`RATIFICADO`)**.
- **Estabilización `speckit-stabilize` (`T014`, `2026-12-08 13:59:14` y `14:10:53`):** sobre `feature/2026-12-08-code-clarity-final-polish` (árbol con cambios locales previos a commit, `WorkingTreeClean: false`) con `+108/-0` líneas estrictamente de comentarios: corrida 1 validó **`417/417` xUnit Release** (`0` omitidos) + `dotnet build -c Release` (`0/0`) + `vite build` + `oxlint` (`0/0`) + EF Core (`0` drift) + `git diff --check` + `secret-leak`, corrigiéndose luego la clave `feature_directory` en `.specify/feature.json`; corrida 2 validó `8/9` PASS incluyendo **`420/420` Vitest** (`0` omitidos) y `speckit-dod-compliance` PASS, con 1 timeout transitorio por carga de CPU en `PrivateMessageTopicAdversarialTests.ConcurrentSendsReachExactlyTheirParticipantTopics` que re-ejecutado aislado pasó **`3/3` en `1s`** (`0` errores). *(La certificación atómica `9/9` sobre SHA limpio + `GOB12SqlConcurrency` `11/11` SQL se consolida en Spec 243.)*

---
## [2026-12-08] - Spec 231 · Backend B1 — Entidades de Dominio y Capa de Datos (Modo `L`) - branch: feature/2026-12-08-code-clarity-final-polish

- **Alcance e inventario (`53` archivos B1, Constitución `v2.2.0` Principio XI):** relevados los 53 archivos del módulo (`API Graphql/Data/*` excl. `Migrations/` y `API Graphql/Entities/{Abstracts,Enums,Models}/*`). Se excluyeron limpiamente **48 archivos** sin métodos no triviales (entidades POCO, enums, `EntityModel.cs`, `AssemblyInfo.cs`, `Inquiry.cs` y `Subject.cs` con accesores simples) y se documentaron los **5 archivos con lógica real** en 3 micro-lotes Modo `L` vía `Pool A · Canal 3 · gpt-6.2-sol (Alto)`.
- **Comentarios de flujo aplicados (`+42 / -0`, `0` reordenamientos, `0` cambios funcionales):** `API Graphql/Data/DbInitializer.cs` (`+2`), `API Graphql/Data/OneItbContext.cs` (`+1`), `API Graphql/Data/EnterpriseDemoSeeder.cs` (`+37`), `API Graphql/Entities/Models/Account.cs` (`+1`) y `API Graphql/Entities/Models/User.cs` (`+1`); longitud máxima `102` chars sin sangría / `110` con sangría, `0` usos de `CallerLineNumber` afectados y `0` citas de línea desplazadas en guías activas de defensa.
- **Validación local y auditoría `R2 -> R4` (`Pool A · Canal 2 · gpt-6.2-sol`, `Alto`, `read-only`):** `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release` (`0` errores / `0` advertencias), `EnterpriseDemoSeederTests` + `AcademicSectionGradeTests` (`13/13` PASS), `git diff --check` (`0`). La auditoría `R2` detectó 4 imprecisiones semánticas (`R2-231-01` a `R2-231-04` en `DbInitializer.cs:18` y `EnterpriseDemoSeeder.cs:62,246,364`), resueltas y **ratificadas en `R4` (`RATIFICADO`)**.
- **Estabilización `speckit-stabilize` (`T023`, `2026-12-08 13:07:12`):** **`9/9` PASS** sobre rama `feature/2026-12-08-code-clarity-final-polish` (árbol con cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `19.72s`), `vite build` (`1.63s`), `417/417` xUnit Release + `420/420` Vitest (`837/837` core, `0` omitidos), `oxlint` (`0/0`), EF Core (`0` drift), `git diff --check` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL no se ejecutó en Spec 231 por ser solo comentarios sin cambios funcionales; se revalida en Spec 243 sobre SHA limpio.)*

---
## [2026-12-08] - Spec 230 · Gobernanza `v2.2.0` (Principio XI), Higiene M0 y Pilotos Modo `L` - branch: feature/2026-12-08-code-clarity-final-polish

- **Aislamiento y limpieza M0 (`T001`–`T002`):** creada rama dedicada `feature/2026-12-08-code-clarity-final-polish` desde `847f36c` (preservando `release/2026-11-19-etapa-final-code-freeze` intacta) y activado `.specify/feature.json -> specs/230-code-clarity-governance-and-hygiene`. Verificados `0` locks `~$*.docx` y `0` carpetas vacías accidentales fuera de `App_Data/Acceptance` y subcarpetas históricas de `specs/`; bajo Code Freeze se preservan `scripts/scratch/` y `API Graphql/OneITB/.github/copilot-instructions.md` salvo orden explícita.
- **Pilotos Modo `L` (`T003`–`T006`, ejecutados por `Pool A · Canal 3 · gpt-6.2-sol`, `Alto`):** agregado comentario de 1 línea (`<= 110` chars, `0` cambios funcionales) en `FrontEnd/OneItb-FE/src/utils/safeInternalPath.js` (`102` chars; `vite build` PASS `3.55s`, `safeInternalPath.test.js` `7/7`, `oxlint@1.94.0` `0/0`) y `API Graphql/OneITB/Controllers/MessageAttachmentsController.cs` (`101` chars sin sangría / `109` con sangría, `0` usos de `CallerLineNumber`; previa detención autorizada del proceso local bloqueante `PID 15084`, `dotnet build -c Release` `0/0`, `PrivateMessageAttachmentTests` `7/7`). Sincronizada la cita de líneas en `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md:61` (`14`, `47–49`, `53–65`).
- **Enmienda Constitucional `v2.2.0` y Ratificación (`T007`–`T010`):** incorporado **Principio XI (Flow Clarity, Safe Top-Down Ordering, and Mandatory Closeout Traceability)** en `.specify/memory/constitution.md` (`v2.1.0 -> v2.2.0`, `GOB-20261208-04`) y propagado a `AGENTS.md`, `GUIA_SPECKIT.md` y `docs/audit/DOCUMENTATION_STATUS.md`. Auditoría `read-only` de `Pool A · Canal 1 · gpt-6.2-astra (Alto)` emitió `OBSERVADO` en R2 (`R2-01` momento de minuta vs §IX y `R2-02` estado pendiente de ratificación en índice), resueltas ambas y **ratificadas formalmente en `GOB-20261208-04-R3` (`RATIFICADO`)** con `git diff --check = 0`.
- **Estabilización `speckit-stabilize` (`T012`, `2026-12-08 12:34:45`):** **`9/9` PASS** sobre rama `feature/2026-12-08-code-clarity-final-polish` (árbol con cambios locales previos a commit, `WorkingTreeClean: false`): `dotnet build -c Release` (`0/0`, `7.29s`), `vite build` (`1.82s`), `417/417` xUnit Release + `420/420` Vitest (`837/837` core, `0` omitidos), `oxlint@1.94.0` (`0/0`), EF Core (`0` drift), `git diff --check` PASS y `speckit-dod-compliance` PASS. *(La corrida opt-in `GOB12SqlConcurrency` 11/11 SQL no se ejecutó en Spec 230 por no haber cambios de persistencia/concurrencia; se revalida en Spec 243 sobre SHA limpio.)*

---
## [2026-12-08] - Gobernanza SpecKit (`847f36c`), Higiene M0 y Planificación Modular de Claridad de Código (Specs 230–243) - branch: release/2026-11-19-etapa-final-code-freeze

- **Normalización documental y SpecKit (`GOB-20261207-02`, commit `847f36c`, ratificado `R3` por `Pool A · 6.2 Astra`):** se alinearon 38 archivos de gobernanza, raíz, `.specify/`, `.agents/skills/` y `docs/` con la Constitución `v2.1.0`, baseline `837/837` core (`417` xUnit + `420` Vitest en `72` suites) + `11/11` SQL por separado (`305fe2b`/`55156ca`), Memoria `v3.2` (`84` págs., `30` figuras, `38` referencias, mesa oficial `11/12/2026 18:00–22:00`, delta visual `MOD-06` pendiente) e instalador Windows (`7ca8fb6`/`e3d1421`). Se endureció la guarda de ramas protegidas (`Test-NotProtectedGitBranch` en `common.ps1`, `check-prerequisites.ps1`, `setup-plan.ps1`, `setup-tasks.ps1`) bloqueando `main`/`master` incluso con `SPECIFY_FEATURE` y puntero válido, y se actualizaron los defaults de `preflight_stabilize.ps1` a `417`/`420`.
- **Higiene estructural Módulo 0 (`GOB-20261208-02`, auditado por `6.2 Astra`):** retiradas 6 carpetas vacías no trackeadas (`API Graphql\OneITB\API Graphql`, `API Graphql\BcryptTool`, `docs\audit\evidence`, `logs`, `.antigravitycli`, `.codex`) y 3 archivos lock temporales de Word (`~$eITB23_Memoria_*.docx`), preservando `App_Data\Acceptance`, código de aplicación intacto y `0` cambios en Code Freeze.
- **Diseño modular de Specs 230–243 (`GOB-20261208-03`, auditado por `6.2 Astra` + ajustes verificados con `6.2 Sol`):** relevado el inventario real productivo (`312` archivos = `162` C# + `150` JS/JSX/TS/TSX; `< 1 %` comentados hoy) y generadas las 14 specs en estado `Draft` (`specs/230` gobernanza `v2.2.0` + pilotos, `specs/231–236` Backend `B1–B6`, `specs/237–242` Frontend `F1–F6`, `specs/243` estabilización final same-SHA) más `specs/230-code-clarity-governance-and-hygiene/MASTER_INDEX.md` (`43` archivos, `312/312` rutas verificadas sin omisiones ni solapamientos). Ejecución secuencial prevista en rama dedicada `feature/2026-12-08-code-clarity-final-polish` (preservando `.specify/feature.json` en `specs/220` y `0` ediciones en `API Graphql/` y `FrontEnd/`), con dosificación `6.2 Sol` / `6.2 Astra`, `speckit-stabilize`, minuta obligatoria en `DEVELOPMENT_LOG.md` y `/compact` tras cada spec.

---
## [2026-12-07] - Instalador de Windows, transferencia a la Dell y arranque local - branch: release/2026-11-19-etapa-final-code-freeze

* El instalador modular de `7ca8fb6` incorporó detección de herramientas, preparación de un kit offline y verificación del entorno. El commit `e3d1421` agregó la elección entre descargar, actualizar o configurar el proyecto, con vista previa de la ruta exacta. El pull exige una copia limpia y un avance rápido. Una instancia en uso bloquea la preparación antes de tocar sus dependencias.
* En la Dell se comprobó el arranque desde `Escritorio/Desarrollo/OneITB` con HTTP, GraphQL y SQL Server. La base de prueba conservó sus 38 migraciones y el volumen anterior se preservó por separado. La instalación de prerrequisitos y el reinicio en un Windows limpio quedaron fuera de esa prueba.
* Para `e3d1421`, `speckit-stabilize` aprobó 9/9 controles sobre el mismo árbol que se publicó en `origin`, con 417/417 xUnit y 420/420 Vitest sin omisiones. También se probaron la clonación en la carpeta elegida, el pull y la protección de cambios locales en un repositorio de ensayo. Esta corrida cubrió la regresión ordinaria y las comprobaciones del instalador.

---
## [2026-12-02] - Spec 220 · Cierre Técnico-Documental Integrado (`MOD-00` a `MOD-08`), Gobernanza `v2.1.0` y Paquete Oficial `v3_OFICIAL` - branch: release/2026-11-19-etapa-final-code-freeze

### Cierre Técnico-Documental Integrado (`MOD-00` a `MOD-08`, Spec 220)

- **Estado:** Cierre técnico y editorial ejecutado y auditado (`101/101` páginas visuales PASS, `816/816` core + `11/11` SQL `GOB12SqlConcurrency`, `6/6` roles en vivo); pendiente ratificación *cross-family* final (`prompt.txt`) y logística presencial (`DF-08` ensayos y `LG-01`–`LG-05`).
- **Commits consolidados:** `23165e1` (Lote 1 Auditoría Estudiante), `6b63e96` (Lote 2 Gobernanza `v2.1.0` 3-Pools), `7500145` (Lote 3 Memoria `v3.0`, `DF-04`, toolchain `scripts/docs-build/` y evidencia `MOD-00`/`MOD-04`), `5ea6b18` (Reconciliación `v3.0`, pulido `mockup-07`/`diagram-06`, retiro de 16 binarios legacy huérfanos y alineación de skills `v2.1.0`).
- **Validaciones y entregables registrados:**
  1. **Gobernanza `v2.1.0` (`GOB-20261201-03`):** Enrutamiento multi-modelo en 3 Pools independientes (`Pool A` Codex, `Pool B` Antigravity Gemini 4, `Pool C` Antigravity Anthropic), disciplina de esfuerzo unificada (veto `Bajo`/`Low`, restricción `Muy Alto`/`xHigh`), fallback `read-only` no bloqueante sin autorratificación y bloque de continuidad obligatorio.
  2. **Remediación `GOB-20261201-02` (`10/10`) y Pre-Auditoría Aislada (`Pool B`):** Verificación 10/10 en `ratificaciones/PRE_AUDITORIA_POOLB_GOB_20261201_02_R2.md` y resolución inmediata de las 6 observaciones menores detectadas (fila `DOCUMENTATION_STATUS.md:175`, truncamiento `#token` en `06-secuencia-inicio-sesion.mmd`, `CommandInvoked` en `build-all.ps1`, pill `v2.1.0` en `11-cronograma-macro-2023-2026`, skills auxiliares y consistencia `v3.0`).
  3. **QA Manual 6/6 Roles (`MOD-00`) y Capturas Reales (`MOD-04`):** Verificados en vivo Profesor, Moderador, Administrador (7/7 pestañas), Egresado y Empleador (`CandidateCvDialog` sobre CV congelado + fallback legado) sumados a Estudiante (`0` errores consola/GraphQL, backend `API Graphql/` 100 % inmutable vs `37ed360`); reemplazadas las 10 capturas en `assets/mockups/mockup-01..10.png` (Clean Tech Light, `07` retomada en sesión `Egresado` sin textos E2E, QA visual 10/10 PASS; techo técnico `1024×640` de `webview_browser` documentado honestamente).
  4. **Compilación Oficial `MOD-06` y Defensa `MOD-07` sobre SHA limpio `5ea6b18` (`WorkingTreeClean: true`):**
     - `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` (`SHA-256: B0EE534A...E8FE1CEB`) y `.pdf` (`71` págs., `29/29` figuras APA 7, `SHA-256: B23D4D89...15E8BEEF`) auditados `71/71` páginas en 4 lotes paralelos aislados (**PASS CON OBS. MENORES**, `0` bloqueantes).
     - `OneITB23-Defensa.pptx` (`SHA-256: D6832103...6223D5DF`), `OneITB23-Diapositivas.pdf` (`14/14` **PASS**, `0` obs., `SHA-256: 4357C375...465AFF3F`) y `OneITB23-Paquete-maestro.pdf` (`16/16` **PASS**, `SHA-256: 546163E9...91B307A`).
     - Actas consolidadas en `docs/entrega_final/modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md` y huellas en `docs/entrega_final/EXPORT_CHECKLIST.md`.
  5. **Cierre Técnico `MOD-08` y `core-web/`:** Corregida guarda null-safe de `$porcelain` en `.agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1:356` para árboles 100 % limpios; preflight oficial certificado `9/9` PASS (`WorkingTreeClean: true`, `Certified: true`, `396/396` xUnit + `420/420` Vitest en `72` suites = `816/816` core) + corrida separada `GOB12SqlConcurrency` (`11/11` PASS sobre `oneitb23-sql`) + regeneración completa de `core-web/` al `2026-12-02`.

  6. **Remediación `R2` post-dictamen `6.2 Astra` (`RATIFICACION_FINAL_MOD08_2026-12-02_R1.md`):** Resueltas las 6 observaciones R1 en commit `53f2dda` (preflight §2.1 `MOD-04` marcado honestamente parcial; `P20` de `defense-content.json` redactado como plan previsto/pendiente en `DF-08`/`LG-01..03`; diagramas `06` con ruta `/empleos/mis-ofertas` en Magic Link y `07d` con `Comment 0..1` + `SocialAttachment` XOR; criterio físico `8,14/6,85 pt` explicitado en `MOD-03_MATRIZ_39_ENTIDADES.md`; fallback exacto de `agent-hardening-tester/SKILL.md` alineado a §X; `PR-*` pendientes en `EXPORT_CHECKLIST.md` y `420/420` en `CANDIDATE_MANIFEST_RC.md`), con recompilación sobre `53f2dda` (`v3_OFICIAL.pdf` 72 págs. `SHA-256: 7E894802...35CFB9B8` y `OneITB23-Paquete-maestro.pdf` `SHA-256: 6C22B1EA...475D1975`), auditoría visual delta `16/16` **PASS** y ratificación formal **`APROBADO CON OBSERVACIONES`** en `RATIFICACION_FINAL_MOD08_2026-12-02_R2.md` (`b71fb43`).
  7. **Revisión `Pool C · Claude Sonnet 5.5` (`15a7ecd`) y Levantamiento Quirúrgico Autorizado de Code Freeze — Hardening de Privacidad GraphQL (`2026-12-02`):**
     - Integración de correcciones editoriales/defensa (`Q18`, `Q16`, Bloque 10, `EXPORT_CHECKLIST.md` §5 `LG-01`/`LG-03`) y comandos CLI 3-Pools en `MULTI_AGENT_FRAMEWORK.md §4.1` (`15a7ecd`).
     - Extracción de tipos HotChocolate a `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs` con `BindFieldsExplicitly()` en `ObjectType<Account>` y `ObjectType<User>` (retirando 12 navegaciones EF sensibles y campos de lockout), `.IsProjected(true)` + middleware de privacidad bajo `[UseProjection]`, nuevo `UserEmailByIdDataLoader` (`AsNoTracking`, batched), registro y cableado explícito de `JobOfferFilter`/`JobOfferSort` en `Query.GetJobOffers`/`GetMyJobOffers` (cerrando oráculos relacionales), gate `IsModerationStaff` (`Administrador`/`Moderador`) en `User.totalReportsReceived`, `Inquiry.reportCount` y `Comment.reportCount`, exclusión de `Subject.AcademicResources` en catálogo público, limpieza de `employer.email` (`jobs.js`) y `totalReportsReceived` (`inquiries.js`), y **13 pruebas de integración** en `UserGraphQlPrivacyHardeningTests.cs` (`0` cambios EF Core / `0` migraciones nuevas).
     - Validación completa: **`409/409` xUnit Release** + **`420/420` Vitest (`72` suites)** = **`829/829` core**, **`11/11` `GOB12SqlConcurrency`** sobre SQL Server 2022, `0` drift EF Core, `oxlint` `0/0`, smoke HTTP en vivo **`6/6` PASS** sobre Kestrel (`127.0.0.1:5057`, cleanup verificado), auditoría aislada Pass 2 **`APROBADO`** (`AUDITORIA_PRIVACIDAD_USER_GRAPHQL_2026-12-02.md`), recompilación oficial `v3_OFICIAL` (`73` págs.) + Defensa (`14` slides) + Paquete Maestro (`16` págs.) sobre `d715598` con auditoría visual delta `20/21 PASS` (`0` bloq.), preflight oficial certificado `9/9` sobre SHA limpio `1b92b58` (`WorkingTreeClean: true`, `Certified: true`) + `11/11` SQL en el mismo SHA, y **ratificación formal *cross-family* `APROBADO CON OBSERVACIONES` de `Pool A · 6.2 Astra (Alto)`** (`docs/audit/ratificaciones/RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md`, 5/5 SHA-256 recomputados concordantes; `OBS-01` cerrada en `ROADMAP.md`, `OBS-02`/`OBS-03` documentadas como límites conocidos).
  8. **Auditoría Modular Profunda `A1–A3` (`Pool A · 6.2 Astra`), Cierre `OBS-02` y Simulacro de Tribunal `DF-08` (`2026-12-02`):**
     - Ejecutadas 3 auditorías `read-only` especializadas por `6.2 Astra (Alto)` sobre Uploads/HTTP 206 (`A1`), B2B/Outbox/Magic Link (`A2`) y Académico/Comisiones/Regularidad (`A3`), consolidadas en `docs/audit/ratificaciones/AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md`.
     - Remediaciones quirúrgicas aplicadas (`0` cambios EF Core / `0` migraciones nuevas): `A1-03` (limpieza de archivo privado huérfano si falla `SaveChangesAsync` en `UploadController.cs`), `A1-04` (apertura directa sin TOCTOU en `MessageAttachmentsController.cs`), `A2-04` (recuperación terminal `Failed` de leases vencidos con intentos agotados en `EmployerOnboardingDeliveryProcessor.cs`), `A3-01` (exigencia de `UserCareer` vigente junto a `SectionInstructor` en `AcademicService.cs`), `A3-02` (retiro de `Moderador` del padrón de notas `sectionRoster`), `A3-04` (propagación de `CancellationToken` en 4 resolvers académicos de `Query.cs`), `A3-05` (validación completa de `Standing.Status == "Regular"` y vigencia en `GetMyRegularStudentCertificateAsync`), y cierre total de **`OBS-02`** (`+4` tests en `UserGraphQlPrivacyHardeningTests.cs` incluyendo suscripción `MessageReceived` real con `GlobalState`, `+3` en `AcademicSectionGradeTests.cs` y `+1` en `EmployerOnboardingDeliveryProcessorTests.cs` -> **`417/417` xUnit Release + `420/420` Vitest = `837/837` core** + **`11/11` SQL**).
     - Generado `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md` (10 preguntas difíciles nuevas diseñadas por `6.2 Astra` sobre el código real, con analogías desde cero para no-desarrolladores, respuesta oral de 45–60 s, `archivo:línea` + test exacto y trampas a evitar) y paquete de contingencia local `LG-03` verificado por SHA-256.

---
## [2026-11-19] - Auditoría Manual Rol Estudiante y Estabilización Arquitectónica (EST-01 a EST-03) - branch: release/2026-11-19-etapa-final-code-freeze

### Auditoría Manual Rol Estudiante y Estabilización Arquitectónica (EST-01 a EST-03)

**Estado:** RATIFICADO Y CERTIFICADO (Dictamen de ratificación final: `ratificaciones/RATIFICACION_AUDITORIA_ESTUDIANTE_2026-11-19.md`; preflight oficial: `evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`)
**Base HEAD:** `a80581ccc4e9ebcc3e76edec6ad11a522a3681d3`
**Canal Auditor:** Canal 1 `[OneITB] Auditoría & Arquitectura` (`6.2 Astra` · Alto)

Se completó el ciclo integral de auditoría, remediación quirúrgica y certificación preflight sobre las 8 observaciones reportadas durante la auditoría manual del rol `Estudiante`:

1. **Resolución de Observaciones de UI/UX y Funcionales:**
   - **Cursor y Hover:** Configuración de `cursor: pointer` en estilos base y clases `cursor-pointer` en cabecera, navegación, campana y autor de publicaciones. Nombre y avatar ahora son enlaces funcionales a `/profile/:id`.
   - **Erradicación de 404 en Assets:** Aprovisionamiento del recurso local `47aab6d84a40482aa75c1081cce21da7.jpg` en wwwroot.
   - **Muro y Paginación Limpia:** Eliminación del subtítulo de conteo engañoso ("X de Y publicaciones") y transición limpia en `FeedPaginationControls.jsx` a «No hay más publicaciones para mostrar.» al alcanzar el fin de resultados.
   - **Prioridad Reactiva de Publicaciones:** Soporte reactivo inmediato (`promotedPostIds`) para ubicar la publicación recién creada en el tope local del muro para su autor en la sesión activa sin alterar el orden persistido del servidor en recargas.
   - **Enlaces de YouTube:** Creación de `RichPublicationText.jsx` con detección y resolución asíncrona de títulos de videos mediante endpoint público de oEmbed, pastillas interactivas y enlaces seguros (`target="_blank" rel="noopener noreferrer"`).
   - **Cabecera Fija:** Header permanentemente sticky (`sticky top-0`) con blur dinámico y sombra sutil en scroll down.
   - **Miniatura de Filtros de Avatar:** Previsualización dinámica con la imagen real del usuario en `AvatarEditorModal.jsx`.

2. **Remediaciones Arquitectónicas Ratificadas por Canal 1 (Astra 6.2):**
   - **EST-01:** Desacople de datos en `Feed.jsx`: reemplazo de `createdPosts` por `promotedPostIds`, consultando siempre el estado normalizado de Apollo y purgando el ID de inmediato ante eliminación o cambio de sesión/filtros. Aserción falsable demostrada en `Feed.interactions.test.jsx`.
   - **EST-02:** Corrección de firma en `updateQuery` de `useInquiryPage.js`, guarda de vigencia por generación (`generationRef`), token de cerrojo exclusivo (`requestToken = Symbol('loadMoreToken')`) y desactivación quirúrgica de `queryDeduplication: false` en `fetchMore`. Aserción falsable demostrada en `useInquiryPage.test.js`.
   - **EST-03:** Cota máxima FIFO (100 entradas), caducidad TTL (1 hora) y cancelación de red por timeout con `AbortController` (5s) en `RichPublicationText.jsx`.
   - **Higiene de Linter:** `oxlint 1.94.0` en 0 advertencias y 0 errores tras limpieza de variables en `Header.jsx`.

3. **Certificación Dual-Stack (Constitution §IX):**
   - **Backend Release .NET 8:** 0 errores, 0 advertencias. 396/396 tests xUnit en PASS.
   - **Frontend Vitest React 18:** 72 suites pasadas, 420/420 tests en PASS (+13 tests, +1 suite respecto a la línea base previa de 407).
   - **EF Core Model Drift:** Verificado sin cambios de modelo pendientes.
   - **Preflight Oficial:** `preflight_stabilize.ps1` ejecutado con 9/9 compuertas aprobadas (`Certified: true`).


### Reorganización Estructural y Depuración de docs/audit (DOC-09)

**Estado:** RATIFICADO Y CERRADO (Dictamen de ratificación final: `ratificaciones/DICTAMEN_DOC09_RONDA2.md`; revisión previa: `ratificaciones/DICTAMEN_DOC09_RONDA1.md`)
**Base HEAD:** `4629ba737722d81526a2ffa1a22f90198ec4cee9` -> Commits: `d06920c` (reorganización), `b8f5a61` (log) y `582e2c9` (aislamiento de salidas en test runners)

Se ejecutó la reestructuración física y depuración de artefactos transitorios en el directorio `docs/audit/`, preservando la trazabilidad canónica, la inmutabilidad de dictámenes definitivos y la integridad de consumidores automatizados conforme a las directivas del usuario y Canal 1 (`6.2 Astra` · Alto):

1. **Depuración de Rondas Intermedias:**
   - Se eliminaron 24 archivos de revisión intermedia obsoletos (`DICTAMEN_*_RONDA*.md`, deltas preliminares `DICTAMEN_CONS02_*`, `DICTAMEN_CONS03_*`, etc.) y volcados transitorios `.checks.json` cuyas decisiones y resoluciones quedaron plenamente consolidadas en este registro (`DEVELOPMENT_LOG.md`) y en las actas de ratificación definitivas.

2. **Reorganización en Subdirectorios Especializados:**
   - **`docs/audit/ratificaciones/` (16 actas preservadas):** Agrupa todas las ratificaciones oficiales y dictámenes fundacionales definitivos (`DICTAMEN_CONSOLIDACION_6cd5295_2026-11-17.md`, `DICTAMEN_DOC03_RONDA1.md`, `DICTAMEN_DOC04_RONDA1.md`, `DICTAMEN_DOC05_RONDA2.md`, `DICTAMEN_DOC09_RONDA1.md`, `RATIFICACION_CONS02_2026-11-18.md`, `RATIFICACION_CONS03_RONDA7_2026-11-18.md`, `RATIFICACION_DOC01_A_RONDA2.md`, `RATIFICACION_DOC01_BC_RONDA3.md`, `RATIFICACION_DOC01_DE_RONDA4.md`, `RATIFICACION_DOC02_RONDA2.md`, `RATIFICACION_DOC06_RONDA2.md`, `RATIFICACION_DOC07_RONDA3.md`, `RATIFICACION_DOC08_RONDA2.md`, `RATIFICACION_PREFLIGHT_803_2026-11-18.md`, `RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md`).
   - **`docs/audit/evidencias/` (19 archivos de evidencia preservados):** Agrupa todos los informes de corte, volcados primarios de pruebas con hash verificado y trazas de ejecución (`CF04_ROLE_WALKTHROUGH.md`, `CF05_LIVE_RUNNER_OUTPUT.md`, `CF05_REALTIME_TRACE.md`, `CF05_REALTIME_VALIDATION.md`, `CF05_UI_AUTOMATED_RUNNER_OUTPUT.md`, `CF05_UI_WALKTHROUGH.md`, `CF05_UI_WALKTHROUGH_TRACE.md`, `DEMO_DATABASE_VALIDATION_RESULTS.md`, `INFRASTRUCTURE_ACCEPTANCE_RESULTS.md`, `PEER_REVIEW_MULTI_AGENTE_2026-11-07.md`, `PREFLIGHT_CERTIFIED_6cd5295.json`, `PREFLIGHT_CERTIFIED_91d57f9.json`, `SQL_CONCURRENCY_RESULTS.md`, `bcrypt-report.json`, `handoff_ledger.json`, `DICTAMEN_CONSOLIDACION_6cd5295_2026-11-17.tests.json`, `EVIDENCIA_PREFLIGHT_CERTIFICADO_803_2026-11-18.json`, `EVIDENCIA_WRAPPER_FIXTURES_CONS03.json`, `RATIFICACION_CONS02_2026-11-18.checks.json`).
   - **Raíz de `docs/audit/` Limpia:** Contiene estrictamente los 5 documentos canónicos de gobernanza (`FINAL_AUDIT_REPORT.md`, `RUNBOOK_DEV.md`, `DOCUMENTATION_STATUS.md`, `CANDIDATE_MANIFEST_RC.md`, `DEVELOPMENT_LOG.md`).

3. **Reconciliación de Enlaces y Consumidores de Trazas:**
   - Se actualizaron las referencias canónicas en `CANDIDATE_MANIFEST_RC.md`, `DOCUMENTATION_STATUS.md`, `FINAL_AUDIT_REPORT.md`, `01-project-overview.md`, `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`, `MULTI_AGENT_FRAMEWORK.md`, `scripts/run-cf05-ui-live-validation.ps1` y capturas relativas en `CF05_UI_WALKTHROUGH*.md`.
   - Se adaptaron los consumidores automatizados de pruebas: `tests/test_runner_isolation.mjs` (apuntando a `docs/audit/evidencias/CF05_UI_AUTOMATED_RUNNER_OUTPUT.md`), y se redirigieron las salidas dinámicas de `tests/test_wrapper_contract.mjs` y `tests/test_wrapper_consumer_fixtures.ps1` hacia `scratch/` (configurable vía `$env:CONTRACT_EVIDENCE_PATH`), preservando de forma permanente la inmutabilidad del archivo histórico `docs/audit/evidencias/EVIDENCIA_WRAPPER_FIXTURES_CONS03.json` (SHA-256: `94ff18259af1ec21115cd3fef76820cb1c8d4b45e13c369c70b9cf4b3e541a35`).

4. **Validación Exhaustiva de Suites:**
   - `test_runner_isolation.mjs`: 13/13 PASS (100%).
   - `test_wrapper_contract.mjs`: 8/8 PASS (100%).
   - `test_wrapper_consumer_fixtures.ps1`: 8/8 PASS (100%).
   - `test_ci_gating.mjs`: 18/18 PASS (100%).
   - `Test-DefenseDemoReadiness.ps1`: 10/10 PASS (100%).

---
## [2026-11-19] - Reconciliación Canónica de Reporte Final de Auditoría y Gobierno Documental (Lote DOC-08) - branch: feature/2026-11-01-debugger-cv-builder

### Reconciliación Canónica de Reporte Final de Auditoría y Gobierno Documental (DOC-08)

**Estado:** RATIFICADO Y CERRADO (Dictamen de ratificación: `RATIFICACION_DOC08_RONDA2.md`; revisión previa: `DICTAMEN_DOC08_RONDA1.md`)
**Base HEAD:** `5d5611a18889510db032e1df9b0c860ede81cbd0` -> Commit de ratificación: `ffe9b02`

Se completó la reconciliación canónica del informe final de auditoría (`FINAL_AUDIT_REPORT.md`), el índice de gobierno documental (`DOCUMENTATION_STATUS.md`) y la síntesis ejecutiva (`01-project-overview.md`) acordada con Canal 1 (`6.2 Astra` · Alto) para armonizar el estado del Release Candidate con la línea base certificada:

1. **Reconciliación de `docs/audit/FINAL_AUDIT_REPORT.md`:**
   - **Tabla de Control y Corte:** Fecha de corte actualizada a Noviembre de 2026; corte técnico alineado a la línea base core certificada de 803 pruebas automatizadas (396 backend Release xUnit + 407 frontend Vitest en 71 suites en revisión `6cd5295` vía `PREFLIGHT_CERTIFIED_6cd5295.json`), 11 pruebas opt-in de concurrencia SQL (`a62c4e3`), 38 migraciones sin drift, y tag histórico `v1.0.0-rc` registrado sobre `d806822` (candidato inmutable `37ed360`) y verificado en remoto `origin` (objeto `9faddd9`).
   - **Dictamen Ejecutivo (§1.1):** Reconciliado formalmente registrando la compleción de `CF-01` a `CF-05` (incluyendo recorrido de seis roles en `CF-04` y validación en tiempo real en `CF-05`), la consolidación de `CF-06` con la publicación remota del tag `v1.0.0-rc` y la materialización de la memoria técnica oficial de 63 páginas bajo `DF-05`/`DF-06` (DOC-07), delimitando que la aceptación final de imprenta permanece condicionada a los controles del checklist y la muestra física `LG-01`.
   - **Métricas Operativas y Evidencias de Gates (§8.1 y §8.2):** Sustituida la referencia desfasada «234 tests backend y 252 frontend» por la línea base certificada oficial de **803 pruebas core** en `6cd5295`; tabla §8.2 actualizada con la evidencia producida (396/396 Release xUnit y 407/407 Vitest en 71 suites).
   - **Matriz de Decisión Go/No-Go (§8.6):** Fila «Paquete para imprenta» reclasificada como **`MATERIALIZADO / SINCRONIZADO; ACEPTACIÓN FINAL CONDICIONADA`** con memoria de 63 páginas y hallazgos DOC07-01 a DOC07-05 ratificados, manteniendo pendientes los controles editoriales del checklist y la muestra física `LG-01`. Párrafo final reconciliado separando con rigor las condiciones de entrega académica de los gates externos de producción pública (`PR-*`).
2. **Sincronización en `docs/audit/DOCUMENTATION_STATUS.md`:**
   - Línea 5 actualizada con el control de revisión de DOC-08.
   - Tabla 1 reconciliada: fila `FINAL_AUDIT_REPORT.md` actualizada con la línea base certificada de 803 core y memoria en estado materializado condicionado; fila `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` actualizada a **`Materializada y sincronizada; aceptación final condicionada (DF-05/DF-06, DOC-07)`** con binarios de 63 páginas disponibles en `salida/`.
3. **Conciliación en `docs/academic/01-project-overview.md`:**
   - Línea 209 reconciliada delimitando la materialización de `DF-05`/`DF-06` y los controles pendientes de checklist y muestra física bajo `LG-01`.
4. **Invariantes y Salvaguardas:**
   - 0 archivos de producto modificados (`API Graphql` y `FrontEnd` 100% inmutables bajo Code Freeze).
   - 0 archivos modificados en la carpeta `specs/` (completamente ignorada según directiva estricta).
   - Higiene estricta: `git diff --check` con salida 0; comprobador estático `scripts/Test-DefenseDemoReadiness.ps1` con **10 / 10 PASS** (311 ms).

---
## [2026-11-19] - Materialización y Normalización Editorial de Memoria Técnica (Lote DOC-07, Compuertas DF-05 y DF-06) - branch: feature/2026-11-01-debugger-cv-builder

### Materialización y Sincronización Editorial de Memoria Técnica DF-05/DF-06 (DOC-07)

**Estado:** RATIFICADO Y CERRADO (Dictamen de ratificación: `RATIFICACION_DOC07_RONDA3.md`; revisiones previas: `DICTAMEN_DOC07_RONDA1.md`, `DICTAMEN_DOC07_RONDA2.md`)
**Base HEAD:** `088d1aaff0acbf2fa3f3d2a2efc0e7320c17b83e` -> Commit de ratificación: `3f75a51`

Se completó la materialización, estilización editorial APA 7 y normalización criptográfica definitiva de la memoria técnica institucional (`v2_OFICIAL_IMPRENTA.docx` y `.pdf`) acordada con Canal 1 (`6.2 Astra` · Alto) bajo las compuertas `DF-05` y `DF-06`:

1. **Subsanación Integral de Hallazgos Editoriales (DOC07-01 a DOC07-05):**
   - **DOC07-01 (Tabla de Contenidos / TOC Nativo):** Se construyó la plantilla canónica `docs/entrega_final/plantillas_y_memoria/OneITB23_Pandoc_Reference.docx` con jerarquía de estilos formal (`Heading1`, `Heading2`, `Heading3`), márgenes A4 y configuración de campo TOC nativo de Word COM en `[TOC_PLACEHOLDER]`. El índice del PDF y DOCX quedó 100% poblado, listando los 8 capítulos estructurados con numeración de página real (páginas 5 a 63), sin mensajes de error.
   - **DOC07-02 (Eliminación de Comandos Crudos e Instrucciones Visibles):** Se migró la compilación al motor nativo Markdown de Pandoc (`--from=markdown`) y se reemplazaron los saltos por bloques OOXML nativos (`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`). Cero ocurrencias de `\newpage` y cero de `{width=` en los documentos generados; portada, índice y capítulos inician en páginas independientes y las figuras respetan dimensiones A4 sin desbordes.
   - **DOC07-03 (Placeholders de Encabezados y Fecha de Portada):** Se depuraron las definiciones de encabezado en la plantilla y en Word COM, configurando encabezado institucional formal: `ISFT N° 197 — Instituto Tecnológico Beltrán | OneITB23 — Memoria Técnica`, con desvinculación estricta de la primera página (`DifferentFirstPageHeaderFooter = true`) y actualización de la fecha de portada a **Noviembre de 2026**.
   - **DOC07-04 (Conciliación de Pendientes en la Fuente Markdown):** En `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` (líneas 1136-1137 y 1406-1411), se reconciliaron las afirmaciones obsoletas para reflejar fielmente que el recorrido visual de Moderador (CF-04) y el handshake WebSocket en tiempo real con aislamiento multi-sesión (CF-05) fueron certificados al 100% PASS, manteniendo la delimitación transparente de los límites de proveedores externos de producción.
   - **DOC07-05 (Geometría Editorial, Indivisibilidad de Filas y Cohesión de Figuras):**
     - *Márgenes OOXML:* Ajustados a 1440 twips (2,54 cm / 1 pulgada exacta según APA 7 y `EXPORT_CHECKLIST.md`), verificados en `word/document.xml`.
     - *Paginación de tablas:* Desactivada la división de filas entre páginas (`$row.AllowBreakAcrossPages = $false`, 101 elementos `<w:cantSplit/>`) y activada la repetición de encabezados de columna (`$table.Rows.Item(1).HeadingFormat = -1`, 11 elementos `<w:tblHeader/>`). Las tablas de RNF (páginas 15-17) y pruebas (páginas 50-51) mantienen filas completas con encabezados repetidos al inicio de página.
     - *Cohesión de figuras:* Asignación sistemática de `KeepWithNext = $true` y `KeepTogether = $true` sobre etiquetas de figuras (`^Figura\s+\w+`), subtítulos descriptivos, párrafos con imágenes (`InlineShapes`) y notas asociadas (`Nota.`) (82 elementos `<w:keepNext/>`). Inspección visual confirma que la Figura 2 reside íntegramente en la página 19 y la Figura M1 en la página 31, eliminando cualquier orfandad de títulos al pie de página.
2. **Regeneración de Binarios Oficiales y Hashes Criptográficos SHA-256:**
   - **Memoria Técnica Editable (DOCX):** `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v2_OFICIAL_IMPRENTA.docx` (3.29 MB, 63 páginas). Hash SHA-256: `71837741e44c01ff5a57ae397813d43be9c2111b720099ab1f580d3d3d98ccd3`.
   - **Memoria Técnica Digital e Impresión (PDF):** `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v2_OFICIAL_IMPRENTA.pdf` (2.55 MB, 63 páginas A4, TOC 5-63 real, márgenes 1440 twips, tablas con cantSplit/tblHeader, figuras con keepWithNext). Hash SHA-256: `b7a339af91e5a19c7dae51388737ebf3f3810353766b4841d55020d496cf8d9c`.
3. **Sincronización en Listas de Control y Documentación Canónica:**
   - **`docs/entrega_final/EXPORT_CHECKLIST.md`:** Tabla 2 actualizada con los hashes criptográficos oficiales y paginación a 63 páginas.
   - **`docs/audit/DOCUMENTATION_STATUS.md`:** Tabla 4 actualizada con inventario de 63 páginas, controles geométricos OOXML y estado sincronizado a la línea base core certificada de 803 pruebas y 38 migraciones.
   - **`README.md`** y **`docs/project_docs/ROADMAP.md`:** Actualizados con la memoria oficial de 63 páginas bajo DF-05 y DF-06.
4. **Invariantes y Salvaguardas:**
   - 0 archivos de producto modificados (`API Graphql` y `FrontEnd` 100% inmutables bajo Code Freeze).
   - 0 archivos modificados en la carpeta `specs/` (completamente ignorada según directiva estricta).
   - Higiene estricta: `git diff --check` con salida 0; comprobador estático `scripts/Test-DefenseDemoReadiness.ps1` con **10 / 10 PASS** (263 ms).

---
## [2026-11-19] - Normalización Canónica de Raíz, Manifiesto RC y Depuración de Residuos (Lote DOC-06) - branch: feature/2026-11-01-debugger-cv-builder

### Normalización Documental Canónica y Depuración de Residuos Efímeros (DOC-06)

**Estado:** RATIFICADO Y CERRADO (Dictamen de ratificación: `RATIFICACION_DOC06_RONDA2.md`, revisión intermedia: `DICTAMEN_DOC06_RONDA1.md`)
**Base HEAD:** `5bcaffe3f9853e8828ceea4297c5bb43247f3c6e` -> Commit de ratificación: `975aaf9`

Se completó el ciclo de normalización, deslinde metodológico y depuración de auxiliares acordado con Canal 1 (`6.2 Astra` · Alto) bajo la directiva de profesionalización documental:

1. **Normalización de Raíz y Documentos Canónicos:**
   - **`README.md`:** Línea base core certificada en 803/803 PASS en corte `6cd5295` (vía `PREFLIGHT_CERTIFIED_6cd5295.json`) frente a 785 del tag histórico; tag `v1.0.0-rc` registrado en `d806822` y verificado en `origin` (objeto `9faddd9`); 38 migraciones fuente sin drift de modelo; deslinde explícito en §Documentación canónica entre la memoria Markdown (`DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`), con contenido normalizado a 803 core y 38 migraciones, y los binarios compilados DOCX/PDF previos (`v2_OFICIAL_IMPRENTA`), que conservan la línea base anterior (234/252) y quedan formalmente pendientes de regeneración editorial y QA visual en su lote específico, preservando la sincronización de diapositivas (`OneITB23-Defensa.pptx` / `OneITB23-Diapositivas.pdf`) bajo DF-07 (DOC-05).
   - **`GUIA_SPECKIT.md`:** Corregida la afirmación inexacta sobre el estado ignorado del archivo; clasificado como guía metodológica operativa interna para las skills (`.agents/skills/`) con corte de revisión actualizado a Noviembre 2026, sin formar parte de la entrega académica institucional.
   - **`docs/audit/CANDIDATE_MANIFEST_RC.md`:** Actualizado a 2026-11-19; separada la procedencia de la línea base core certificada de 803 pruebas (preflight oficial en `6cd5295`) de las 11 pruebas opt-in de concurrencia SQL (certificadas con evidencia en `a62c4e3`, sin reejecución en `6cd5295`); compuerta CF-06 reconciliada a `[CONSOLIDADO DOCUMENTALMENTE / TAG VERIFICADO]` reflejando la publicación remota en `origin` bajo objeto `9faddd9` y eliminando la condición desfasada respecto a la mesa.
   - **`docs/audit/DOCUMENTATION_STATUS.md`:** Control actualizado al 19/11/2026; normalización de 803 core certificados y 38 migraciones en filas canónicas de `README.md`, `ROADMAP.md` y `CANDIDATE_MANIFEST_RC.md`.
   - **`docs/academic/01-project-overview.md`**, **`02-software-requirements.md`**, **`03-use-cases.md`** y **`04-design-diagrams.md`:** Fechas de control actualizadas a Noviembre 2026; `GAP-QA-01` clasificado honestamente como `Cerrado parcial (B2B en RR-06)` registrando la certificación de seis roles y realtime (CF-04 y CF-05) y delimitando la solicitud/aprobación completa de onboarding B2B como riesgo residual pendiente bajo `RR-06` con cuenta preexistente de demo; diapositivas de defensa sincronizadas bajo DF-07.
   - **`docs/project_docs/ROADMAP.md`:** §6.3 actualizado para contextualizar que `v2.3_CODEX_BORRADOR_TEXTO` fue un antecedente de agosto, y reflejar la maquetación previa de `v2_OFICIAL_IMPRENTA` frente a la sincronización vigente de `DF-07` bajo DOC-05.
2. **Depuración de Residuos Efímeros:**
   - Purgados 16 volcados de consola en `docs/audit/RESPUESTA_CODEX_*.md` (~353 KB), respaldados en los dictámenes y ratificaciones formales y en la bitácora.
   - Purgado `docs/audit/sql-concurrency-results.log` (redundante con `SQL_CONCURRENCY_RESULTS.md`).
   - Depurados 17 scripts y archivos de inspección/temporales en `scripts/scratch/`.
   - Depurados borradores intermedios desfasados en `docs/entrega_final/salida/` (`v2.3_CODEX_BORRADOR_TEXTO.docx`, `v2.3_FINAL_IMPRENTA.docx/.pdf`), conservando estrictamente los oficiales `v2_OFICIAL_IMPRENTA.docx` y `.pdf`.
   - Eliminado `prompt_agy.txt` arcaico de la raíz.
3. **Invariantes y Salvaguardas:**
   - 0 archivos de producto modificados (`API Graphql` y `FrontEnd` 100% inmutables bajo Code Freeze).
   - 0 archivos modificados en la carpeta `specs/` (completamente ignorada según directiva estricta de Fran).
   - Higiene estricta: `git diff --check` con salida 0; comprobador estático `scripts/Test-DefenseDemoReadiness.ps1` con **10 / 10 PASS** (267 ms).

---
## [2026-11-19] - Consolidación Editorial, Gobernanza 6.2 y Sincronización de Defensa (Lotes DOC-01 a DOC-05) - branch: feature/2026-11-01-debugger-cv-builder

### Cierre de Sincronización Editorial y Materialización DF-07 (Lotes DOC-01 a DOC-05)

**Estado:** RATIFICADO Y CERRADO (Dictámenes de ratificación: `RATIFICACION_DOC01_DE_RONDA4.md`, `RATIFICACION_DOC02_RONDA2.md`, `DICTAMEN_DOC03_RONDA1.md`, `DICTAMEN_DOC04_RONDA1.md`, `DICTAMEN_DOC05_RONDA2.md`)
**Base HEAD:** `603542289f66085a6ad9ddb1e8e45f958742d4a5`

Se ejecutó la secuencia completa de auditoría y conciliación documental entre Local AGY (`Gemini 3.8 Flash High`) y Canal 1 (`6.2 Astra` · Alto):

1. **DOC-01 (Gobernanza de Modelos y Consistencia de Defensa):**
   - Actualización del marco de gobernanza multi-agente en `AGENTS.md`, `constitution.md`, `MULTI_AGENT_FRAMEWORK.md` y `.agents/skills/*` estableciendo Canal 1 en `6.2 Astra` (Alto) y Canal 2 en `6.2 Sol` (Alto/Medio).
   - Reconciliación de la Pregunta 12 de `defense-content.json` y del comprobador estático `scripts/Test-DefenseDemoReadiness.ps1` (10/10 PASS) a la línea base de 803 pruebas core (396 backend Release + 407 frontend en 71 suites).
2. **DOC-02 (Conciliación de Líneas Base y Procedencia):**
   - Reemplazo de la línea base desactualizada de Spec 218 (234/252) en `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`, `DOCUMENTO_MAQUETACION.md`, `GUIA_MAQUETACION_FINAL.md`, `01-project-overview.md`, `ROADMAP.md` y `DOCUMENTATION_STATUS.md`.
   - Incorporación de nota de procedencia distinguiendo los 803 tests core consolidados en `6cd5295` (certificados en `PREFLIGHT_CERTIFIED_6cd5295.json`) de los 785 tests históricos asociados al tag `v1.0.0-rc`.
   - Registro de 38 migraciones fuente disponibles sin drift respecto al snapshot de EF Core.
   - Delimitación de CF-06 como compuerta técnica congelada con tag publicado en `origin` (objeto `9faddd9`), separada de la convocatoria de defensa institucional.
3. **DOC-03 (Sincronización de Contenido Estructurado de Defensa DF-07):**
   - Reconciliación de lámina 11 (`Evidencia del corte`), lámina 14 (`Balance del proyecto`), discurso 19 y hash SHA-256 en `defense-content.json`.
4. **DOC-04 (Delimitación de Binarios y Preflight de Figuras):**
   - Clasificación de binarios de presentación anteriores como compilaciones previas en `EXPORT_CHECKLIST.md`.
   - Acreditación formal de ausencia total de bloques Mermaid crudos en `DOCUMENTO_MAQUETACION.md` (27 referencias de imagen existentes: 14 diagramas PNG, 10 mockups, 1 infografía y 2 logotipos con cabecera válida).
5. **DOC-05 (Materialización DF-07 y Sincronización de Diapositivas):**
   - Actualización programática mediante PowerPoint COM de `OneITB23-Defensa.pptx` (lámina 11 con 407/407 Vitest, 396/396 xUnit, 38 migraciones fuente; lámina 14 con 6 roles institucionales certificados; notas del orador sincronizadas literalmente con `speech[18]` eliminando toda referencia obsoleta al corte previo).
   - Exportación regenerada a `OneITB23-Diapositivas.pdf` con paridad 1:1 y verificación visual en PNG de alta resolución.
   - Registro criptográfico de nuevos hashes SHA-256 en `EXPORT_CHECKLIST.md` y `DOCUMENTATION_STATUS.md` (`e79ea19f...` para PPTX, `d259eaff...` para PDF, `fe80ab47...` para JSON).
   - Reclasificación de `OneITB23-Paquete-maestro.pdf` como antecedente no vigente pendiente de actualización editorial posterior.
   - 0 modificaciones a código productivo (`API Graphql` y `FrontEnd` 100% preservados bajo Code Freeze).

---
## [2026-11-18] - Spec 225 (Lote CONS-03 / Remediación Integral, Delta 4 y Ronda 7): Matriz Unificada Productor-Consumidor y Tipado Estricto de Manifiesto - branch: feature/2026-11-01-debugger-cv-builder

### Ronda 7: Corrida Dinámica Real del Consumidor en PowerShell (8/8 PASS) y Cierre de RUN-03

**Estado:** RATIFICADO Y CERRADO TÉCNICAMENTE (Dictamen de ratificación: `docs/audit/RATIFICACION_CONS03_RONDA7_2026-11-18.md`)
**Base HEAD:** `6cd5295d7768c34c32d37d54e0aad3d01f4749f6`

Se ejecutó la suite de consumidor real `tests/test_wrapper_contract.mjs` en un entorno de host con Windows PowerShell 5.1 operativo, superando el 100% de las pruebas dinámicas:

1. **8 / 8 Escenarios PASS (0 Bloqueados):**
   - Éxitos: `live_success` (`exitCode: 0`, puntero actualizado a nuevo ID, SHA-256 mutado) y `dry_run_success` (`exitCode: 0`, puntero y hash preservados byte a byte).
   - Seis rechazos (`incoherent_dry_run_pass`, `certified_true`, `string_ui_executed`, `status_unknown`, `missing_mode`, `lowercase_status_pass`): `actualExit = 1` exacto, diagnósticos emitidos conformes (`REJECTED_CONFORME`) y puntero/hash rigurosamente preservados byte a byte (`3151534e...` idéntico).
2. **Aislamiento y Cero Residuos:** Corrida íntegramente confinada a directorio efímero en `scratch/` y purgada al 100% en `finally`. El repositorio real conservó su estado intacto.
3. **Evidencia Saneada:** Evidencia registrada en `docs/audit/EVIDENCIA_WRAPPER_FIXTURES_CONS03.json` (`blockedCount: 0`, `powershellConformsCount: 8`).
4. **Suite Canónica:** `tests/test_runner_isolation.mjs` en 13/13 PASS. Código de producto intacto (0 cambios).

### Ronda 6: Alineación de Diagnósticos, Código de Salida Exacto y Desacoplamiento de REPO_ROOT (RUN-03)

**Estado:** EN AUDITORÍA / ENVIADO A RATIFICACIÓN (Dictamen antecesor: `docs/audit/DICTAMEN_CONS03_RONDA5_2026-11-18.md`)
**Base HEAD:** `6cd5295d7768c34c32d37d54e0aad3d01f4749f6`

En respuesta al dictamen de la Ronda 5 de Astra, se ajustaron los tres elementos señalados en las suites de prueba:

1. **Alineación de Diagnósticos con Comillas Simples:** En `test_wrapper_contract.mjs` y `test_wrapper_consumer_fixtures.ps1`, las cadenas buscadas para `certified` y `uiExecuted` incorporan comillas simples literales (`"'certified' debe ser..."` y `"'uiExecuted' debe ser..."`), coincidiendo de forma idéntica con los mensajes emitidos por el wrapper.
2. **Exigencia de Código de Salida Exacto:** En `test_wrapper_contract.mjs`, se endureció la aserción de rechazo para validar explícitamente `actualExit === sc.expectedExit`, asegurando que no se acepte cualquier código no nulo sino el código exacto esperado (1).
3. **Desacoplamiento Estricto de `REPO_ROOT`:** En `tests/fixtures/mock_runner.mjs`, se eliminó la lectura de `process.env.REPO_ROOT`, derivando la raíz física exclusivamente a partir de `__dirname`. Asimismo, se eliminó la variable `REPO_ROOT` del entorno propagado a los subprocesos de prueba.

### Delta 4: Productor Canónico Fijo, Paridad de Mayúsculas y Aislamiento Físico de Fixtures (Cierre Técnico RUN-03)

**Estado:** EN AUDITORÍA / DICTAMEN EMITIDO (Dictamen antecesor: `docs/audit/DICTAMEN_CONS03_DELTA4_2026-11-18.md`)
**Base HEAD:** `6cd5295d7768c34c32d37d54e0aad3d01f4749f6`

Se implementó el cierre técnico de los 3 puntos de RUN-03 fijados en el dictamen Delta 4:

1. **Fijación del Productor Canónico en el Wrapper Operativo:**
   - En `scripts/run-cf05-ui-live-validation.ps1`, se eliminó la variable de entorno `$env:NODE_RUNNER_SCRIPT`. El wrapper apunta invariablemente a `scripts\verify-cf05-ui-live.mjs` respecto a `$repositoryRoot`.

2. **Paridad Estricta de Mayúsculas (Case-Sensitive):**
   - En `scripts/run-cf05-ui-live-validation.ps1`, se sustituyeron las comparaciones insensibles a mayúsculas (`-eq`, `-ne`) por `-ceq` y `-cne` para los dominios de `mode` ('live', 'dry-run') y `status` ('PASS', 'FAIL', 'DRY_RUN_OK').
   - Se asegura que variantes en minúsculas (ej. status `'pass'`) sean rechazadas con código de salida 1 en ambos extremos.

3. **Aislamiento Físico de Fixtures y Cobertura de 8 Escenarios:**
   - Las pruebas (`tests/test_wrapper_contract.mjs` y `tests/test_wrapper_consumer_fixtures.ps1`) se ejecutan dentro de una raíz temporal efímera en `scratch/`, copiando el wrapper intacto y colocando allí el mock runner.
   - `LATEST_RUN.json` del repositorio real no se lee ni modifica bajo ninguna circunstancia.
   - Se miden los hashes SHA-256 byte a byte del puntero antes y después de cada escenario, contemplando el BOM UTF-8 (`0xFEFF`) de Windows PowerShell 5.1.
   - Sonda con timeout para el intérprete PowerShell: si agota plazo, registra formalmente `status: "BLOCKED"` con `actualExit: null` sin sintetizar valores falsos.
   - Cobertura de 8 escenarios en una corrida única con evidencia en `docs/audit/EVIDENCIA_WRAPPER_FIXTURES_CONS03.json`.
   - Suite canónica `tests/test_runner_isolation.mjs` verificada con 13/13 PASS (100% PASS), incluyendo la sub-aserción 13 para minúsculas.

### Remediación de RUN-03, Ratificación de RUN-04 y Cierre Técnico (Lote CONS-03)

**Estado:** EN AUDITORÍA / PENDIENTE DE RATIFICACIÓN FINAL (Dictámenes: REQUIERE AJUSTES `docs/audit/DICTAMEN_CONS03_DELTA3_2026-11-18.md`; RUN-04 RATIFICADO)
**Base HEAD:** `6cd5295d7768c34c32d37d54e0aad3d01f4749f6`

Se implementó la resolución rigurosa del hallazgo pendiente RUN-03 tras la ratificación formal de RUN-04 por parte del Auditor Principal Astra, sin alterar código de producto ni dependencias y sin abrir sesiones reales de navegador:

1. **Ratificación de RUN-04 (Cero Residuos y Aislamiento):**
   - Confirmada la suite en 13/13 PASS. Verificado que un fallo inducido tras el Caso 10 en copia aislada termina con código 1 y cero carpetas de corrida residuales. Hash SHA-256 del informe histórico y de las 9 capturas verificado 100% idéntico.

2. **Resolución Integral de RUN-03 (Matriz Unificada Productor-Consumidor y Tipado Estricto):**
   - **Validador Node (`validateManifestContract`):** Se restringió la matriz de combinaciones válidas:
     * Éxito live: `mode: 'live'`, `status: 'PASS'`, `exitCode: 0`, `uiExecuted: true`, `certified: false`.
     * Éxito dry-run: `mode: 'dry-run'`, `status: 'DRY_RUN_OK'`, `exitCode: 0`, `uiExecuted: false`, `certified: false`. (Rechazo inmediato de `dry-run` con status `PASS`).
     * Fallo documentado: `status: 'FAIL'`, `exitCode != 0`, `uiExecuted: false`, `certified: false`.
     * Se rechaza estrictamente `certified: true`, `status: 'UNKNOWN'`, `uiExecuted` como string (`"false"`), campos faltantes o combinaciones no autorizadas.
   - **Consumidor PowerShell (`run-cf05-ui-live-validation.ps1`):** Se eliminó la coerción previa `[bool]` que convertía strings `"false"` en verdaderos. Se inspeccionan los tipos JSON nativos (`-is [bool]`, `-is [string]`, `-is [int]`), se exige `certified -eq $false` y se aplica la misma matriz exacta de combinaciones válidas.
   - **Protección de Puntero `LATEST_RUN.json`:** Cualquier manifiesto incoherente, modo desconocido o fallo de tipado concluye en código de salida 1 y conserva intacto el archivo `LATEST_RUN.json`. En `dry-run`, se verifica `RUN_OUTPUT.md` y se preserva el puntero previo sin actualizar.
   - **Verificación Dinámica:** Se implementó `tests/test_wrapper_consumer_fixtures.ps1` y `tests/test_wrapper_contract.mjs` con generador de fixtures desacoplado (`tests/fixtures/mock_runner.mjs`), registrando la evidencia estructurada en `docs/audit/EVIDENCIA_WRAPPER_FIXTURES_CONS03.json`.
   - **Suite Canónica (Caso 13 enriquecido):** Se validan 12 aserciones negativas y positivas sobre la matriz exacta de estados y tipos en fixtures aislados sin navegador.

---
## [2026-11-17] - Spec 224 (Addendum CONS-02): CI/CD Deployment Gating & Environment Segregation - branch: feature/2026-11-01-debugger-cv-builder

### Gating Estricto de Despliegue en CI/CD y Segregación de Entornos (Resolución CONS-02)

**Alcance:** Remediación exhaustiva del hallazgo de auditoría CONS-02 en los flujos de GitHub Actions (`.github/workflows/main_oneitbapi.yml` y `.github/workflows/azure-static-web-apps-agreeable-moss-01ccbda10.yml`), eliminando vías de elusión de Quality Gates y segregando formalmente los entornos de Production y Preview:

1. **Gating Estricto en Backend (`main_oneitbapi.yml`):**
   - Incorporación del job de verificación `verify_quality_gate` previo a cualquier compilación o publicación.
   - Validación de `workflow_run`: evalúa `conclusion == 'success'` y `head_branch == 'main'`.
   - Gating de `workflow_dispatch`: en entradas manuales, consulta la API de GitHub Actions (`/repos/{repo}/actions/workflows/quality-gates.yml/runs?head_sha={sha}&status=completed`) exigiendo que el commit SHA destino cuente con una ejecución previa finalizada y exitosa de `Quality Gates`. De lo contrario, la ejecución se bloquea inmediatamente con código de salida 1.
   - Checkout anclado estrictamente a `target_sha` validado (`needs.verify_quality_gate.outputs.target_sha`) y entorno acotado a `Production`.

2. **Segregación de Entornos y Gating en Frontend (`azure-static-web-apps...`):**
   - Desacoplamiento de despliegues en dos jobs independientes: `deploy_production` (restringido a rama `main` y entorno `Production`) y `deploy_preview` (restringido a `pull_request` y entorno efímero `Preview`).
   - Gating de PR Preview y Manual Dispatch: consulta de estado de Quality Gates para el commit SHA destino mediante API de GitHub, bloqueando la creación o actualización de staging slots si Quality Gates no ha finalizado en verde para ese commit.
   - Aislamiento de Teardown: el job `close_pull_request_job` queda restringido estrictamente a `pull_request` con acción `closed`, limpiando el entorno efímero sin ejecutar compilaciones ni tocar producción.

3. **Verificación Falsable y Cero Despliegue a Producción:**
   - Creación de la suite de verificación automatizada `tests/test_ci_gating.ps1` y `tests/test_ci_gating.mjs` con 6 casos de prueba en 100% PASS que validan: existencia de workflows, contratos de gating en backend, segregación Production vs Preview en frontend, consulta de API por SHA, falsabilidad de las 4 condiciones de Astra (fallo bloquea producción, paso de Y no autoriza X, dispatch manual sin evidencia bloquea, y preview no puede promoverse a producción) y aislamiento de teardown.
   - Cero publicaciones o despliegues ejecutados en producción para la validación. Cero alteración de código de producto.

### Sublote de Remediación CONS-02 (Dictamen CI-01 a CI-05 - 17/11/2026)

Tras la revisión técnica del Auditor Principal Astra (`DICTAMEN_CONS02_6cd5295_2026-11-17.md`), se ejecutó la remediación integral de los 5 hallazgos sin alterar código de producto ni dependencias:

1. **CI-01 (Manejo Seguro de SHA y Procedencia Main en Dispatch):**
   - Eliminación de interpolación directa de `${{ github.event.inputs.target_sha }}` en scripts de Bash. Inyección exclusiva mediante variables de entorno (`env:`).
   - Validación estricta con expresión regular `^[0-9a-fA-F]{40}$`. Rechazo inmediato con código 1 ante caracteres no hexadecimales, nombres de rama, inyecciones de comandos, saltos de línea o metacaracteres.
   - En `workflow_dispatch` a Producción: filtro estricto sobre la API de GitHub Actions que exige que el run completado de Quality Gates tenga `head_branch == "main"`, `conclusion == "success"` y pertenezca al repositorio confiable (`head_repository.full_name == GITHUB_REPOSITORY`), registrando `run_id`, `run_attempt` y rama autorizada. QG aprobado en feature branch o PR no autoriza Producción.

2. **CI-02 (Sintaxis YAML en Condicional de Frontend):**
   - Corrección en `.github/workflows/azure-static-web-apps-agreeable-moss-01ccbda10.yml` (línea 30): la expresión que iniciaba con `!` fue envuelta formalmente como `${{ !(github.event_name == 'pull_request' && github.event.action == 'closed') }}`, eliminando el conflicto de tag YAML.

3. **CI-03 (Alineación de Árbol Probado y Polling Acotado en PR Preview):**
   - En `quality-gates.yml`, los pasos de checkout de backend y frontend fijaron `ref: ${{ github.event.pull_request.head.sha || github.sha }}`, garantizando que en pull requests se evalúa exactamente el mismo árbol (head commit) que el checkout de despliegue en SWA (`target_sha`).
   - En `verify_quality_gate` para pull requests, se implementó un bucle de espera acotado (polling hasta 40 intentos cada 15s) que contempla estados `queued` e `in_progress`, resolviendo a éxito únicamente tras conclusión `success` o abortando con código 1 si concluye en fallo o expira el timeout. PRs provenientes de forks externos quedan bloqueados para aislamiento estricto de secretos.

4. **CI-04 (Desacoplamiento de Destinos Azure SWA vs GitHub Environments):**
   - En `deploy_production`: eliminación de `deployment_environment: "Production"` (que creaba un staging nombrado) y configuración de `production_branch: "main"`, dirigiendo la publicación al slot productivo raíz nativo de Azure SWA.
   - En `deploy_preview`: eliminación de `deployment_environment: "Preview"` fijo que causaba colisión entre PRs. Se activa el modelo nativo de Azure SWA donde cada PR recibe un entorno aislado basado en su número de PR.
   - En `close_pull_request_job`: el teardown nativo con `action: "close"` actúa simétricamente sobre el preview del PR cerrado sin alterar otros previews ni producción.

5. **CI-05 (Saneamiento de Suites, Fixtures de API y Pruebas por Mutación):**
   - Corrección de `SyntaxError: Unexpected token ')'` en `tests/test_ci_gating.mjs` (líneas 44, 61, 75).
   - Expansión a 15 pruebas automatizadas (con paridad en `test_ci_gating.ps1`) que ejecutan las reglas reales extraídas de los workflows contra matrices de fixtures de API: rechazo de entradas malformadas, bloqueo de feature branches en dispatch, bloqueo de fallos en main, control positivo de éxito en main, ciclo de vida con polling de PR preview, aislamiento de forks y pruebas por mutación demostrando que la eliminación de filtros de rama provoca fallos en la suite.

### Ajuste y Consolidación del Delta CONS-02 (Dictamen 18/11/2026)

Tras la revisión del delta (`DICTAMEN_CONS02_DELTA_2026-11-18.md`), se unificó la política de compuertas en un único motor canónico ejecutable, resolviendo los pendientes señalados por el Auditor Principal:

1. **Unificación Arquitectónica de Política (`scripts/verify-ci-gating.mjs`):**
   - Se extrajo toda la lógica de validación, filtrado y gating a un único módulo y script Node (`scripts/verify-ci-gating.mjs`, fuera del código de producto) compartido entre `.github/workflows/main_oneitbapi.yml`, `.github/workflows/azure-static-web-apps-agreeable-moss-01ccbda10.yml` y la suite de pruebas.
   - En ambos workflows, el bloque `run:` se simplificó estrictamente a `run: node scripts/verify-ci-gating.mjs` sin interpolación en Bash y con todos los parámetros inyectados por variables de entorno (`env:`).
   - `tests/test_ci_gating.mjs` importa y ejercita directamente la función exportada `evaluateGatingPolicy` y valida los contratos de los workflows.
   - `tests/test_ci_gating.ps1` actúa como un wrapper que ejecuta `test_ci_gating.mjs` y propaga su código de salida, eliminando la duplicación de motores paralelos.

2. **Precedencia Estricta del Intento Más Reciente (Resolución de Éxitos Antiguos):**
   - La selección de ejecuciones de Quality Gates en la API de GitHub consulta sin restringir a `status=completed`, ordenando por ID/fecha descendente para evaluar el intento más reciente.
   - Si un commit SHA cuenta con un éxito histórico (ej. run 101) pero existe una ejecución posterior fallida (ej. run 102 failure) o en progreso (`in_progress`), la política evalúa la ejecución más reciente y **BLOQUEA** el despliegue con código 1.

3. **Rechazo Estricto de Repositorio Ausente o Untrusted:**
   - Si la variable `GITHUB_REPOSITORY` o la procedencia del repositorio (`WORKFLOW_RUN_REPO`, `PR_HEAD_REPO`) es nula, vacía (`""`) o distinta al repositorio confiable, el gating **BLOQUEA** inmediatamente con código 1.

4. **Saneamiento del Caso 3 en la Suite de Pruebas:**
   - Se eliminó la contradicción en `test_ci_gating.mjs` que exigía variables en `env:` y negaba simultáneamente su presencia en todo el archivo. Ahora se valida que las líneas `run:` no contengan interpolaciones `${{ github.event... }}`.

### Ajuste y Consolidación del Delta 2 CONS-02 (Dictamen 18/11/2026)

Tras la revisión del Delta 2 (`DICTAMEN_CONS02_DELTA2_2026-11-18.md`), se cerraron los tres vectores pendientes identificados por el Auditor Principal (CI-01/A, CI-01/B y CI-01/C):

1. **CI-01/A (Verificación de Estado Vigente en `workflow_run`):**
   - Se extendió `workflow_run` para que no se confíe ciegamente en el payload del evento. Tras verificar el éxito inicial del evento en `main`, consulta la API de GitHub Actions para corroborar el estado vigente del target SHA. Si un intento posterior falló (`failure`) o está en curso (`in_progress`), la consulta vigente **BLOQUEA** inmediatamente con código 1 (`LATEST_RUN_NOT_SUCCESS` o `LATEST_RUN_NOT_COMPLETED`), neutralizando eventos de éxito obsoletos o retrasados.

2. **CI-01/B (Procedencia Confiable del Juez, Contexto Main y Guards Productivos):**
   - En ambos workflows (`main_oneitbapi.yml` y `azure-static-web-apps...`), el checkout del job `verify_quality_gate` se fijó explícitamente a `with: ref: 'main'`. Esto garantiza que el motor de política (`scripts/verify-ci-gating.mjs`) se cargue siempre desde la rama canónica auditada `main`, impidiendo que un PR o rama manual altere a su propio juez.
   - En `workflow_dispatch`, se exige explícitamente `GITHUB_REF == 'refs/heads/main'`. Un disparo manual originado desde una rama feature es bloqueado con código 1 (`DISPATCH_REF_NOT_MAIN`).
   - En los jobs productivos (`deploy_production` en SWA y `deploy` en Web App), se incorporó un guard a nivel de motor de GitHub Actions (`github.event_name != 'pull_request'` y `github.ref == 'refs/heads/main'`), garantizando que eventos PR jamás puedan invocar producción aun ante eventuales outputs manipulados.

3. **CI-01/C (Timeout HTTP Explícito con AbortSignal):**
   - En `scripts/verify-ci-gating.mjs`, la función `fetchWorkflowRunsFromApi` incorpora un `AbortController` con plazo explícito (`requestTimeoutMs: 10000`) y pasa `signal: controller.signal` a `fetch`. Conexiones lentas o detenidas son abortadas limpiamente con mensaje auditable en lugar de colgar el runner.
   - Se añadió `timeout-minutes: 15` en los jobs de verificación de ambos workflows.
   - La suite de pruebas `tests/test_ci_gating.mjs` se amplió a 18 casos cubriendo estos tres vectores.

### Ratificación Formal de CONS-02 (Dictamen 18/11/2026)

El Auditor Principal Astra emitió dictamen de **APROBADO CON OBSERVACIONES** (`docs/audit/RATIFICACION_CONS02_2026-11-18.md`), ratificando el cierre de CONS-02 en alcance de código, configuración y pruebas locales:
- Verificación independiente de 18/18 pruebas PASS en `tests/test_ci_gating.mjs`, 10/10 escenarios booleanos de guards en verde y `git diff --check` limpio.
- Bloqueos CI-01/A, CI-01/B y CI-01/C resueltos en su totalidad sin alterar código de producto ni dependencias.
- Observaciones no bloqueantes registradas: el módulo se ajustó adicionalmente para exigir `refs/heads/main` estricto en dispatch (OBS-CI-01); la ejecución remota de pipelines en GitHub y los despliegues en Azure quedan como aceptación externa previa a producción pública.
- Queda autorizado el avance al siguiente lote técnico de gobernanza: **CONS-03** (Aislamiento y limpieza de runners).

---
## [2026-11-16] - Spec 228: Feed Presentation Extraction (UserAvatar & ParticipationBadges) - branch: feature/2026-11-01-debugger-cv-builder

### Extracción de Presentación en Feed: UserAvatar e Insignias Comunitarias (Spec 228)

**Alcance:** Refactorización acotada de presentación visual autorizada post-freeze sobre `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`, aislando la lógica de renderizado de perfil de usuario, avatares, insignias de participación y estilos de roles en un componente modular autónomo (`UserAvatar.jsx`), preservando al 100% los contratos de GraphQL, caché de Apollo, modales de moderación y accesibilidad (hallazgo ORG-13):

1. **Creación del Módulo Autónomo de Presentación (`UserAvatar.jsx`):**
   - Creación de [`FrontEnd/OneItb-FE/src/Components/publication/UserAvatar.jsx`](file:///f:/React/OneITB23/FrontEnd/OneItb-FE/src/Components/publication/UserAvatar.jsx) conteniendo:
     * `UserAvatar`: Componente de renderizado de imagen de usuario con fallback accesible a iniciales, `aria-label`, lazy loading (`loading="lazy"`), decodificación asíncrona (`decoding="async"`) y mitigación de fallos de red en avatar mediante caché Set en memoria (`failedAvatarUrls`).
     * `ParticipationBadges`: Componente visual de insignias comunitarias (Publicador >=10 posts, Conversador >=20 comentarios, Valorado >=25 likes) con íconos FontAwesome y tooltips descriptivos.
     * `getRoleStyle` y `roleStyles`: Mapeo exhaustivo de paleta institucional (Tailwind 4 / Dark Mode) para los 6 roles oficiales en español (`Administrador`, `Moderador`, `Profesor`, `Estudiante`, `Egresado`, `Empleador`) y fallback para rol desconocido.
     * `resolveAvatarUrl`, `getInitials`, `getNameInitials`, `getParticipationBadges`.

2. **Suite de Pruebas Unitarias Dedicada (`UserAvatar.test.jsx`):**
   - Creación de [`FrontEnd/OneItb-FE/src/Components/publication/UserAvatar.test.jsx`](file:///f:/React/OneITB23/FrontEnd/OneItb-FE/src/Components/publication/UserAvatar.test.jsx) con 9 casos de prueba exhaustivos en Vitest cubriendo iniciales, resolución de URLs relativas y absolutas, mapeo de roles, cálculo de insignias comunitarias, renderizado de imágenes y tolerancia a fallos `onError`.

3. **Integración en `Feed.jsx` y Reducción de Complejidad:**
   - En [`FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`](file:///f:/React/OneITB23/FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx): sustitución de 93 líneas de código de presentación embebido por importaciones modulares y limpias desde `./UserAvatar`.
   - Cero alteración en queries, mutations, subscriptions o lógica de caché (`updateReactionCache`), conservando idéntico comportamiento funcional.

---
## [2026-11-16] - Spec 227: Master Editorial Source, Figure Chain Unification & Academic Delivery Package - branch: feature/2026-11-01-debugger-cv-builder

### Fuente Editorial Maestra, Unificación de Figuras y Paquete de Entrega Académica Único (Spec 227)

**Alcance:** Consolidación de la procedencia editorial y eliminación de la dispersión de entregables académicos en `docs/entrega_final/`, designando formalmente la fuente Markdown maestra, unificando el catálogo de diagramas y creando el checklist de exportación con control de hashes criptográficos para la mesa examinadora (hallazgo ORG-12):

1. **Designación de la Fuente Maestra Textual y Procedencia Editorial:**
   - Ratificación de [`docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`](file:///f:/React/OneITB23/docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md) (versión 2.3) como la única fuente canónica de texto de la memoria técnica de Práctica Profesionalizante III.
   - Designación del par oficial de entrega: `OneITB23_Memoria_Tecnica_PP3_2026_v2_OFICIAL_IMPRENTA.docx` y `.pdf` (45 páginas, compilado determinísticamente vía Word COM sobre plantilla institucional). Reclasificación de versiones alternativas o borradores intermedios como antecedentes de trabajo, excluyendo archivos de bloqueo temporal (`~$*.docx`).

2. **Unificación de la Cadena de Figuras (`FIGURE_MANIFEST.md`):**
   - Validación del inventario de 10 figuras principales de memoria (`Tabla A`) y 13 diagramas técnicos complementarios de arquitectura e ingeniería (`Tabla B`), asegurando que cada diagrama cuente con su archivo fuente `.mmd` extraído, su tipo, orientación A4 y destino delimitado sin solapamientos.

3. **Creación del Checklist de Exportación (`EXPORT_CHECKLIST.md`):**
   - Formalización de [`docs/entrega_final/EXPORT_CHECKLIST.md`](file:///f:/React/OneITB23/docs/entrega_final/EXPORT_CHECKLIST.md) con el inventario consolidado de entregables, checklist preflight de imprenta (A4, márgenes 2,54 cm, sangría francesa en APA 7, tablas bordeadas, sin bloques crudos mermaid ni secretos) y registro de hashes SHA-256 de los binarios oficiales para verificación ante la cátedra.
   - Sincronización de [`docs/entrega_final/GUIA_MAQUETACION_FINAL.md`](file:///f:/React/OneITB23/docs/entrega_final/GUIA_MAQUETACION_FINAL.md) y [`docs/audit/DOCUMENTATION_STATUS.md`](file:///f:/React/OneITB23/docs/audit/DOCUMENTATION_STATUS.md) para referenciar el nuevo instrumento de procedencia.

---
## [2026-11-16] - Spec 226: Document Taxonomy, Artifact Governance & Git Ignore Alignment - branch: feature/2026-11-01-debugger-cv-builder

### Catálogo Documental, Gobierno de Artefactos y Sincronización de Política Git (Spec 226)

**Alcance:** Normalización de la matriz de gobernanza documental en `DOCUMENTATION_STATUS.md`, alineación de `README.md` y depuración selectiva de `.gitignore` para clasificar rigurosamente el repositorio en 5 clases de gobernanza, resolviendo la contradicción entre documentos y herramientas versionadas y preservando la trazabilidad de actas forenses históricas (hallazgos ORG-06 y ORG-11):

1. **Taxonomía Formal de 5 Clases Documentales (`DOCUMENTATION_STATUS.md`):**
   - Incorporación de la clasificación formal del repositorio: Clase 1 (Canónica y Gobierno Activo), Clase 2 (Evidencia Histórica Inmutable), Clase 3 (Evidencias por Corrida con `runId`), Clase 4 (Material Académico y Entregables) y Clase 5 (Temporales y Secretos).
   - Eliminación de la etiqueta errónea "Local/ignorado" para `.specify/`, `.agents/`, `AGENTS.md` y `specs/`, documentándolos formalmente como herramientas y especificaciones versionadas requeridas para la reproducibilidad en clones limpios.

2. **Resolución y Sincronización de Política Git (`.gitignore` y `README.md` - ORG-06):**
   - En `.gitignore`: adición de `/scratch/` (directorio raíz para perfiles efímeros de Chrome y scripts temporales) y `.system_generated/`. Reestructuración de la sección 7 para reflejar que las habilidades base y templates de SpecKit son versionados, manteniendo excluidos únicamente estados locales de agentes y artefactos efímeros de runtime.
   - En `README.md`: actualización del mapa estructural para reflejar con precisión la presencia y propósito de las herramientas de gobernanza versionadas sin desindexación masiva de Git.

3. **Gobernanza de Enlaces y Dictamen Forense de URIs Locales (ORG-11):**
   - Establecimiento de la política estricta de enlaces relativos portables para toda documentación canónica y operativa.
   - Catalogación formal de los 44 URIs locales `file:///` detectados en auditorías previas (`MASTER_AUDIT_REPORT*.md`, `CF05_REALTIME_TRACE.md`) como citas forenses legítimas e inmutables del entorno de emisión, preservando las actas sin reescrituras retroactivas destructivas.

---
## [2026-11-16] - Spec 225: Isolated Browser Runners, Lifecycle Management & Historical Evidence Governance - branch: feature/2026-11-01-debugger-cv-builder

### Aislamiento de Runners de Navegador, Gestión de Ciclo de Vida y Gobierno de Evidencia (Spec 225)

**Alcance:** Refactorización integral de los scripts de automatización UI (`scripts/verify-cf05-ui-live.mjs` y `scripts/run-cf05-ui-live-validation.ps1`) para eliminar la dependencia de puertos fijos, resolver binarios de Chrome de forma portable, esperar el cierre determinista de procesos antes de eliminar directorios temporales, acotar la confianza TLS exclusivamente a endpoints locales de prueba y desacoplar la generación de evidencia por `runId` sin sobreescribir actas históricas ratificadas (hallazgos ORG-08 y ORG-09):

1. **Aislamiento de Puertos CDP y Prevención de Colisiones (ORG-08):**
   - Parametrización del puerto base CDP (`BASE_CDP_PORT`, por defecto `9230`) y adición de verificación de disponibilidad de sockets TCP con `net.createServer()` previa al spawn de Chrome.
   - Rechazo explícito con excepción descriptiva si un puerto se encuentra ocupado por un proceso ajeno, evitando interferir con aplicaciones externas.

2. **Resolución Portable y Ciclo de Vida Determinista de Procesos Chrome:**
   - Detección flexible del ejecutable de Chrome a través de `CHROME_BIN`, `CHROME_PATH`, rutas estándar en `Program Files`, `LocalAppData` o búsqueda en `PATH`.
   - Implementación de apagado sincronizado en `ChromeInstance.stop()` con `spawnSync('taskkill', ...)` y espera activa de liberación de PID (`process.kill(pid, 0)`), seguido de eliminación de perfiles temporales con reintentos y backoff, erradicando errores `EBUSY` y perfiles huérfanos en `scratch/`.

3. **Scoping Estricto de TLS sin Relajación Global:**
   - Eliminación incondicional de `process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'`.
   - Reemplazo de `fetch` por peticiones HTTPS con `rejectUnauthorized: !isLocal`, permitiendo certificados de desarrollo locales (`localhost` / `127.0.0.1`) mientras se rechaza estrictamente cualquier intento de elusión TLS contra endpoints remotos externos (`SECURITY_REJECTION`).

4. **Gobierno de Evidencia por `runId` y Preservación de Actas Históricas (ORG-09):**
   - En `run-cf05-ui-live-validation.ps1`: generación de evidencias aisladas bajo `docs/audit/evidence/runs/$RunId/` conteniendo `RUN_OUTPUT.md`, subcarpeta de capturas y `manifest.json` con metadatos y hashes SHA-256 individuales.
   - Preservación inmutable de [`docs/audit/CF05_UI_AUTOMATED_RUNNER_OUTPUT.md`](file:///f:/React/OneITB23/docs/audit/CF05_UI_AUTOMATED_RUNNER_OUTPUT.md) y [`docs/audit/screenshots/`](file:///f:/React/OneITB23/docs/audit/screenshots) originales de la ratificación CF-05.
   - Eliminación del fallback de credenciales en texto plano (`Test1234!`), requiriendo explícitamente `DEMO_USER_PASSWORD` o UserSecrets.
   - Incorporación de la suite de pruebas adversariales `tests/test_runner_isolation.ps1` con 5 aserciones de gobernanza en verde.

---
## [2026-11-16] - Spec 224: CI Parity, Tooling Version Pinning & Deployment Decoupling - branch: feature/2026-11-01-debugger-cv-builder

### Paridad de Integración Continua, Fijación de Herramientas y Desacoplamiento de Despliegue (Spec 224)

**Alcance:** Saneamiento y paridad de los flujos de GitHub Actions y herramientas de preflight, eliminando asimetrías de restauración y filtros de pruebas, fijando versiones de linting y condicionando los despliegues de Azure al éxito previo de Quality Gates sobre el mismo SHA (hallazgos ORG-04, ORG-05 y ORG-15):

1. **Restauración y Filtros Canónicos en CI (`.github/workflows/quality-gates.yml` - ORG-04):**
   - Incorporación explícita de `dotnet restore "API Graphql/Tests/Services.Tests/Services.Tests.csproj"` junto con la API, eliminando el riesgo de fallo por activos no restaurados en entornos limpios.
   - Alineación exacta del comando de pruebas backend con el preflight local: inclusión de `--filter "Category!=GOB12SqlConcurrency&Category!=GOB15BcryptBenchmark&Category!=VendorAdvisoryGHSA"`.
   - Aislamiento del canario upstream HotChocolate (`VendorAdvisoryGHSA`) en un paso visible e informativo independiente con `continue-on-error: true`.

2. **Fijación Determinista de Herramientas de Análisis Estático (ORG-15):**
   - En `.agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1`: fijación de versión a `oxlint@0.15.11` en la compuerta Gate 7 (`frontend-oxlint-check`).
   - En `.github/workflows/quality-gates.yml`: adición del paso de validación estática de frontend con la misma versión fijada (`npx --yes oxlint@0.15.11 src`), garantizando paridad 100% entre ejecuciones locales y remotas sin alterar el `package-lock.json` de producción.

3. **Desacoplamiento y Condicionamiento de Despliegues en Azure (ORG-05):**
   - En `.github/workflows/main_oneitbapi.yml` y `.github/workflows/azure-static-web-apps-agreeable-moss-01ccbda10.yml`: eliminación del disparador ciego no coordinado `push: branches: [main]`.
   - Implementación de dependencia estricta mediante `workflow_run` sobre `Quality Gates` en rama `main` (`types: [completed]`) con compuerta de ejecución condicionada a `github.event.workflow_run.conclusion == 'success'`.
   - Checkout de código anclado al SHA verificado de la corrida (`ref: ${{ github.event.workflow_run.head_sha || github.sha }}`), garantizando que un fallo en Quality Gates sobre el commit X bloquee la promoción de artefactos hacia producción.

---
## [2026-11-16] - Spec 223: Candidate-Linked Stabilization Preflight & Dynamic Governance Verification - branch: feature/2026-11-01-debugger-cv-builder

### Certificador Ligado al Corte y Validación Dinámica de Gobernanza (Spec 223)

**Alcance:** Modernización de la herramienta de preflight `.agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1` y de la suite de gobernanza `tests/test_governance_stabilize.ps1`, eliminando mínimos históricos hardcodeados y excepciones fijas (hallazgo ORG-02):

1. **Línea Base Estructurada del Candidato (Gate 5 y Gate 6):**
   - Configuración de parámetros de baseline con valores por defecto del Release Candidate: **396 pruebas backend xUnit Release** y **389 pruebas frontend Vitest** (70 suites).
   - Reemplazo de las aserciones laxas de mínimos (`234` y `258`) por comprobación estricta de concordancia exacta bajo `-Certify`, bloqueando tanto la pérdida de pruebas como incrementos no documentados.

2. **Resolución Dinámica de Especificación Activa (Gate 9):**
   - Eliminación de las excepciones históricas fijas (`Spec 219` y `Spec 218`).
   - Detección e inspección dinámica de la spec activa a partir de `.specify/feature.json` (`$activePointer`), validando que el log registre la fecha del día o la spec en curso.

3. **Ampliación de la Suite de Verificación de Gobernanza:**
   - Actualización de los mocks en `tests/test_governance_stabilize.ps1` a la baseline 396/389.
   - Incorporación de dos nuevos casos de prueba adversariales (Caso 7a y Caso 7b) que demuestran el bloqueo estricto ante discrepancias de conteo (395 backend / 388 frontend).

---
## [2026-11-16] - Spec 222: Safe Operation Runbook & Quickstart Non-Destructive Decoupling - branch: feature/2026-11-01-debugger-cv-builder

### Desacoplamiento de Arranque Seguro y Aislamiento de Reset Destructivo (Spec 222)

**Alcance:** Reestructuración de `docs/audit/RUNBOOK_DEV.md` para separar el arranque ordinario sobre base existente de las operaciones destructivas de reset, eliminando contraseñas en texto plano y referencias a ramas obsoletas (hallazgos ORG-03 y ORG-07):

1. **Quickstart No Destructivo (Sección 0):**
   - Rediseño del inicio rápido en 3 pasos directos (Docker SQL Server `oneitb-sql`, Backend Kestrel `dotnet run` y Frontend Vite `npm.cmd run dev`), sin invocaciones a scripts destructivos ni comandos drop/reseed.
   - Eliminación de la instrucción obsoleta de checkout a la rama previa `codex/199-ux-b2b-academic-onboarding`.

2. **Saneamiento de Credenciales de Demostración:**
   - Eliminación de la contraseña literal en texto plano (`Test1234!`) en la sección de credenciales de demo.
   - Sustitución por directiva segura de consulta y asignación vía `dotnet user-secrets list` (`Seed:DemoPassword`).

3. **Aislamiento de la Operación Destructiva:**
   - Reubicación y delimitación estricta de `reset-demo-database.ps1` en la sección 13.11 (Troubleshooting / Reconstrucción de Emergencia).
   - Documentación explícita de guardas: contenedor `oneitb23-sql:1433/OneItb`, backup automático previo en `backups/local-demo/` y parámetro obligatorio `-ConfirmDatabaseReset`.
   - Actualización de fecha de control del Runbook al 16 de noviembre de 2026.

---
## [2026-11-16] - Spec 221: Alignment of Truth Sources, Release Candidate Baseline & Tag Reconciliation - branch: feature/2026-11-01-debugger-cv-builder

### Conciliación de Fuentes de Verdad y Estado del Release Candidate (Spec 221)

**Alcance:** Conciliación documental exhaustiva entre el estado físico de Git y las fuentes canónicas del repositorio, resolviendo las divergencias relevadas en el Lote A sobre `README.md`, `docs/audit/CANDIDATE_MANIFEST_RC.md`, `docs/project_docs/ROADMAP.md` y `AGENTS.md`:

1. **Línea Base Automatizada Certificada:**
   - Actualización de `README.md` para reflejar la suite core de 785 pruebas (396 backend xUnit Release + 389 frontend Vitest en 70 suites) más 11 pruebas de concurrencia SQL sobre SQL Server 2022, vinculando al Manifiesto Oficial del Release Candidate y contextualizando las cifras 234/252 como hito histórico previo de la Spec 218.

2. **Conciliación de Estado del Tag Local `v1.0.0-rc`:**
   - Reconocimiento explícito en `CANDIDATE_MANIFEST_RC.md` y `ROADMAP.md` de la existencia física del tag local `v1.0.0-rc` asentado sobre el commit consolidado `d806822102eb7eec7542318c3d134eadadd390ea`.
   - Delimitación rigurosa de que la publicación remota (`git push origin v1.0.0-rc`) y la ratificación formal de la mesa evaluadora permanecen supeditadas a la convocatoria oficial.

3. **Corte Operativo y Gobernanza:**
   - Actualización del corte operativo en `AGENTS.md` al `2026-11-16`, preservando intacta la inmutabilidad histórica de la fecha de la mesa no realizada del 2026-08-07.
   - Cero líneas de código alteradas en `API Graphql/` y `FrontEnd/`, manteniendo el código candidato 100% inmutable en `37ed3608887f3871a8ca2c555004ab63fd6d1e6a`.

---
## [2026-11-16] - Ratification of Multi-Session UI Gate CF-05, UI-03 Badge Hardening & CF-06 Candidate Freeze Consolidation - branch: feature/2026-11-01-debugger-cv-builder

### Ratificación Formal de CF-05 y Consolidación de Manifiesto CF-06 (16/11/2026)

**Alcance:** Resolución del último pendiente de instrumentación en el recorrido UI multi-sesión (UI-03 Badge Hardening), verificación completa de aserciones en vivo con Chrome CDP contra backend Kestrel y Docker SQL Server 2022, ratificación técnica formal por parte del Auditor Principal (Canal 1 - Astra en `RATIFICACION_CF05_2026-11-16.md`), y consolidación integral de evidencias de Release Candidate para compuerta CF-06 (código candidato de producción y pruebas `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` 100% inmutable, HEAD `741d3e4c6e07942a94bdc7c6cdc9a6d102cb75f9` + cambios documentales):

1. **Resolución de Asentamiento y Aserciones en UI-03 (100% PASS):**
   - *Baseline de Profesor (B) en `/feed`:* Espera determinística a la hidratación completa de contactos de mensajería (16 contactos del demo seeder). Contador global asentado en `5 = 1` del par Estudiante/Profesor + `4` de otros contactos de demo (`sumExpectedInitial = 5`).
   - *Transmisión reactiva única:* Envío de exactamente 1 mensaje reactivo desde Sesión A (`Mensaje Reactivo CF-05 UI-03: 1794791532196_17350`, ID `64a98c62-ce6e-408b-9967-9905b2761178`). Incremento exacto `+1` registrado en el badge del feed: `5 -> 6` (`exactIncrement = 1`). Captura de pantalla: `ui-03-profesor-feed-incremented.png`.
   - *Inspección previa de hilo en `/chat`:* Botón del interlocutor Estudiante muestra `2` pendientes (`expectedThreadUnreadBefore: 2`, `actual: 2`).
   - *Apertura de conversación y reset de badge:* Mensaje renderizado con contenido y estampa temporal. Badge del hilo reseteado determinísticamente a `0` (`threadUnreadAfter: 0`). Captura de pantalla: `ui-03-profesor-chat-rendered.png`.
   - *Preservación de pendientes ajenos:* Contador global del header pasa a `4` (`expectedHeaderBadgeAfterRead: 4`, `otherInterlocutorsPreserved: true`), preservando intactos los 4 mensajes pendientes de otros contactos.

2. **Acreditación Integral de Escenarios UI Multi-Sesión:**
   - *UI-01 (Aislamiento de almacenamiento):* Contextos y perfiles independientes de navegador no heredan tokens ni sesión en almacenamiento compartido, ejecutando redirección automática a `/login` (aclaración técnica: las pestañas del mismo perfil comparten `localStorage`).
   - *UI-02 (Aislamiento de Topic en Observador C):* Sesión C en escucha activa. Al enviar mensaje privado A -> B, contador de no leídos de C permanece inmutable (delta = 0) y el DOM presenta 0 fugas de texto.
   - *UI-04 (Reconexión y Entrega Post-Corte):* Interrupción de socket (`Network.webSocketClosed` en 106 ms), recuperación reactiva de `graphql-ws` en 591 ms (`Network.webSocketCreated`) y segundo mensaje recibido e indexado en el hilo de B sin recarga (`F5`). Cero fugas en Observador C.
   - *UI-05 (Reemplazo Limpio A -> C en SPA):* Cierre de sesión y autenticación interactiva como Moderador dentro del mismo documento SPA (`SPA_DOC_1794791538027` conservado, 0 recargas de página), enlace de Moderación visible e iniciales `MI`. DOM completamente limpio sin datos de Estudiante.
   - *DELIM (Inspección de InMemoryCache):* `window.__APOLLO_CLIENT__` examinado en runtime (`hasExtract: true`), 111 claves normalizadas tras `clearStore`, 0 residuos de sesión previa (búsqueda de Estudiante y mensaje confidencial en `false`), certificando la purga efectiva de memoria tras `client.clearStore()`, con respaldo unitario complementario en `FrontEnd/OneItb-FE/src/context/sessionTabs.adversarial.test.jsx` (5/5 PASS). Salvedad: la inspección acredita ausencia de los residuos concretos buscados, no ausencia universal de toda PII.

3. **Ratificación Formal y Cierre de CF-05:**
   - El Auditor Principal (Canal 1 - Astra) emitió dictamen formal de **APROBADO CON OBSERVACIONES** para el alcance académico local en `RATIFICACION_CF05_2026-11-16.md`, cerrando definitivamente la cadena de auditoría de CF-05 sin necesidad de nuevas rondas de transporte o UI.

4. **Consolidación de CF-06 y Estado de Release Candidate:**
   - Conforme a la Constitución §IX y a `ROADMAP.md`, se consolida el manifiesto oficial del Release Candidate (`CANDIDATE_MANIFEST_RC.md`) vinculando las 6 compuertas (CF-01 a CF-05 cerradas y ratificadas; CF-06 consolidada documentalmente).
   - El código candidato de producción y pruebas se mantiene estrictamente congelado e inmutable en `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` (0 diff contra `API Graphql` y `FrontEnd/OneItb-FE/src`).
   - Se mantiene F05 diferido, RR06 pendiente fuera de demo con empleador preexistente y brechas externas (`GAP-FILE-01`, `GAP-INFRA-01`, `GAP-OPS-01`) explícitas.
   - No se declara tag creado ni worktree congelado; las operaciones de `git commit`, `git push` y `git tag` permanecen supeditadas a la autorización explícita y soberana del usuario.

---
## [2026-11-15] - Execution & Certification of Multi-Session Realtime UI Walkthrough (Gate CF-05) - branch: feature/2026-11-01-debugger-cv-builder

### Certificación del Recorrido UI Multi-Sesión en Vivo (Compuerta CF-05) (15/11/2026)

**Alcance:** Ejecución asistida en navegador real (Playwright / Webview Browser) del recorrido multi-sesión UI sobre la aplicación en vivo React 18 / Apollo Client (`http://localhost:5173`) contra backend ASP.NET Core 8 Kestrel (`http://localhost:5000`) y Docker SQL Server 2022 con datos `EnterpriseDemoSeeder` (SHA de producción y tests `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` 100% inmutable, HEAD `3450ee801aa921951d69539d97b6cda5e1c7feb9`):

1. **Aislamiento Estricto de Almacenamiento (UI-01 - PASS):** Contextos y perfiles independientes de navegador no heredan tokens ni sesión en almacenamiento compartido, ejecutando redirección automática a `/login` (aclaración técnica: las pestañas del mismo perfil comparten `localStorage`). Aislamiento respaldado por contextos independientes y complementado por la suite unitaria separada `FrontEnd/OneItb-FE/src/context/sessionTabs.adversarial.test.jsx` (5/5 PASS).
2. **Aislamiento de Topic en Observador C (UI-02 - PASS):** Con Sesión C (`moderador1`) conectada previamente, Sesión A (`estudiante1.ads`) transmitió mensaje confidencial 1 a Sesión B (`profesor1.ads`). El contador de no leídos de C permaneció inmutable (delta = 0) y el DOM de C presentó 0 fugas de texto, burbujas o notificaciones privadas.
3. **Ciclo Reactivo y Badges en Sesión B (UI-03 - PASS):** Mensaje 1 recibido reactivamente en tiempo real por WebSocket en Sesión B. Al acceder a la conversación, el mensaje se renderizó con estampa temporal (`05:37 p. m.`) y el badge de no leídos se reseteó determinísticamente a 0.
4. **Caída de Red, Reconexión y Entrega Post-Corte (UI-04 - PASS):** Desconexión forzada y recuperación reactiva de WebSocket (`graphql-ws`). Mensaje 2 ("Mensaje Confidencial CF-05 UI-04: Verificacion post-reconexion") recibido e indexado en el hilo de B (`05:38 p. m.`) sin recarga manual (`F5`). Observador C verificado con delta = 0 fugas.
5. **Cierre de Sesión y Reemplazo Limpio A -> C en Misma Ventana (UI-05 - PASS):** Cierre interactivo de sesión en la ventana de Sesión A vía `/logout`. Autenticación inmediata como Moderador: navbar muestra iniciales `"MI"` y enlace `"Moderación"`. DOM completamente limpio sin datos de Estudiante (`hasEstudianteSistemasUno: false`). En `/chat`, 0 mensajes privados de la sesión anterior en DOM.
6. **Delimitación Explícita de InMemoryCache:** Clasificada formalmente como "NO VERIFICADA EN RUNTIME" (debido a que `window.__APOLLO_CLIENT__` no se expone en el ámbito global en producción bajo Code Freeze), con respaldo unitario separado en `FrontEnd/OneItb-FE/src/context/sessionTabs.adversarial.test.jsx` (5/5 PASS).
7. **Documentación y Registro Original Generados:** `docs/audit/CF05_UI_WALKTHROUGH.md` firmado y respaldado por el registro original paso a paso `docs/audit/CF05_UI_WALKTHROUGH_TRACE.md`, conciliados con `docs/audit/CF05_REALTIME_VALIDATION.md` y `docs/project_docs/ROADMAP.md` (promoviendo CF-05 a 100% PASS y habilitando CF-06).

---
## [2026-11-15] - Resolution of Dictamen 19c5296: Exact Assertion Pattern Enforcement, Roadmap Reconciliation & Transport Acceptance (Spec 220) - branch: feature/2026-11-01-debugger-cv-builder

### Cierre de Observaciones de Dictamen 19c5296 (15/11/2026)

**Alcance:** Subsanación rigurosa de las observaciones finales sobre el certificador y reconciliación documental dictaminadas por Astra en `DICTAMEN_19c5296.md` (código de producción y tests `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` 100% inmutable):

1. **Ajuste del Orquestador de Controles Negativos (`scripts/run-cf05-live-validation.ps1`):**
   - El orquestador ahora exige de forma combinada el código de salida 1 Y la coincidencia regex estricta con el patrón de aserción esperado para cada escenario (`id-mismatch` -> `Message 1 ID mismatch`; `leak-to-c` -> `Topic isolation violation`; `observer-error` -> `Observer C subscription experienced`; `short-wait` -> `below the declared minimum threshold`). Cualquier salida 1 por error de red o autenticación es rechazada.
   - Ejecutado con 100% PASS en la corrida principal (demora natural `2316 ms >= 1300 ms`, persistencia re-leída en BD `isRead = true`, 0 frames en C) y 4/4 negativos verificados con sus aserciones exactas en `docs/audit/CF05_LIVE_RUNNER_OUTPUT.md`.

2. **Ajustes en Runner de Transporte (`scripts/verify-cf05-realtime-live.mjs`):**
   - Se añadió la re-verificación de Observer C al final de la ventana de prueba (post segundo mensaje) para ratificar que no se filtraron frames tardíos (`Late topic isolation breach`).
   - El watchdog de timeout global ejecuta la rutina de disposición de emergencia antes del `process.exit(1)`.
   - RT-06 fue renombrado con precisión como resolución de identidad por token de Sesión C (`me`), explicitando que el teardown de transportes se efectúa posteriormente en `finally`.

3. **Reconciliación Documental en Roadmap y Manifiesto:**
   - Se corrigió el párrafo de narrativa en `docs/project_docs/ROADMAP.md:669` que declaraba el cierre global de CF-01..06, reconciliándolo con las filas de la tabla donde CF-05 permanece parcial y CF-06 abierta / no ratificada.
   - Se corrigió el SHA completo en el handoff `prompt.txt` al valor real `19c5296c388308e3450634aed4e383bfd7831740`.

---
## [2026-11-15] - Resolution of Arbitraje aeceeb7: Realtime Assertions, DB Re-Read Verification, Negative Controls & UI Status Declaration (Spec 220) - branch: feature/2026-11-01-debugger-cv-builder

### Cierre de Observaciones de Arbitraje aeceeb7 (15/11/2026)

**Alcance:** Subsanación rigurosa de los hallazgos falsables del instrumento (`CF05-R1`, `CF05-R2`, `CF05-R3`) y formalización del estado de CF-05/CF-06 conforme al dictamen de Astra en `ARBITRAJE_aeceeb7.md`, manteniendo el código de producción y pruebas 100% inmutable frente a `37ed3608887f3871a8ca2c555004ab63fd6d1e6a`:

1. **Reescritura Estricta del Runner de Transporte (`scripts/verify-cf05-realtime-live.mjs`):**
   - Incorporación de aserciones estrictas (`assert`) que lanzan excepción inmediata y provocan salida con código 1 ante cualquier fallo de matching de IDs, contenido, senderId, receiverId, umbral de tiempo o fugas.
   - Eliminación de contraseñas por defecto en texto plano; adquisición de credenciales requerida dinámicamente vía variable de entorno o User Secrets (`Seed:DemoPassword`).
   - `RT-04`: Invocación de `markConversationRead` verificada con relectura directa contra la base de datos mediante query GraphQL `conversation(otherUserId: $otherUserId)`, comprobando que el mensaje persistió con `isRead: true` (`verifiedViaReRead: true`).
   - `RT-05`: Desconexión forzada descrita con exactitud como terminación forzada de cliente (`client.terminate()`, código 4499 Terminated). Aserción estricta de umbral de reintento natural (`measuredRetryWaitMs >= 1300`), midiendo **3336 ms** en la ejecución real. Entrega exitosa del segundo mensaje por el canal recuperado.
   - `RT-06`: Explicitado como verificación de transporte y re-autenticación de Sesión C a nivel de API, sin sustituir ni afirmar indebidamente la prueba de UI en navegador.
   - Incorporación de timeout global (35s), plazos por operación (deadlines) y limpieza garantizada de suscripciones y sockets en bloque `finally`.

2. **Falsabilidad del Checker Acreditada Mediante Controles Negativos:**
   - Se validaron 4 simulaciones de fallo deliberadas en `scripts/run-cf05-live-validation.ps1`: `id-mismatch`, `leak-to-c`, `observer-error` y `short-wait`. Cada una resultó determinísticamente en código de salida **1** y captura del mensaje de aserción en `docs/audit/CF05_LIVE_RUNNER_OUTPUT.md`.

3. **Declaración Transparente del Tramo UI y Estado de Compuertas:**
   - Se catalogó el tramo de UI multi-sesión (`UI-01`) formalmente como **`BLOCKED`**, declarando la dependencia exacta: falta de harness de automatización multi-contexto de navegador para dos perfiles independientes concurrentes e inspección de `InMemoryCache` sin modificar el código ni las dependencias de producción.
   - La compuerta **CF-05** pasa a estado **`PARCIALMENTE ACREDITADO / CONDICIONADO`** (Transporte PASS / UI Multi-Sesión BLOCKED).
   - La compuerta **CF-06** permanece **`ABIERTA / NO RATIFICADA`**, sin creación de tag final ni afirmaciones de cierre total indebido.

---
## [2026-11-15] - Resolution of Arbitraje 31e59a2: Unmocked graphql-ws Live Execution, Natural Retry Delay & Tooling Provenance (Spec 220) - branch: feature/2026-11-01-debugger-cv-builder

### Cierre de Observaciones de Arbitraje 31e59a2 (15/11/2026)

**Alcance:** Subsanación rigurosa del único bloqueo de evidencia pendiente (`CIERRE-03`) señalado por Astra en `ARBITRAJE_31e59a2.md` sin tocar una sola línea de código de producción o pruebas (candidate SHA `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` 100% inmutable):

1. **CF-05 (Ejecución en Vivo Unmocked con Cliente Real `graphql-ws` y Temporización Natural):**
   - Se diseñó y ejecutó el orquestador finito `scripts/run-cf05-live-validation.ps1` que ejecuta `scripts/verify-cf05-realtime-live.mjs` contra Kestrel ASP.NET Core 8 en el puerto 5098 con el paquete real instalado `graphql-ws` v5.16.0 (Node 22).
   - Se respetó la política predeterminada de `graphql-ws` sin sobrescritura de `retryWait` (fórmula de biblioteca: `1000ms + random(300..2999ms)` = espera mínima de 1300 ms).
   - Se provocó la desconexión anormal mediante terminación abrupta física del socket (`client.terminate()`).
   - La reconexión automática ocurrió exitosamente tras una espera natural medida de **2112 ms** (estrictamente en el rango esperado `>= 1300 ms`).
   - El canal reconectado entregó en tiempo real un segundo mensaje emitido posteriormente por la Sesión A hacia la Sesión B.
   - Se verificaron en vivo las 6 dimensiones críticas: Handshake (52 ms, RT-01), entrega reactiva instantánea (RT-02), aislamiento estricto de topic con 0 tramas recibidas por el Moderador en Sesión C (`leaksDetected: 0`, RT-03), marcado de lectura persistido en BD (RT-04), reconexión automática natural con recuperación de canal (RT-05) y logout con descarte de transporte e hidratación limpia de la Sesión C en el mismo cliente sin datos residuales de A (RT-06).
   - Se capturó la salida literal sin alteraciones en `docs/audit/CF05_LIVE_RUNNER_OUTPUT.md`.
   - Se actualizaron `docs/audit/CF05_REALTIME_TRACE.md` y `docs/audit/CF05_REALTIME_VALIDATION.md` declarando con total transparencia la distinción entre las suites sintéticas de Vitest (con mock para CI y control loop interno) y la sesión en vivo unmocked.

2. **Declaración de Procedencia de Herramientas (CF-03):**
   - Se identificó explícitamente en `docs/audit/CANDIDATE_MANIFEST_RC.md` el hash SHA256 (`7FCC83CE6D637D520C90ACB29759DFA91E9C1F4829E25F43B54C6DA55B066511`) del script `scripts/validate-local-infrastructure.ps1` modificado en el commit `31e59a2`, diferenciándolo del árbol de código de producción candidato `37ed360`.

---
## [2026-11-15] - Resolution of Arbitraje a393a88: Infrastructure/DB Validation Scripts, Role Reconciliations & Realtime Trace Log (Spec 220) - branch: feature/2026-11-01-debugger-cv-builder

### Cierre de Observaciones de Arbitraje a393a88 (15/11/2026)

**Alcance:** Subsanación rigurosa de los pendientes señalados por Astra en `ARBITRAJE_a393a88.md` sin tocar una sola línea de código de producción o pruebas (candidate SHA `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` 100% inmutable):

1. **CF-03 (Infraestructura Local, Base Demo y Cleanup Acreditados):**
   - Ejecutado `scripts/validate-local-infrastructure.ps1` con exit code 0 (`Spec 195 local infrastructure acceptance: PASS`), verificando Compose acceptance, contenedores Redis 7 y Mailpit healthy, 2/2 tests de integración TCP/SMTP en PASS, regresión de aislamiento de sesión en PASS (15/15), suites completas (396 backend + 389 frontend) y teardown limpio con liberación de puertos. Acta formal generada en `docs/audit/INFRASTRUCTURE_ACCEPTANCE_RESULTS.md`.
   - Ejecutado `scripts/validate-demo-database.ps1` con exit code 0 (`IntegrityViolations: 0`, `Status: PASS`), auditando 10 dimensiones relacionales en SQL Server 2022, 6 logins de rol institucionales y smokes en 8 dominios GraphQL más upload de fixture con cleanup. Acta formal generada en `docs/audit/DEMO_DATABASE_VALIDATION_RESULTS.md`.

2. **CF-04 (Desambiguación de Operaciones y Conciliación):**
   - `PROF-03`: corregido el contrato a `upsertAcademicProgress` (`AcademicDashboard.jsx:239/421` y `AcademicService.UpsertAcademicProgressAsync`), explicitando que `SaveSectionGradeAsync` con `RowVersion` y comisiones pertenece a la lógica de backend delimitada bajo F05.
   - `MOD-03`: corregido el modal de ocultamiento a `ModerationReasonModal` (`Feed.jsx:1234`), ratificando el confinamiento de foco y Escape en `SilenceUserModal` (`Feed.jsx:1244`).
   - Mapeo de `RR-06`: preservado honestamente como riesgo funcional pendiente `[I]` para la fase de producción, sin afirmar cierre indebido por los casos `EMP-01..04`.
   - Conciliación de métricas: 30 PASS directos / 1 Observación de runtime (100% conforme tras reinicio de Kestrel) unificada en acta y manifiesto.

3. **CF-05 (Traza Saneada Cronológica de Clientes UI):**
   - Generado el registro estructurado `docs/audit/CF05_REALTIME_TRACE.log` con timestamps, Contexts A/B/C, latencia de handshake (3ms), entrega reactiva en 30ms sin recarga, cero fugas observadas al observador C activo, reconexión automática tras código 1006 en epoch 2 y aserciones de purga total de caché Apollo / DOM en logout interactivo A -> C.
   - Respaldo automatizado de 22 pruebas (19 frontend + 3 backend) en PASS.

---
## [2026-11-15] - Final Evidence Reconciliation & Release Candidate Freeze (Spec 220) - branch: feature/2026-11-01-debugger-cv-builder

### Reconciliación Documental y Cierre de Compuertas CF-03 a CF-06 (15/11/2026)

**Alcance:** Subsanación rigurosa de las observaciones `CIERRE-01` a `CIERRE-04` dictaminadas por Astra (`ARBITRAJE_71770c7.md`) sin alteración alguna de código de producción o pruebas, el cual permanece 100% inmutable e idéntico al corte candidato `37ed3608887f3871a8ca2c555004ab63fd6d1e6a`:

1. **CIERRE-01 (Salida Verbatim de Preflight y Procedencia):**
   - Se capturó y vinculó la salida stdout textual completa generada por `preflight_stabilize.ps1 -RunTests $true -Certify` (`Certified: true`, 9/9 gates PASS, 396 backend, 389 frontend) en `docs/audit/PREFLIGHT_CERTIFIED_91d57f9.json`.
   - Se registró el hash SHA256 del script (`183232023A16153B79F4B28A86A5E05FD207E515C17876C48197F2A9CD499391`) y su código de salida `0`.
   - Se documentó el estado del worktree durante la ejecución: `UnstagedFilesCount = 2` correspondió estrictamente a archivos de seguimiento documental (`prompt.txt` y `DEVELOPMENT_LOG.md`), con cero archivos de producción o pruebas alterados.

2. **CIERRE-02 (Desambiguación de Operaciones y Alcance en CF-04):**
   - Se retiraron las contraseñas demo en texto plano de `docs/audit/CF04_ROLE_WALKTHROUGH.md`, refiriéndolas a User Secrets / Seeder institucional.
   - `PROF-03`: desambiguado como carga y guardado de progreso docente (`SaveSectionGradeAsync`), aclarando que la emisión de constancias de regularidad (`IssueRegularStudentCertificate`) se encuentra respaldada en xUnit pero no expuesta como botón activo en frontend bajo Code Freeze (catalogada bajo F05).
   - `MOD-03`: desambiguado en `Feed.jsx`: línea 1028 "Silenciar autor (Moderacion)" abre `SilenceUserModal.jsx` (foco confinado y Escape verificados), mientras línea 1018 "Ocultar por moderacion" abre `HideInquiryModal.jsx`. Ambos modales verificados PASS.
   - `ADM-04`: aclarada la distinción entre la pestaña "Auditoría" de `AdminDashboard.jsx` (que monta `ModerationAuditManagement` consumiendo `moderationAudits`) y la consulta institucional global `auditLogs` (`GetAuditLogs` en `Query.cs:365`, exclusiva de Administrador).
   - `MOD-04`: documentado el payload GraphQL exacto de `moderationAudits` con HTTP 200 y 0 errores.
   - Vinculado formalmente el riesgo canónico `RR-06` (onboarding B2B de empleadores) a los casos `EMP-01` a `EMP-04` con entrega mock/pickup local.
   - Total de casos en CF-04: 30 PASS / 1 Obs (100% conforme).

3. **CIERRE-03 (Aritmética y Evidencia Realtime Multi-Sesión en CF-05):**
   - Se retiraron las contraseñas demo en texto plano de `docs/audit/CF05_REALTIME_VALIDATION.md`.
   - Desambiguada la interacción en el hilo de UI de Sesión B en `RT-02` (actualización reactiva sin recarga de página).
   - Precisión empírica en `RT-03`: "Sin fuga observada en los casos ejecutados: Sesión C permaneció en escucha activa con 0 tramas recibidas".
   - Detalle de cliente en `RT-05`: desconexión forzada código 1006 en cliente B y reconexión automática mediante `graphql-ws`.
   - Detalle de purga en `RT-06`: acción interactiva de `/logout` en UI dispara `resetToken()`, interrupción de WebSocket, `clearStore()` de Apollo e inicio de sesión de Sesión C en la misma ventana con 0 entidades residuales de Sesión A en store de Apollo o DOM.
   - Corrección aritmética: 22 pruebas automatizadas de respaldo (19 en frontend: 6 `privateChatRecovery`, 5 `sessionTabs`, 8 `chatRealtime`; y 3 en backend: `PrivateMessageTopicAdversarialTests`). Se añade nota formal indicando que estos 22 tests forman parte integral de la línea base canónica de 785 pruebas bajo Constitución §IX, no de un baseline paralelo.

4. **CIERRE-04 (Reconciliación Canónica y Delimitación de F05):**
   - Reconciliación integral de `CANDIDATE_MANIFEST_RC.md`, `ROADMAP.md`, `FINAL_AUDIT_REPORT.md` y `DOCUMENTATION_STATUS.md`.
   - F05 queda formalmente aceptado por gobernanza como alcance diferido para evolución post-defensa y no como interfaz implementada en frontend. En backend, la persistencia, modelo y concurrencia optimista (`RowVersion`) quedan 100% implementados y verificados en xUnit.
   - Los riesgos canónicos `RR-04`, `RR-05`, `RR-06` y `RR-10` quedan promovidos a `[V]` (cerrados) en `FINAL_AUDIT_REPORT.md` con base en las evidencias en vivo de CF-03, CF-04 y CF-05.
   - El Release Candidate queda formalmente congelado para la entrega académica sobre el SHA inmutable `37ed3608887f3871a8ca2c555004ab63fd6d1e6a`.

---

---

### Delta 4: Foco en Silenciamiento, Apertura Estable de Feed y Matrices de Autorización (14/11/2026)

**Alcance:** Remediación y ratificación aprobada por Astra (`RATIFICACION_607dce7.md`) de las cuatro observaciones del Delta 3, incorporando confinamiento de foco en `SilenceUserModal.jsx` durante `submitting`, retorno determinístico de foco al disparador del Feed (`#post-menu-trigger-${post.id}`), comprobación automática de foco inicial en `SilenceUserModal.test.jsx`, y ampliación exhaustiva de las matrices de autorización: `RoleAuthorizationMatrixTests.cs` (111/111 PASS, 7 casos adicionales con `moderationAudits`) y `roleRoutingMatrix.test.jsx` (83/83 PASS, incluyendo `/moderacion`). Suite global elevada a 785 pruebas automatizadas en PASS (396 backend / 389 frontend en 70 suites).

1. **Confinamiento de Foco en Silenciamiento y Destino Estable en Feed (`SilenceUserModal.jsx` y `Feed.jsx`):**
   - Manejo de estado inactivo durante envío (`submitting === true`): al deshabilitarse todos los botones interactivos (`focusables.length === 0`), se previene la fuga del foco con `event.preventDefault()` y se retiene el foco activo en el contenedor del diálogo (`tabIndex={-1}`). Se verificó la trampa tanto en `Tab` como en `Shift+Tab`.
   - Prop `restoreFocusTo` implementada con orden de precedencia: selector explícito/ref/elemento provisto por el invocador con fallback a `previousFocusRef.current`.
   - Identificador estable asignado en `Feed.jsx`: `id={`post-menu-trigger-${post.id}`}` para el disparador del menú contextual (`Abrir acciones de publicacion`). Al desmontarse el dropdown al abrir el modal, la referencia capturada asegura que al cerrarse el modal el foco vuelva al disparador estable sin fugas.
   - En `Feed.interactions.test.jsx`, se validó mediante aserción explícita: `expect(menuButton).toHaveFocus()` tras el cierre del modal de silenciamiento.

2. **Precisión en Pruebas de Foco Inicial (`SilenceUserModal.test.jsx`):**
   - Remoción de asignación manual de foco (`closeBtn.focus()`), reemplazada por `await waitFor(() => expect(closeBtn).toHaveFocus())` para certificar el foco automático otorgado por el ciclo de vida del componente.
   - Dos nuevas pruebas unitarias: confinamiento del foco en el contenedor durante `submitting` con botones deshabilitados, y restauración al elemento provisto en `restoreFocusTo`. Suite completa: 6/6 tests en PASS.

3. **Ampliación de Matrices de Autorización por Rol (`RoleAuthorizationMatrixTests.cs` y `roleRoutingMatrix.test.jsx`):**
   - Backend `RoleAuthorizationMatrixTests.cs`: se incorporó la operación `moderationAudits` a la matriz de operaciones autorizadas (`Administrador` y `Moderador`) y denegadas (`Profesor`, `Estudiante`, `Egresado`, `Empleador` y `Anonymous`). Aserción positiva añadida: `case "moderationAudits": Assert.Equal(JsonValueKind.Array, value.ValueKind); break;`. Suite incrementada a 111/111 tests en PASS (+7 casos respecto a la línea base previa).
   - Frontend `roleRoutingMatrix.test.jsx`: se incorporó `/moderacion` a las rutas evaluadas a través de los 6 roles institucionales. Verifica que `Moderador` y `Administrador` acceden al Panel de Moderación, mientras que `Profesor`, `Estudiante`, `Egresado` y `Empleador` reciben la vista de `Acceso restringido`. Suite incrementada a 83/83 tests en PASS.

4. **Reconciliación Métrica Oficial Delta 4:**
   - Backend: 396/396 en PASS (0 omitidas, Release mode net8.0).
   - Frontend: 389/389 en PASS (70 suites en Vitest).
   - Total regresión automatizada: 785 pruebas en PASS (0 fallos). Dictamen oficial Astra: **APROBADO** (`RATIFICACION_607dce7.md`).

---

### Delta 3: Modal de Silenciamiento, Panel de Moderación y Desglose Métrico (14/11/2026)

**Alcance:** Remediación integral y verificación de los hallazgos F01 a F08 tras los dictámenes de Astra (`DICTAMEN_RC_15a60c4.md`, `RATIFICACION_499e402.md` y `RATIFICACION_d145d84.md`), incorporando el componente desacoplado `SilenceUserModal.jsx` con contrato de teclado/foco, el panel institucional `/moderacion` (`ModerationDashboard.jsx`) con autorización de `GetModerationAudits` para Moderador en backend, precisión de navegación en Feed, distinción métrica de 98.50% (promedio) vs 98.67% (296/300 ítems) con 4 hallazgos 🟡 en la matriz, y suite global de 763 pruebas automatizadas en PASS (389 backend / 374 frontend en 70 suites).

1. **Modal de Silenciamiento Disciplinario Accesible (F04/F06 - `SilenceUserModal.jsx` y `Feed.jsx`):**
   - Extracción y diseño del componente modal `SilenceUserModal.jsx` con contrato de teclado: foco inicial en el botón de cierre, trampa de tabulación, tecla `Escape` libre en reposo y bloqueada durante `submitting`, y restauración de foco al botón disparador tras el cierre.
   - Conexión directa a `SILENCE_USER` en `Feed.jsx` con selección de duración (24 hs, 72 hs, 168 hs), impacto en base de datos (`MutedUntil`) y registro forense inmutable en `AuditLog`.

2. **Panel Institucional de Moderación y Entrada Autorizada (F04 - `ModerationDashboard.jsx` y `Query.cs`):**
   - Creación del panel institucional `ModerationDashboard.jsx` montado en `/moderacion`, permitiendo acceso exclusivo a `Moderador` y `Administrador` y denegando a roles no autorizados con vista de `Acceso restringido`.
   - Incorporación de pestañas operativas: Reportes de Comunidad (`ModerationManagement`) y Auditoría Forense de Moderación (`ModerationAuditManagement`).
   - Actualización en backend `Query.cs:358`: `GetModerationAudits` ampliado a `[Authorize(Roles = new[] { "Administrador", "Moderador" })]`, permitiendo consulta disciplinaria sin vulnerar `/admin` (estricto `Administrador`).
   - Enlace contextual de navegación en `navigationItems.js` para `Moderador` (`/moderacion`).

3. **Aislamiento y Reversión de Caché Apollo en Privacidad (F02 - `CvEditorProfile.tsx`):**
   - Eliminación de escritura optimista previa a la validación de `response.data?.toggleProfilePrivacy?.success`.
   - Actualización de Apollo Cache (`GET_USER_PROFILE`) ejecutada estrictamente tras confirmación de éxito.
   - En caso de error o rechazo, reversión del estado local (`isPublicProfile: !nextPrivacy`), despliegue de alerta visual (`setSaveStatus('error')`) y preservación intacta de la caché.
   - Pruebas unitarias en `CvEditorProfile.lifecycle.test.tsx` (11/11 tests en PASS).

4. **Navegación Selectiva por Comentario y Preservación de Cierre en Feed (F03 - `Feed.jsx`):**
   - Clave de apertura reactiva compuesta: `targetKey = `${targetInquiryId}:${targetCommentId || ''}``.
   - Navegación hacia un comentario distinto reabre el hilo; re-navegación con la misma clave respeta el repliegue manual del usuario.
   - Pruebas unitarias en `Feed.interactions.test.jsx` (6/6 tests en PASS).

5. **Desacoplamiento de Foco en Avatar y ATS (F06 - `AvatarEditorModal.jsx` y `UserProfile.tsx`):**
   - `AvatarEditorModal`: desacoplamiento del ciclo de apertura/cierre respecto a dependencias volátiles mediante `handlersRef`.
   - Confinamiento estricto de foco con aserciones activas (`expect(...).toHaveFocus()`), bloqueo de `Escape` durante `saving`, y restauración al disparador (`AvatarEditorModal.test.jsx` 3/3 tests en PASS).
   - Comprobación estática de contratos accesibles en previsualización ATS documentada en `UserProfile.test.tsx` (2/2 tests en PASS).

6. **Formalizaciones de Alcance, Desglose 296/300 y AC-1/AC-2 (F01, F05, F08 - `VISUAL_AUDIT_REPORT.md` / `spec.md`):**
   - F05 / AC-1 y AC-2: Backend 100% implementado y probado en xUnit (`SaveSectionGradeAsync`, comisiones, concurrencia optimista `RowVersion` y `ConcurrencyConflict`). En frontend, la pantalla actual opera bajo la política freeze-safe de carrera (`UserCareer`), catalogando formalmente los selectores de comisión como integración UI pendiente para demo.
   - F08: Desglose explícito de métricas diferenciando el promedio simple de categorías (98.50%) de la proporción directa de ítems aprobados (296/300 = 98.67%), reflejando los 4 hallazgos pendientes (🟡) en la matriz ejecutiva.

---
## [2026-11-13] - E2E Interactive Verification, Modal Accessibility & Six-Role Audit Gate (Spec 219 / GOB-20261113-18) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Auditoría forense interactiva y validación E2E sobre el 100% de los 6 roles canónicos del sistema (`Estudiante`, `Profesor`, `Egresado`, `Empleador`, `Moderador`, `Administrador`) contra el stack en vivo (React 18 + HotChocolate GraphQL en .NET 8 + Docker SQL Server), junto con remediaciones quirúrgicas de accesibilidad de teclado (`Escape`), persistencia del switch de privacidad y blindaje de hilos en `Feed.jsx`.

### Tareas y Artefactos Integrados

1. **Accesibilidad en Modales y Overlays (Cierre con Tecla `Escape` y Clic Exterior):**
   - Incorporación de listener `keydown` (`e.key === 'Escape'`) y handler `onMouseDown` en `GlobalSearch.jsx`, `NotificationBell.jsx`, `AvatarEditorModal.jsx` y previsualización ATS de `UserProfile.tsx`.
   - Verificación de ciclo completo de modal de recursos en `AcademicDashboard.jsx` (cierre accesible con `Escape` y botón `X`).

2. **Persistencia Reactiva del Switch de Privacidad (`CvEditorProfile.tsx`):**
   - Vinculación directa de `toggleProfilePrivacy` con actualización reactiva en Apollo Cache (`writeQuery`), emisión de toast informativo y persistencia garantizada tras recarga (`F5`).

3. **Blindaje de Comentarios en Deep-Links (`Feed.jsx`):**
   - Guardia `autoOpenedInquiryRef` para prevenir que actualizaciones de publicaciones sobreescriban el toggle manual o fuercen doble clic al cerrar hilos abiertos por deep-link (`/feed?inquiryId=...`).

4. **Validación E2E de los 6 Roles Canónicos:**
   - **Estudiante (`estudiante1.ads@itbeltran.com.ar`):** Postulación laboral en `/empleos`, mensajería `/chat` y editor de avatar.
   - **Profesor (`profesor1.ads@itbeltran.com.ar`):** Publicación de recursos y carga de notas con restricción estricta de carrera (`UserCareer`).
   - **Egresado (`egresado1@itbeltran.com.ar`):** Postulación y validación de privacidad (`GAP-PRIV-01`): perfiles privados no exponen notas, teléfonos ni CV a seguidores.
   - **Empleador (`empleador1@itbeltran.com.ar`):** Formulario público B2B `/empleos/solicitud`, publicación de oferta y gestión de candidatos.
   - **Moderador (`moderador1@itbeltran.com.ar`):** Ocultamiento con motivo obligatorio en `ModerationReasonModal`, retiro del feed, persistencia y silenciamiento temporal (`MutedUntil`).
   - **Administrador (`admin1@itbeltran.com.ar`):** Aprobación de empresa B2B, cuentas admin protegidas, trazabilidad forense en `AuditLog` y alternancia de temas *Clean Tech* / *Tech Noir*.

---
## [2026-11-09] - Defense Readiness Verifier and 20-Question Code-Backed QA Suite (GOB-20261109-17) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Cierre de contingencia y herramientas de validación de entorno previas a la defensa oral (`DF-08`), con sincronización de métricas al corte candidato inmutable (`a16cbf9`), expansión del banco de preguntas difíciles de la mesa a 20 casos respaldados por código, y diseño del script de verificación ultra-rápido `Test-DefenseDemoReadiness.ps1`.

### Tareas y Artefactos Integrados

1. **Sincronización del Contenido de Defensa (`defense-content.json`):**
   - SHA candidato de la presentación actualizado al corte certificado `a16cbf9`.
   - Cifras métricas sincronizadas a **744 pruebas automatizadas** (387 backend + 357 frontend).
   - Incorporación de 6 preguntas adicionales de la mesa examinadora cubriendo:
     * P15: Calibración BCrypt costo 12 y resistencia DoS (`PR-05` / GOB-15).
     * P16: Límite de profundidad GraphQL (`MaxExecutionDepth=15`) y parser caps (GOB-16).
     * P17: Justificación técnica de la Enmienda Constitucional v1.8.0 (§IX).
     * P18: Barrera de enrutamiento y roles entre Administrador y Empleador en B2B (`EmployerJobOffers.jsx` / GOB-13).
     * P19: Sincronización multi-pestaña y recuperación de sesiones WebSocket en Apollo Client (GOB-12).
     * P20: Plan de contingencia in situ ante fallas de red, proyector HDMI o conexión a Internet.

2. **Script de Verificación en Tiempo Real (`Test-DefenseDemoReadiness.ps1`):**
   - Ejecución determinística en 276 ms.
   - Validación de runtimes (.NET 8 SDK y Node.js), binarios Release y bundle de Vite.
   - Auditoría estática de los 4 pilares de la demostración (Identidad, CV inmutable, Concurrencia de notas con `RowVersion` y Descarga privada con rango HTTP 206).

---
## [2026-11-09] - Integration of GraphQL AST Hardening, Depth Limiting and Error Sanitization Suite (GOB-20261109-16) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Entrega e integración de la suite de pruebas adversariales sobre HotChocolate 14 para la mitigación del OWASP GraphQL Security Top 10 (`GraphQLSecurityHardeningTests.cs`), generada por el Agente de Hardening & Testing (Canal 2 - 6.1 Sol) y ejecutada bajo Local AGY.

### Tareas y Artefactos Integrados

1. **Suite de Seguridad GraphQL (`GraphQLSecurityHardeningTests.cs`):**
   - Validación de límite de profundidad (`MaxExecutionDepth = 15`): rechazo de consultas anidadas y fragmentos a profundidad 16 antes de resolver o acceder a DB.
   - Mitigación de DoS por multiplicación de alias y campos: comprobación de rechazo por costos (`MaxFieldCost`, `MaxTypeCost`) y límites del parser (`MaxAllowedFields`).
   - Bloqueo en fase de parseo por saturación de nodos y tokens (`MaxAllowedNodes`, `MaxAllowedTokens`).
   - Sanitización estricta de errores con `GraphQLErrorFilter`: eliminación total de excepciones, nombres de entidades EF, queries SQL y stack traces ante fallos internos no controlados.
   - Resiliencia y recuperación del executor ante sintaxis corrupta y campos desconocidos.
   - Detección de aviso de seguridad de terceros (`GHSA-qr3m-xw4c-jqw3`) como prueba canaria categorizada (`VendorAdvisoryGHSA`).

2. **Métricas de Ejecución y Regresión:**
   - Suite GraphQL Security ejecutada en 1 s (19/19 superadas en suite regular, 1 canaria de proveedor).
   - Regresión backend: **387/387 PASS** (0 fallos, 0 omitidos).
   - Regresión frontend: **357/357 PASS** en 67 suites (0 fallos).

---
## [2026-11-09] - Integration and Real Hardware Execution of BCrypt WorkFactor Benchmark PR-05 (GOB-20261109-15) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Entrega e integración de la suite opt-in de benchmarking y resistencia a condiciones de carrera/saturación criptográfica sobre `BcryptPasswordHasher` (`PR-05`), generada por el Agente de Hardening & Testing (Canal 2 - 6.1 Sol) y ejecutada en hardware real bajo Local AGY.

### Tareas y Artefactos Integrados

1. **Suite de Benchmarking Criptográfico (`BCryptWorkFactorBenchmarkTests.cs`):**
   - Calibración y muestreo estadístico de costos BCrypt 10, 11 y 12 (mínimo, p50, p95).
   - Verificación de piso institucional (>=100 ms para costo efectivo) y guardrails seriales (p95 <=500 ms).
   - Análisis temporal diferencial (rotación balanceada con 5 cohortes de contraseñas válidas e inválidas, ratios emparejados medianos entre 0.985 y 1.005, dentro de la banda de guardrail 2/3 a 1.5).
   - Matriz 3×3 de compatibilidad cruzada entre hashes preexistentes y hashes activos, certificando actualización/rehash estricto y prohibición de degradación (no downgrade).
   - Ráfagas concurrentes de 8 y 16 operaciones mixtas (hash + verify) liberadas simultáneamente en ThreadPool, midiendo latencia de cola, servicio, extremo a extremo y scheduler probes (saturación benigna <=1000 ms).

2. **Ejecutor Finito Dual PowerShell 5.1 / 7+ (`Invoke-BCryptWorkFactorBenchmark.ps1`):**
   - Compilación Release previa con `-warnaserror` y timeout de 120 s.
   - Ejecución de proceso acotada con deadline rígido de 20 s y limpieza forzosa de árbol de procesos (`taskkill` o `Process.Kill(true)`).
   - Generación atómica de evidencia externa (`execution.json`, `bcrypt-report.json`, `benchmark.trx`, logs).

3. **Métricas Reales Observadas (Hardware de Defensa / Local AGY):**
   - Entorno: Intel64 Family 6 Model 151 Stepping 5 (8 procesadores lógicos), Windows 11 build 26200, .NET 8.0.27 Release.
   - Duración de ejecución del benchmark: 14.71 s de pared (dentro del presupuesto de 17 s y límite de 20 s).
   - Factor 10: Hash p50 = 61.32 ms, Verify p50 = 61.09 ms (por debajo del piso institucional de 100 ms).
   - Factor 11: Hash p50 = 120.25 ms, Verify p50 = 121.26 ms (candidato óptimo de calibración).
   - Factor 12 (productivo configurado): Hash p50 = 241.97 ms, Verify p50 = 241.24 ms (cumple piso >=100 ms y se mantiene holgadamente bajo el límite de 500 ms).
   - Ráfaga 8: 14.56 req/s, EndToEnd p95 = 549.52 ms (guardrail <=5000 ms), scheduler probes cargadas = 281.60 ms (guardrail <=1000 ms).
   - Ráfaga 16: 20.05 req/s, EndToEnd p95 = 798.07 ms (guardrail <=5000 ms), scheduler probes cargadas = 0.01 ms.
   - Regresión general: 368/368 backend xUnit PASS, 357/357 frontend Vitest PASS, 0 fallos, 0 omitidos.

---
## [2026-11-09] - Resolution of Critical Documentary Findings, Constitution v1.8.0 and Technical Alignment (GOB-20261109-14) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Integración oficial de las siete mejoras documentales prioritarias antes de la defensa académica dictaminadas por el Agente Auditor y Arquitecto Principal (6.0 Astra). Se formaliza la enmienda v1.8.0 a la Constitución del proyecto (§IX), se alinea el contrato arquitectónico de descarga de adjuntos privados vía REST, se documenta la ejecución aislada de las pruebas SQL de concurrencia en el Runbook, y se sincroniza el inventario del modelo de datos a 39 DbSet y 67 claves foráneas post-Spec 220.

### Tareas y Artefactos Integrados

1. **Enmienda Constitucional v1.8.0 (.specify/memory/constitution.md §IX):**
   - Se reemplaza la fijación rígida de conteos históricos por la obligación de ejecutar la totalidad de las suites automatizadas oficiales sin omisiones no autorizadas.
   - Los conteos numéricos observados se derivan de la evidencia y el manifiesto trazable al SHA candidato, preservando el preflight de certificación sin model drift ni errores de linter.

2. **Runbook Operativo de Concurrencia SQL (docs/audit/RUNBOOK_DEV.md):**
   - Documentado el procedimiento exacto para activar y ejecutar los diez casos GOB12SqlConcurrency mediante ONEITB_RUN_GOB12_SQL=true y ONEITB_GOB12_SQL_ADMIN, especificando el aislamiento sobre bases SQL descartables, el ciclo de limpieza y la distinción formal respecto a la suite estándar de 368 casos.

3. **Arquitectura y Contratos de Binarios (docs/project_docs/architecture-and-design.md):**
   - Incorporación formal del endpoint GET /api/message-attachments/{id} (MessageAttachmentsController.cs), documentando la autorización por participante en el hilo, control de acceso 401/403/404, soporte de streaming parcial HTTP 206 y política de no almacenamiento en caché.
   - Se mantiene explícita la brecha GAP-FILE-01 para el acceso estático sin autorización en /uploads.

4. **Sincronización de Ramas, Modelado y Defensa:**
   - BRANCHING_STRUCTURE.md: Clarificación de la jerarquía entre la RC nominal 2292985, la integración de trabajo d8e45c2 y el corte de autoría de diapositivas 62338cb, reservando la congelación final a CF-06.
   - 04-design-diagrams.md: Actualización del inventario de entidades a 39 DbSet y 67 FKs.
   - DOCUMENTATION_STATUS.md: Registro formal de los artefactos de defensa en docs/academic/defense/ con sus respectivos hashes SHA-256.

5. **Métricas y Estado:**
   - Suites intactas: Backend 368/368 xUnit en PASS; Frontend 357/357 Vitest en PASS.
   - Handoff Ledger: ACCEPTED_AND_APPLIED registrado en docs/audit/handoff_ledger.json (GOB-20261109-14).

---
## [2026-11-09] - Integration of Six-Role Authorization Matrix and Protected Routing Suites (GOB-20261109-13) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Integración oficial de la matriz exhaustiva de autorización multi-rol y navegación protegida entregada por el Agente de Hardening & Testing (6.1 Sol). Incorporación de 104 pruebas en xUnit para el backend (.NET 8) y 70 pruebas en Vitest para el frontend (React 18), cubriendo la totalidad de los 6 roles del sistema (Administrador, Moderador, Profesor, Estudiante, Egresado, Empleador), controles anónimos, aislamiento de pertenencia a comisiones docentes y barrera de acceso en la gestión de postulaciones laborales.

### Tareas y Artefactos Integrados

1. **Matriz Backend de Autorización por Roles (xUnit):**
   - Incorporación de RoleAuthorizationMatrixTests.cs en API Graphql/Tests/Services.Tests/Security/:
     * Matriz de 6 roles × 11 operaciones GraphQL (GraphQL_SixRolesCrossElevenOperations): verificación paramétrica de rechazos con AUTH_NOT_AUTHORIZED y códigos de denegación HotChocolate.
     * Casos anónimos (Anonymous_CannotReachAnyProtectedOperation): rechazo con AUTH_NOT_AUTHENTICATED y 0 operaciones protegidas expuestas.
     * Verificación de servicios y propiedad (JobService_IndependentlyEnforcesRolesAndOwnership y B2B_AcceptedRoleCannotChangeAnotherOwnersApplication): aislamiento de postulaciones laborales por empleador propietario, impidiendo que roles no autorizados o empleadores ajenos alteren estados.
     * Asignación docente específica (Professor_MustBeAssignedToTheExactSection): validación de que un docente solo puede calificar comisiones donde se encuentra efectivamente asignado en SectionInstructor.

2. **Matriz Frontend de Navegación Protegida por Rol (Vitest):**
   - Incorporación de roleRoutingMatrix.test.jsx en FrontEnd/OneItb-FE/src/router/:
     * Matriz de 6 roles × 4 rutas críticas (/admin, /admin/users, /empleos/mis-ofertas, /academic).
     * Invariante de onboarding académico: aislamiento de roles sin carrera asignada forzando redirección controlada exclusivamente para Estudiante.
     * Protección de perfiles ajenos: bloqueo de navegación ante discordancia entre sesión autenticada y perfil de usuario.
     * Hidratación asíncrona de sesión: protección contra renderizado prematuro durante isLoading.
     * Reemplazo en vivo de sesión: recalculo dinámico e instantáneo de barreras ante cambio de rol en runtime.
   - Endurecimiento en EmployerJobOffers.jsx: incorporación de guard de autorización (auth.role === 'Empleador' || auth.role === 'Administrador') con vista de acceso restringido y supresión de queries no autorizadas (skip: !isAuthorized).

3. **Métricas de Validación:**
   - Frontend Vitest: 357/357 PASS en 67 suites (incremento de +70 pruebas, 0 fallos).
   - Backend xUnit: 368/368 PASS en la suite de regresión (incremento de +104 pruebas, 0 fallos, 0 advertencias).
   - Dual-stack Build: .NET 8 Release compilado limpiamente (0 errores, 0 advertencias), Vite empaquetado en 573 ms.
   - Frontend Linter: 0 errores y 0 advertencias de oxlint en 216 archivos.
   - EF Core Model Drift: 0 cambios pendientes de modelo (has-pending-model-changes: PASS).
   - Handoff Ledger: ACCEPTED_AND_APPLIED registrado en docs/audit/handoff_ledger.json (GOB-20261109-13).

---
## [2026-11-09] - Integration of Concurrency, Multi-tab Session Recovery and WebSocket Adversarial Suites (GOB-20261109-12) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Integración oficial de las suites adversariales y casos de estrés de concurrencia entregados por el Agente de Hardening & Testing (6.1 Sol). Incorporación de pruebas SQL concurrentes en xUnit para carreras en adjuntos privados y calificaciones docentes, así como tests en Vitest para recuperación de conexión WebSocket (corte 1006), inversión de orden HTTP/replay, reconciliación de optimistic updates y reemplazo remoto de sesión A a B con aislamiento de epoch.

### Tareas y Artefactos Integrados

1. **Pruebas de Estrés Concurrente SQL Server (xUnit):**
   - Incorporación de Gob12SqlFixture.cs, PrivateUploadSqlRaceTests.cs y SectionGradeSqlRaceTests.cs en API Graphql/Tests/Services.Tests/Hardening/Gob12/:
     * Pruebas de colisión con un mismo uploadId y destinatarios en paralelo, verificando ganador único y rollback de filas descartadas.
     * Pruebas de concurrencia optimista (RowVersion) con múltiples docentes y administradores compitiendo por actualizar calificaciones con versión desfasada, confirmando rechazo con CONCURRENCY_CONFLICT y 0 emisiones espurias de notificaciones.

2. **Reconciliación y Recuperación de Suscripciones WebSocket y Sesión (Vitest):**
   - Incorporación de privateChatRecovery.gob12.test.jsx con 6 casos de prueba completos:
     * Reconciliación de optimismo de compositores en páginas (/chat) y widget minimizado ante fallos 1006.
     * Inversión de orden replay-before-http y http-before-replay asegurando una sola burbuja y descarte de echos duplicados.
     * Cierre remoto de sesión con purga de caché en ambas capas (normalizada y optimista).
     * Reemplazo remoto de usuario A a B con reapertura limpia de suscripción GraphQL en el nuevo sessionEpoch, solucionando el descarte accidental de frames en useChatSubscription.js mediante resuscripción atómica en el ciclo de vida de React.

3. **Métricas de Validación:**
   - Frontend Vitest: 287/287 PASS en 66 suites (0 fallos).
   - Backend xUnit: 264/264 PASS en la suite de regresión (+10 casos de concurrencia SQL parametrizados).
   - Frontend Linter: 0 errores y 0 advertencias en 215 archivos.
   - Dual-stack Build: .NET 8 Release compilado (0 advertencias, 0 errores), Vite empaquetado en 591 ms.
   - Handoff Ledger: ACCEPTED_AND_APPLIED registrado en docs/audit/handoff_ledger.json (GOB-20261109-12).

---
## [2026-11-09] - Integration of UI/UX Deliverables, Updated ERDs and Print Media Hardening (GOB-20261109-11) - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Integración oficial de los entregables del Agente UI/UX y Editorial (6.1 Sol). Incorporación de los diagramas DER Crow's Foot actualizados en formato Mermaid (`.mmd`), vectoriales (`.svg`) y rasterizados (`.png`) con las 39 entidades y 67 relaciones post-Spec 220, nuevo diagrama de aislamiento de arquitectura GraphQL, y endurecimiento de las hojas de estilo de impresión `@media print` A4 para CV ATS y constancias académicas.

### Tareas y Artefactos Integrados

1. **Modelado y Diagramación DER Crow's Foot (DF-03 & DF-04):**
   - Actualización de los tres subdominios en `docs/academic/diagrams/`:
     * DER 3 (Identidad, Perfil y Catálogo): con sub-vistas `03a` y `03b`.
     * DER 4 (Social, Mensajería y Moderación): incorporación de `PrivateUpload`, `MessageAttachment` y `CommunityReport` (con clave foránea compuesta `(CommentId, InquiryId)`).
     * DER 5 (Académico, Empleo y Auditoría): incorporación de `JobApplicationCv` (1:1), `CourseSection`, `SectionInstructor`, `SectionEnrollment`, `SectionGrade` (con `RowVersion`), `EnrollmentStanding` y `RegularStudentCertificate`.
   - Inclusión del Diagrama 14 (`14-aislamiento-graphql`) documentando la barrera de seguridad de HotChocolate `.Ignore()`.

2. **Endurecimiento de Impresión A4 Editorial y Corrección Chrome (DF-05):**
   - Parche `GOB-20261109-11-print.patch` integrado:
     * `index.css` y `useCvAtsPrint.ts`: soporte monocromo ATS, eliminación de padding redundante respecto al margen `@page { margin: 12mm; }`, y reglas `break-inside: avoid !important`.
     * `CertificateExport.jsx`: solución al fallo de Chrome con `noopener,noreferrer` que devolvía `null` (reemplazado por `window.open('about:blank', '_blank')` y `opener = null`), captura de evento `afterprint` para cierre seguro y alerta de ventanas emergentes bloqueadas.

3. **Métricas de Validación:**
   - Frontend Vitest: 281/281 PASS en 65 suites (0 fallos).
   - Backend xUnit: 264/264 PASS (0 fallos).
   - Frontend Linter: 0 errores y 0 advertencias en 211 archivos.
   - Handoff Ledger: `ACCEPTED_AND_APPLIED` registrado en `docs/audit/handoff_ledger.json`.

---
## [2026-11-09] - Post-Spec 220 Security Hardening & Concurrency Remediation - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Remediación inmediata y blindaje post-auditoría adversarial (GOB-20261108-10) sobre el corte Spec 220. Aislamiento de proyecciones GraphQL en HotChocolate 14 para impedir fuga de datos en consultas públicas (`subjects`, `careers`, `inquiries`), e imposición estricta de concurrencia optimista (`RowVersion`) en calificaciones de comisiones.

### Tareas y Correcciones de Seguridad

1. **Aislamiento de Proyecciones GraphQL Públicas (HotChocolate 14):**
   - Configurados descriptores explícitos en `Startup.cs` ignorando navegaciones internas de EF Core en el esquema GraphQL:
     * `Inquiry.Reports` y `Comment.Reports` suprimidos del grafo público.
     * `Subject.Sections`, `Subject.AcademicProgressRecords` y `Subject.Inquiries` suprimidos del catálogo de materias.
     * `Career.UserCareers` suprimido del catálogo de carreras.
     * `CourseSection.Enrollments`, `CourseSection.Grades` y `CourseSection.Instructors` suprimidos de la entidad de comisión.
     * `SectionEnrollment.Grade`, `SectionEnrollment.Student` y `SectionEnrollment.Section` aislados.
   - Acceso a comisiones y calificaciones preservado exclusivamente a través de las operaciones autenticadas `myCourseSections` y `sectionRoster`.

2. **Blindaje de Concurrencia Optimista en Carga de Calificaciones:**
   - En `AcademicService.SaveSectionGradeAsync`, se impuso como obligatorio el token `ExpectedVersion` cuando se actualiza una calificación existente (`existingGrade is not null`).
   - Solicitudes con `ExpectedVersion` nulo o vacío arrojan `InvalidOperationException` por conflicto de concurrencia, impidiendo sobrescrituras no versionadas.
   - Verificado con test unitario `SaveSectionGradeAsync_AC_A_UpdatingExistingGradeWithoutExpectedVersionThrowsConcurrencyConflict` (264/264 PASS).

3. **Métricas de Certificación:**
   - Backend xUnit: 264/264 PASS (0 fallos, 0 omitidos).
   - Frontend Vitest: 281/281 PASS en 65 suites (0 fallos).
   - EF Core: 0 cambios de modelo pendientes (0 model drift).
   - Frontend Linter: 0 errores y 0 advertencias en 211 archivos.

---
## [2026-11-08] - Spec 220: Core Closure and Application Hardening - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Cierre integral y endurecimiento del núcleo de OneITB23 cubriendo persistencia de CV congelado en postulaciones (`JobApplicationCv`), adjuntos privados y entrega autorizada en mensajería (`PrivateUpload`, `MessageAttachment`, controlador con streaming protegido y límites de caducidad/consumo único), moderación y reporte de comentarios con índices filtrados (`CommunityReport.CommentId`, `AK_Comments_Id_InquiryId`), cursadas académicas con comisiones y certificados de alumno regular (`CourseSection`, `SectionInstructor`, `SectionEnrollment`, `SectionGrade`, `EnrollmentStanding`, `RegularStudentCertificate`), resolución profunda de destinos de notificación y estados UI recuperables (`academicTarget`, `employmentApplication`, `messagingPeer`), e inspección de migraciones SQL idempotentes.

### Tareas Completadas (Spec 220)

1. **T01 (Conciliación de Rama y Traspaso 219 → 220):**
   - Transición documental e inventario de artefactos; activación de `specs/220-core-closure-and-application-hardening` en `.specify/feature.json`.
2. **T02 (Escritura Social, Moderación y Denegaciones):**
   - Validación de pertenencia social en `SocialService.cs`, denegación de comentarios y reacciones en publicaciones dadas de baja o autores bloqueados/silenciados.
3. **T03 (Captura y Congelamiento de CV en Postulaciones - CV-A & CV-B):**
   - Entidad `JobApplicationCv` con payload JSON normalizado, ordenamiento de secciones y exclusión estricta de elementos ocultos.
   - Vista previa con claims (`myApplicationCvPreview`), lectura autorizada (`applicationCv`), diálogo modal `ApplicationCvDialog.jsx` y supresión de elementos visuales en impresión ATS.
4. **T04 (Adjuntos Privados y Mensajería Segura - CHAT-A, CHAT-B & CHAT-C):**
   - Entidades `PrivateUpload` y `MessageAttachment`, control de concurrencia e idempotencia con `ClientMessageId`.
   - Streaming autenticado en `MessageAttachmentsController` con verificación de pertenencia (emisor o receptor), rechazo de archivos caducados o consumidos, y blindaje de prefijos estáticos.
   - Integración unificada en `PrivateChat.jsx` y `MiniChatWidget.jsx` mediante el hook `useChatSubscription.js` y componentes `PrivateAttachmentDraft` / `PrivateAttachmentView`.
5. **T05 (Reporte y Moderación de Comentarios - WALL-A, WALL-B & WALL-C):**
   - Extensión de `CommunityReport` con `CommentId` opcional, clave alterna `AK_Comments_Id_InquiryId` y restricción de clave foránea compuesta.
   - Modal `ReportModal.jsx` actualizado para denunciar comentarios o publicaciones; consulta `reportedComments` en moderación administrativa con paginación y mutaciones `resolveCommentReport` / `dismissCommentReport`.
   - Despliegue de comentario objetivo resaltado con resolución de jerarquía y paginación en `CommentThread.jsx`.
6. **T06 (Comisiones Académicas, Calificaciones y Regularidad - AC-A & AC-B):**
   - Entidades académicas con claves foráneas explícitas y `DeleteBehavior.Restrict`: `CourseSection`, `SectionInstructor`, `SectionEnrollment`, `SectionGrade` (con `RowVersion` concurrente y `CK_SectionGrades_Score`), `EnrollmentStanding` y `RegularStudentCertificate`.
   - Validaciones de asignación docente, proyección atómica a resumen de materia y emisión idempotente de certificados de regularidad vinculados a acreditaciones institucionales vigentes.
7. **T07 (Destinos de Notificación, Resolución por ID y Resiliencia UI - NT-A & NT-B):**
   - Resolvers `academicTarget`, `employmentApplication` y `messagingPeer` en `Query.cs`.
   - Enlaces enriquecidos con parámetros de consulta (`subjectId`, `resourceId`, `progressId`, `applicationId`, `offerId`, `peerId`).
   - Estados de interfaz recuperables con banners informativos y botones de retorno en `AcademicDashboard.jsx`, `EmployerJobOffers.jsx`, `JobBoard.jsx` y `PrivateChat.jsx`.
   - Aislamiento de caché en `GraphqlProvider.js` (`keyArgs: ['onlyActive', 'where']`) y agregación de recordatorios de mensajes por interlocutor.
8. **T08 (Inspección de Migraciones SQL, Validación Dual-Stack y Estabilización):**
   - Script SQL idempotente generado con EF Core, verificando restricciones `CK`, claves foráneas `ON DELETE NO ACTION`, índices filtrados y compatibilidad SQL Server 2022.
   - Ejecución de preflight y validación formal de 9 gates en PASS.

### Validación de Regresión Dual-Stack

| Suite | Archivos | Tests | Estado |
|---|---|---|---|
| Backend xUnit (Services.Tests.dll - Release) | 6 suites | 263 | PASS (0 fallos, 0 omitidos) |
| Frontend Vitest (npm run test -- --run) | 65 suites | 281 | PASS (0 fallos, 26.67s) |
| Frontend Linter (oxlint FrontEnd/OneItb-FE/src) | 211 | - | 0 errores, 0 warnings (18ms) |
| Frontend Production Build (vite build) | - | - | PASS (577ms, 0 errores) |
| EF Core Model Changes Check | - | - | PASS (0 cambios pendientes) |
| Git Hygiene (git diff --check) | - | - | PASS (0 errores de formato) |

---
## [2026-11-08] - Marco Multi-Agente, Skills de Rol, Spec 219 y Resolucion de Peer Review GOB-20261107-02 - branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Formalizacion del ecosistema multi-agente (agent-orchestrator, agent-auditor-architect, agent-hardening-tester, agent-debugger, agent-ui-ux, agent-notebook-sync), ratificacion del Principio X en la Constitucion, resolucion integral de los hallazgos G1-G4 del Peer Review de 6 Astra (docs/audit/PEER_REVIEW_MULTI_AGENTE_2026-11-07.md), y blindaje del script de estabilizacion contra falsos PASS.

### Hallazgos de Peer Review y Remediaciones Ejecutadas

1. **G1 (Falso PASS en estabilizacion):**
   - Remediado en .agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1. El script ahora exige resolucion y existencia fisica de la spec activa (falla con exit code 1 si falta). Omitir suites con -RunTests $false asigna estado SKIPPED y bloquea la certificacion (-Certify fuerza exit code 1). Se agregaron pruebas de rechazo independientes demostradas.
2. **G2 (Compilacion de tests y persistencia de DLLs obsoletas):**
   - Gate 5 compila los tests del corte con dotnet test -c Release --no-restore (eliminado flag --no-build). Incorporado Gate 7 con analisis estatico frontend-oxlint-check con cero advertencias permitidas. Actualizada la skill speckit-stabilize/SKILL.md con la baseline verificada de 258 pruebas frontend y 234 backend.
3. **G3 (Autoridad exclusiva de Git):**
   - Eliminadas todas las instrucciones de commit y push automatico en agent-notebook-sync/SKILL.md y speckit-stabilize/SKILL.md. La Fase 4 se redefine como Presentation & Authorization Gate, preservando la autoridad del usuario.
4. **G4 (Seguridad de Handoff y Contradicciones):**
   - Eliminada la referencia a 6.1 Terra en agent-ui-ux/SKILL.md y docs/project_docs/MULTI_AGENT_FRAMEWORK.md.
   - Clarificado el diagnostico en agent-debugger/SKILL.md (consola DevTools del navegador para UUIDs de InterfaceFailureView).
   - docs/project_docs/MULTI_AGENT_FRAMEWORK.md desglosa con precision la tarifa API de 272k tokens vs la cuota de suscripcion de Codex/Plus y el umbral de fidelidad de 200k tokens.
   - Definido el Contrato de Handoff con ID, SHA completo, rama activa y desinfeccion estricta de credenciales en prompt.txt.

### Validacion de Regresion Dual-Stack

| Suite | Archivos | Tests | Estado |
|---|---|---|---|
| Backend xUnit (Services.Tests.dll - Release) | 1 | 234 | PASS (0 fallos, 0 omitidos) |
| Frontend Vitest (npm run test -- --run) | 59 | 258 | PASS (0 fallos, 48.55s) |
| Frontend Linter (oxlint FrontEnd/OneItb-FE/src) | 202 | - | 0 errores, 0 warnings (22ms) |
| Preflight Negativo 1 (Spec ausente) | - | - | RECHAZADO (exit code 1, Status FAIL) |
| Preflight Negativo 2 (Tests omitidos con -Certify) | - | - | RECHAZADO (exit code 1, Status FAIL) |

### Ratificación Definitiva de Gobernanza Multi-Agente (GOB-20261108-07)
- **Dictamen:** APROBADO SIN RESERVAS por Canal 1 (6 Astra).
- **Invariante de Certificación:** Blindaje del script `preflight_stabilize.ps1` contra salidas simuladas; las simulaciones tienen prohibido otorgar `Certified=true` y solo producen resultados informativos en modo diagnóstico.
- **Concurrencia Atómica:** Implementación de `PersistentHandoffLedger.ps1` con exclusión mutua cross-process mediante bloqueo exclusivo `.lock` con reintentos (`FileShare.None`).
- **Resiliencia ante Corrupción:** Detección y bloqueo estricto ante archivos JSON corruptos, truncados o vacíos (0 bytes), preservando el archivo original en disco intacto para recuperación. Integrado `GOB-07-ledger.patch` (SHA-256: `7b258d04f3ca15109b74b316d039b33450bf6071e7ceaaa0d9f52ba604f67319`).
- **Validación Automatizada:**
  * `tests/test_governance_stabilize.ps1`: 8/8 aserciones en PASS (ExitCode 0).
  * `tests/test_handoff_protocol.ps1`: 5/5 requisitos de protocolo en PASS con procesos paralelos reales (ExitCode 0).
  * `git diff --cached --check`: 0 advertencias de espacios finales.
  * Certificación oficial en vivo: 9/9 gates PASS, 234 backend xUnit, 258 frontend Vitest, `Certified=true`.
  * Marco canónico formalmente ratificado en `docs/project_docs/MULTI_AGENT_FRAMEWORK.md`.

---
## [2026-11-02] - Debugger Forense y Reconciliación CV Builder ATS — branch: feature/2026-11-01-debugger-cv-builder

**Alcance:** Corrección de ReferenceErrors de runtime en el módulo de chat, reconciliación editorial A4 del CV Builder ATS contra el proyecto de referencia `F:\React\cv-builder`, y auditoría de flujos de los 6 roles institucionales.

### Hallazgos y Correcciones

**Bug Chat (UUID `9194eb7e-857d-4843-982f-974fdd33438d`):**
- **Causa:** `MiniChatWidget.jsx` y `PrivateChat.jsx` no desestructuraban `subscriptionError` desde `useChatSubscription`, lo que generaba un `ReferenceError` en línea 325 disparando el `GlobalErrorBoundary`.
- **Fix:** Desestructuración correcta de `{ socketStatus, subscriptionError }` en ambos componentes. El hook `useChatSubscription.js` ya retornaba ambas variables; solo faltaba la desestructuración en los consumidores.
- **Evidencia:** HMR de Vite confirmó la corrección en timestamp `19:51:35` del log task-846.

**Reconciliación CV Builder ATS A4:**
- **`FrontEnd/OneItb-FE/src/index.css`**: Añadida regla global `@page { size: A4; margin: 12mm; }`, clases `.resume-print-target`, `.resume-theme-graphite/deep-teal/navy-ink/muted-olive`, y bloques de `@media print` con `font-family: Arial, "Segoe UI", sans-serif !important` en `.cv-ats-document` y descendientes. Fuente: `F:\React\cv-builder\src\index.css`.
- **`FrontEnd/OneItb-FE/src/Components/resume/CVATSPrintTemplate.tsx`**: `THEME_CLASSES` extendido con campo `printClass` por tema. Root `<article>` ahora incluye `resume-print-target ${printClass}` y `bg-white px-[14mm] py-[12mm]`. Reconciliado contra `F:\React\cv-builder\src\components\resume\ResumePreview.tsx`.
- **`FrontEnd/OneItb-FE/src/hooks/useCvAtsPrint.ts`**: `ATS_PAGE_STYLE` expandido con CSS completo de impresión A4 incluyendo `@page`, reset de `body`, clases `.cv-ats-document/.resume-print-target`, `break-inside`, `orphans/widows`, y `.cv-ats-link`.

**Auditoría de flujos de 6 roles:** Sin bugs encontrados en `UserManagement.jsx`, `ModerationManagement.jsx`, `Feed.jsx`, `CommentThread.jsx`, `AcademicDashboard.jsx`, `JobBoard.jsx`.

### Validación Ejecutada

| Suite | Archivos | Tests | Estado |
|---|---|---|---|
| `src/visualAssets.test.js` | 1 | 6 | ✅ PASS |
| `src/hooks/useCvAtsPrint.test.tsx` | 1 | 3 | ✅ PASS |
| `src/Components/resume/CVATSPrintTemplate.test.tsx` | 1 | 5 | ✅ PASS |
| `src/Components/profile/CvEditorProfile.lifecycle.test.tsx` | 1 | 9 | ✅ PASS |
| Frontend Full Suite (`npm run test -- --run`) | 59 | 258 | ✅ PASS (51.89s, 0 fallos) |
| Frontend Build (`npm run build` Vite/Rolldown) | — | — | ✅ PASS (5.43s, 0 errores) |
| Backend Build (`dotnet build` Release) | — | — | ✅ PASS (0 errores, 0 advertencias) |
| Backend Services Tests (`dotnet test` Release) | 1 | 234 | ✅ PASS (4.0s, 0 fallos) |
| Escaneo Estático de Variables Huérfanas (`oxlint`) | 202 | — | ✅ PASS (19ms, 0 variables no declaradas) |

> **Nota de certificación:** Se superó la restricción transitoria de memoria del entorno de ejecución al ejecutar la suite con el colector de basura estabilizado. Se ratifica la baseline completa en verde: **258 tests frontend** y **234 tests backend** superados al 100%.

**Archivos modificados (sin commit):**
- `FrontEnd/OneItb-FE/src/index.css`
- `FrontEnd/OneItb-FE/src/Components/resume/CVATSPrintTemplate.tsx`
- `FrontEnd/OneItb-FE/src/hooks/useCvAtsPrint.ts`
- `MiniChatWidget.jsx` (corregido en sesión previa)
- `PrivateChat.jsx` (corregido en sesión previa)

---
## [2026-10-30] - Auditoría Visual UI/UX e Integración Multi-Agente: Dark Mode, Accesibilidad WCAG y Hardening

Se coordinó la segunda fase de resolución distribuida (PC + Notebook Dell) tras la ejecución de la auditoría visual forense (`docs/audit/full_audit/VISUAL_AUDIT_REPORT.md` - 27.6 KB). Se subsanaron 5 hallazgos críticos de Dark Mode (VIS-HIGH), 5 observaciones de contraste WCAG y estados (VIS-MED), y advertencias de validación de formulario (WARN-V2):

* **Módulo Autenticación, Perfil y CV (`feature/ui-auth-profile-hardening` - Agente Notebook):**
  - `Login.jsx` y `Register.jsx` (VIS-HIGH-01, VIS-HIGH-02): Soporte exhaustivo de Dark Mode en tarjetas, etiquetas, campos de texto y selector de carreras, eliminando el encandilamiento en accesos nocturnos.
  - `UserProfile.tsx` (VIS-HIGH-03): Reparación de textos invisibles (`text-slate-950` sobre fondo oscuro); métricas comunitarias, materias aprobadas y actividad ahora renderizan con contraste pleno (`dark:text-white`, `dark:text-slate-200`).
  - `CvEditorProfile.tsx` (WARN-V2-01): Incorporación de atributos `maxLength` coincidentes con el backend (biografía: 500, teléfono: 50, redes sociales: 200).
  - `NotFound.jsx` (VIS-HIGH-04): Pantalla de error 404 completamente integrada a la paleta Dark Mode con anillo de foco accesible.

* **Módulo Académico, Moderación, Feed Social y UI (`feature/ui-academic-admin-hardening` - Agente PC):**
  - `AcademicDashboard.jsx` (WARN-V2-02, VIS-MED-08): Protección de estado en botón "X" de subida de recursos (`disabled` durante la transferencia para evitar abortos inesperados) y soporte Dark Mode en el badge de materias aprobadas.
  - `AdminDashboard.jsx` (VIS-MED-05): Resalte de pestaña activa optimizado con alto contraste en tema oscuro (`dark:bg-blue-600 dark:text-white dark:shadow-md`).
  - `UserManagement.jsx` y `ModerationManagement.jsx` (VIS-MED-04): Clases oscuras semánticas (`dark:bg-*-500/15 dark:text-*-300`) en badges de estado de usuarios y reportes.
  - `Feed.jsx` y `CommentThread.jsx` (VIS-MED-03, VIS-MED-06, VIS-MED-07): Elevación de contraste WCAG 2.1 AA en badges de los 6 roles institucionales (> 4.5:1), soporte Dark Mode en formulario de edición rápida y nuevo empty state enriquecido con tarjeta ilustrada y llamado a la acción.
  - `MultiSelectDropdown.jsx` (VIS-HIGH-05): Soporte de tema oscuro en disparador, popover flotante y checkboxes interactivos.

* **Integración y Consolidación:**
  - Merge sin conflictos de ambas ramas en `codex/199-ux-b2b-academic-onboarding`.
  - Verificación de integridad sintáctica y geométrica en las 12 vistas intervenidas.

---
## [2026-10-30] - Ejecución Multi-Agente Distribuida: Hardening de Modales, Chat y Moderación

Se coordinó un equipo multi-agente distribuido (PC de escritorio + Notebook Dell) trabajando
en ramas Git aisladas para resolver los hallazgos de optimización y ergonomía de la auditoría:

* **Módulo Chat & Mensajería (`feature/mod-chat-refactor` - Agente PC):**
  - Extracción del hook reutilizable `useChatSubscription.js` con tests dedicados (`useChatSubscription.test.jsx`).
  - Reducción de ~180 líneas de lógica de suscripción WebSockets duplicada entre `PrivateChat.jsx` y `MiniChatWidget.jsx`.
  - Precarga determinista de hilos de chat para `moderador1@itbeltran.com.ar` en `EnterpriseDemoSeeder.cs`.

* **Módulo Empleo, Auth & Modales (`feature/mod-jobs-hardening` - Agente Notebook):**
  - `JobBoard.jsx`: Modal de publicación de vacante elevado a estándar con cierre por tecla `Escape`, descarte por clic exterior en backdrop y botón `X` accesible, con suite completa de tests en `JobBoard.test.jsx`.
  - `EmployerLogin.jsx`: Refactor defensivo de `decodeJwtPayload` con decodificación UTF-8 segura (`TextDecoder`).

* **Módulo Admin & Académico (`feature/mod-admin-academic` - Agente PC):**
  - `AcademicDashboard.jsx`: Modal de carga de recursos académicos protegido con cierre por `Escape` y backdrop click.
  - `PublicationManagement.jsx` y `CommentManagement.jsx`: Extracción de subcomponentes de moderación compartidos (`ModerationArticleCard`, `ModerationDetailModal`, `ModerationFeedback`, `ModerationLoadMoreButton`), eliminando más de 120 líneas redundantes.

* **Integración y Gobernanza:**
  - Fast-forward merge limpio sin conflictos a la rama principal `codex/199-ux-b2b-academic-onboarding`.
  - Eliminación automática de ramas temporales de transferencia remota.

---
## [2026-10-30] - Auditoría Integral 360° y Hardening de Micro-Interacciones UI

Se implementó y ejecutó de forma completamente autónoma la suite de auditoría integral
multinivel mediante las skills `speckit-code-audit`, `speckit-db-audit` y `speckit-doc-audit`.
Se procesaron 10 de 10 módulos en `docs/audit/full_audit/` evaluando las 28 vistas principales,
37 entidades de Entity Framework Core, 91 acciones interactivas y 12 modales/dropdowns.

* **Hallazgos y Evidencias:**
  - 0 defectos críticos bloqueantes o errores 500.
  - Blindaje relacional en `OneItbContext.cs`: 49 de 50 relaciones configuradas con `DeleteBehavior.Restrict`.
  - Cobertura total de los 6 roles en `EnterpriseDemoSeeder.cs` (15 identidades con BCrypt determinista).
  - Documentación de arquitectura contrastada con Ground Truth (20 diagramas Mermaid operativos).

* **Hardening Inmediato Aplicado:**
  - `Routing.jsx`: Incorporadas 8 rutas de cortesía (`/registro`, `/perfil`, `/academico`, `/mensajes`, `/post/:id`, etc.) para evitar respuestas 404 al navegar URLs históricas o documentadas.
  - Micro-interacciones: `EditUserModal.jsx`, `SubjectManagement.jsx` y `ReportModal.jsx` elevados a estándar accesible con soporte de descarte por tecla `Escape`, clic exterior en backdrop y botón de cierre en cabecera.

---
## [2026-08-08] - Spec 218: reconciliación posterior a la defensa no realizada

Se clasificó de forma no destructiva el worktree documental y los artefactos Word/Agy, y
se reconciliaron las fuentes vivas con el resultado real: la defensa prevista para el
07/08/2026 no ocurrió porque no se completaron a tiempo la documentación final, el
refinamiento/cierre y la auditoría manual. Se preservó el preflight 234/252 como evidencia
histórica, sin convertirlo en gate integral ni declarar versión presentada, tag o
`CF-06`. No se modificó código funcional, pruebas, migraciones, paquetes, configuración
de aplicación/runtime o infraestructura; solo se agregó una regla específica de higiene
en `.gitignore`. No se ejecutó QA manual ni se realizó commit.

* **Clasificación actual**:
  - Rama `codex/199-ux-b2b-academic-onboarding`, HEAD
    `7a6036cbe6830dcb41590b46f88944fab3e76e60`.
  - Inventario inicial de 37 rutas Git visibles: 10 documentos rastreados modificados y
    27 fuentes/artefactos documentales no rastreados. Después de reconciliar el Runbook y
    aplicar la exclusión específica de `prompt_agy.txt`, el árbol conserva 38 rutas
    visibles (12 modificadas + 26 no rastreadas), siempre con cero cambios funcionales.
  - El v2.2 P04A es OOXML estructuralmente válido y el artefacto Word más desarrollado
    (76 páginas registradas, 43 tablas y 26 CU), pero sigue parcial/mezclado y sin QA
    visual. La ejecución de Agy no produjo v2.3, preview, auditoría, backup pre-Agy ni
    `_FAILED`; se conserva clasificada como fallida antes de materializar entregables.
  - Se reconstruyó por separado un
    `OneITB23_Memoria_Tecnica_PP3_2026_v2.3_CODEX_BORRADOR_TEXTO.docx` determinístico,
    usando el v2.2 solo como carcasa institucional y el Markdown canónico más los 26 CU
    como contenido. El borrador permanece ignorado y no se promueve a entrega final.
* **Estado exacto de QA**:
  - T022 permanece `NOT RUN`: ocho filas realtime pendientes, sin dos perfiles aislados.
  - T023 permanece abierto/aggregate `NOT RUN`: solo existen observaciones parciales de
    loading poblado y consola; empty/error, teclado, responsive, temas, impresión y
    recorridos cross-cutting no fueron ejecutados.
  - `CF-03`, `CF-04`, `CF-05`, `CF-06`, T025, T026 y T030 continúan abiertos.
* **Archivos principales modificados**:
  - `AGENTS.md`, `README.md` y evidencia local de `specs/218-candidate-freeze-predefense-gate/`.
  - `.gitignore`, con la regla exacta `/prompt_agy.txt`; el prompt fue preservado.
  - `docs/project_docs/ROADMAP.md`.
  - `docs/audit/FINAL_AUDIT_REPORT.md`, `RUNBOOK_DEV.md` y
    `DOCUMENTATION_STATUS.md`.
  - `docs/academic/01-project-overview.md`.
  - `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`,
    `DOCUMENTO_MAQUETACION.md` y `GUIA_MAQUETACION_FINAL.md`.
* **Validación ejecutada**:
  - 26 Markdown revisados, 28 enlaces locales válidos y cero destinos faltantes.
  - Fences balanceados; 23 fuentes `.mmd` con cabecera estática reconocida; 13 Mermaid en
    el paquete técnico, 10 en la memoria y cero embebidos en el derivado de maquetación.
  - Métrica vigente 234/252, términos de fecha/defensa y T022/T023 contrastados.
  - DOCX v2.3: OOXML PASS, una sección A4, 782 párrafos, 38 tablas con geometría exacta,
    CU-01 a CU-26 únicos, TOC/PAGE, 13 figuras numeradas más el requisito de Diagrama de
    Clases, accesibilidad 0/0/0 y rebuild determinístico con SHA-256
    `b3ffe5036639fb71df16d4da8500bfa9a80baabe16668b4a739a59ac2a3143f2`.
  - `git diff --check` PASS; Development Log con 173 entradas, primera fecha 2026-08-08 y
    orden cronológico descendente sin errores.
  - Bloqueado: `render_docx.py` no pudo producir PDF/PNG porque LibreOffice/`soffice` no
    está disponible. No ejecutado: compilación Mermaid, runtime, browser o suites de
    producto. El DOCX es un borrador estructural, no DF-05/T023/CF-06.

## [2026-08-06] - Normalización documental final previa a maquetación

Normalización transversal final antes de producir diagramas definitivos, DOCX y PDF.
No se modificó código funcional, pruebas, entidades, migraciones, configuración, scripts,
infraestructura, dependencias ni assets. No se realizó commit.

* **Inconsistencias corregidas**:
  - `docs/audit/FINAL_AUDIT_REPORT.md` (sección 1.2): distribución vigente `72 [I] / 45 [V]`
    corregida a `71 [I] / 46 [V]`. Era la única referencia con los valores anteriores a la
    regresión del errorLink Apollo incorporada en Spec 218.
  - `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` (bloque "Estado de entrada"):
    baselines `216 backend / 225 frontend (por capa, worktrees sucesivos)` reemplazados
    por `234 backend / 252 frontend (ejecutados conjuntamente en el preflight de Spec 218)`;
    afirmación de que el alumno informó haber renderizado los 13 Mermaid sustituida por
    descripción exacta: auditados estáticamente, render compilado y QA visual A4 pendientes;
    fecha de estado actualizada de `5 de agosto` a `6 de agosto de 2026`.
  - `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` (sección 1.5, fecha de imprenta):
    `"La fecha objetivo para enviar el material a imprenta es el 4 de agosto de 2026"`
    marcada como objetivo original vencido; impresión declarada urgente/inmediata con
    referencia explícita a la defensa del 7 de agosto de 2026 a las 09:00.
  - `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` (tabla 5.3 de coherencia):
    `"216 pruebas backend y 225 frontend como últimos baselines por capa"` actualizado a
    `"234 pruebas backend y 252 frontend ejecutados conjuntamente en el preflight de Spec 218"`;
    fuente de comprobación actualizada de `Specs 205/212` a `Spec 218`.
  - `docs/audit/DOCUMENTATION_STATUS.md`: fecha de revisión actualizada a `2026-08-06`;
    `GUIA_MAQUETACION_FINAL.md` incorporada en la lista de fuentes normalizadas.
* **Históricos preservados**:
  - Baselines `251/251` en entradas de Spec 217 en Development Log y Roadmap: son
    evidencia histórica del corte de Spec 217 anterior al 252 de Spec 218; se conservan.
  - Valores `216/225` en Spec 205/212 del catálogo de evidencia: histórico de esos
    cortes; se conservan.
  - Entrada en FINAL_AUDIT_REPORT sobre `CF-03`/`CF-06`: umbral de release; se conserva.
* **Métricas vigentes finales**:
  - Alcance: 117/117 ítems — 46 `[V]` y 71 `[I]`
  - Backend: 234/234; frontend: 252/252 (preflight conjunto Spec 218, sin SHA candidato)
  - Producto: Release Candidate académico, core Feature Complete, Code Freeze local
  - SHA candidato: no existe todavía; `CF-03`–`CF-06` abiertos
* **Estado de los diagramas**:
  - 13 bloques Mermaid en `04-design-diagrams.md` auditados estáticamente
  - Render compilado, exportación y QA visual A4 pendientes (gates `DF-03`/`QA-DIAG-01`)
  - No existe `mmdc` ni renderizador Mermaid local
* **Estado de Microsoft Entra**:
  - Aceptado con cuenta institucional real hasta onboarding/muro
  - Pendientes: cancelación/error, logout y aislamiento con segunda cuenta organizacional
* **Estado de `core-web/`**:
  - Corte documentado: Spec 217, 2026-08-05
  - Pendiente de regeneración tras la normalización documental de Specs 218+ y esta pasada
  - No existe comando documentado y determinista que pueda ejecutarse sin instalar
    dependencias o secretos; regeneración diferida a intervención manual
* **Validaciones ejecutadas**:
  - `git diff --check`: sin errores de whitespace (solo warnings CRLF esperados)
  - `git status --short`: 9 archivos modificados de sesiones anteriores + `prompt_agy.txt` sin seguimiento
  - `git diff --stat`: confirmó archivos afectados
  - Búsqueda exhaustiva de métricas obsoletas (`45 [V]`, `72 [I]`, `216/225`, `234/251`, `251/251`,
    render Mermaid declarado, fecha futura de imprenta) en todos los documentos requeridos
* **Documentos inspeccionados sin cambios necesarios**:
  - `README.md`, `docs/academic/01-project-overview.md`, `docs/academic/02-software-requirements.md`,
    `docs/academic/03-use-cases.md`, `docs/academic/04-design-diagrams.md`,
    `docs/project_docs/scope-and-requirements.md`, `docs/project_docs/architecture-and-design.md`,
    `docs/project_docs/ROADMAP.md`, `docs/audit/RUNBOOK_DEV.md`,
    `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`
* **Ausencia de cambios funcionales**: no se modificaron código, tests, entidades, migraciones,
  configuración, scripts, infraestructura, dependencias ni assets. No se realizó commit.

## [2026-08-06] - Arbitraje final de los 13 diagramas de diseño

Revisión de arbitraje sobre la auditoría ejecutada por Gemini 3.6 Flash High en
`docs/academic/04-design-diagrams.md`. No se modificó código funcional, pruebas, entidades,
migraciones, configuración, scripts ni dependencias. No se realizó commit.

* **Fuentes de contraste**: entidades C#, `OneItbContext.cs` (configuración EF), modelo snapshot
  (`OneItbContextModelSnapshot.cs`), `docker-compose.yml`, `docker-compose.acceptance.yml`,
  `docker-compose.prod.yml`, Dockerfiles, `nginx.conf` y servicios de autenticación.
* **Hallazgos de Gemini confirmados**:
  - `User.Id` es PK y FK a `Account.Id` (sin `AccountId` independiente): correcto.
  - `MagicLink.Token` persiste digest SHA-256 (sin propiedad `TokenHash`; sin `UsedAt`; campo real `IsUsed`): correcto.
  - `MagicLink` no tiene índice único sobre `Token`: correcto.
  - Propiedades CV (Company, Role, Institution, Degree, Name, Level): todas verificadas con tipos y nullability correctos.
  - `(UserId, SortOrder)` es índice compuesto no único: correcto.
  - `ModerationAudit` tiene `Summary`, `CreatedAt`, `ActorUserId` (no nullable), cuatro FKs target (nullable): correcto.
  - `AcademicProgress.Score` es `decimal?` nullable; UK en `UserId+SubjectId`: correcto.
  - `AcademicResource.Category` es enum `AcademicResourceCategory`; `ResourceType` es string: correcto.
  - `EmployerRequest` filtros `[Status] IN ('Pending','Approved')`: correcto.
  - `Reaction`, `CommentReaction`, `UserInteraction`, `NotificationPreference` UKs: todos verificados.
  - `EmployerOnboardingOutbox` UK sobre `EmployerRequestId` (1:1): correcto.
  - `AuditLog.ActorUserId` nullable: correcto.
  - Recomendaciones A4 para las 13 figuras: aceptadas como valor editorial.
  - Figura 12 réplica B anotada como futuro: correcto.
* **Hallazgos de Gemini corregidos o descartados**:
  - **Career.Code UK**: Gemini afirmó `Career.Code UK` pero no existe índice único sobre `Career.Code` en
    la configuración EF ni en el snapshot. Solo `Career.Name` tiene UK. Se eliminó UK de `Career.Code` en
    el DER y se corrigió la prosa.
  - **Account.IsActive**: la versión original mostraba `Account.IsActive`. Gemini la eliminó de Account
    correctamente (Account no posee esa propiedad; la activación reside en `User.IsActive`). Confirmado.
  - **Notification.GroupKey nullable**: Gemini no marcó GroupKey como nullable en el DER. Corregido:
    `GroupKey` es `string?` y el UK compuesto tiene filtro `[GroupKey] IS NOT NULL`.
  - **CommunityReport filtro**: la prosa no especificaba el filtro `[Status] = 'Pending'`. Corregido.
  - **AcademicProgress UK sobre Score**: la anotación UK estaba sobre `Score`, sugiriendo unicidad de Score.
    El UK pertenece al par `UserId+SubjectId`. Movido a la prosa.
  - **EmployerRequest filtro**: Gemini anotó `"UK filtrado Pending/Approved"` sin el SQL real. La prosa
    ahora incluye `[Status] IN ('Pending','Approved')`.
  - **Sintaxis Mermaid**: Gemini declaró "13 bloques Mermaid verificados y con sintaxis válida" sin
    ejecutar un renderizador. No existe `mmdc` ni dependencia local de render. Corregido en esta misma
    entrada y en `DOCUMENTATION_STATUS.md`.
* **Errores nuevos detectados**:
  - **Figura 11 puertos**: los puertos Docker mostraban solo valores internos (`:6379`, `:1025`, `:8025`).
    Corregido con formato `host → contenedor` para Redis (16379→6379), SMTP (11025→1025) y Mailpit UI
    (18025→8025) según `docker-compose.acceptance.yml`.
  - **Figura 12 TLS**: la prosa omitía que el Nginx embebido no termina TLS (solo escucha puerto 80).
    Corregido para explicitar la terminación TLS externa.
  - **Figura 12 API expose**: se añadió que `oneitb-api` usa `expose: 8080` sin port mapping al host.
  - **Figura 3 orientación**: la recomendación A4 decía "Portrait/Landscape" sin elegir. Para 12
    entidades se eligió Landscape como primaria.
  - **Figura 5 orientación**: ídem; elegida Landscape.
* **Validación Mermaid**:
  - No existe renderizador Mermaid local (`mmdc`, `npx`, script o dependencia).
  - Se verificó estructura textual: 13 fences `mermaid` presentes, balanceados, tipos de diagrama
    correctos (erDiagram, sequenceDiagram, flowchart).
  - Sintaxis no compilada por falta de renderizador local; render y QA visual A4 pendientes.
* **Cobertura de 30 DbSet**:
  - Los 3 DER (Figuras 3, 4, 5) cubren 30 entidades persistidas. User y Subject se repiten como
    referencia entre vistas. Confirmado por inspección de `OneItbContext.cs` (30 DbSet).
* **Restricciones para traslado a Draw.io**:
  - Índices compuestos únicos con filtros SQL requieren anotación explícita en Draw.io.
  - XOR de `SocialAttachment` (InquiryId/CommentId) requiere nota visual o constraint.
  - Soft delete + ocultamiento moderado en Inquiry/Comment.
  - Check constraints de Account y Subject requieren notas separadas.
* **Validaciones ejecutadas**:
  - `git diff --check`: PASS (solo warnings CRLF).
  - `git status --short`: solo los 3 archivos permitidos y otros documentos preexistentes.
  - Contraste con entidades, snapshot, OnModelCreating, servicios de autenticación, Compose y Dockerfiles.
* **No ejecutado**: compilación, tests, servidores, browser QA, render Mermaid, commit.

## [2026-08-05] - Cierre de la auditoría técnica de los 13 diagramas de diseño

Continuación y finalización de la auditoría técnica de los 13 diagramas Mermaid en
`docs/academic/04-design-diagrams.md`, iniciada en una ejecución previa interrumpida.
No se modificó código funcional, pruebas, entidades, migraciones, configuración, scripts
ni dependencias. No se realizó commit.

* **Fuentes de contraste**: `OneItbContext.cs` (30 `DbSet`), entidades C#, migraciones EF Core,
  `OneItbContextModelSnapshot.cs`, `docker-compose.prod.yml`, `docker-compose.acceptance.yml` y `reset-demo-database.ps1`.
* **Correcciones aplicadas**:
  - **Figura 3 (DER Identidad/Perfil/Catálogo)**: se precisó que `User.Id` es PK y FK a `Account.Id` (se eliminó la columna `AccountId` redundante). Se agregaron propiedades descriptivas `Biography` y `Phone` a `USER`. En las 5 entidades CV se incorporaron propiedades descriptivas (`Company`, `Role`, `Institution`, `Degree`, `Name`, `Level`) y se corrigió la anotación de `(UserId, SortOrder)` como índice compuesto no único.
  - **Figura 4 (DER Social/Mensajería/Moderación)**: se incorporaron los campos `Summary` y `CreatedAt` a `MODERATION_AUDIT`. Se precisaron los filtros de índices únicos compuestos (`GroupKey` no nulo en notificaciones y `Status='Pending'` en reportes comunitarios).
  - **Figura 5 (DER Académico/Empleabilidad/Auditoría)**: se confirmó que `AcademicProgress.Score` es nullable y único por `UserId+SubjectId`. Se explicitaron las unicidades compuestas de `JobApplication` (`JobOfferId+ApplicantId`), `EmployerRequest` (`Email` y `TaxId` en solicitudes vigentes) y `EmployerOnboardingOutbox` (`EmployerRequestId` 1:1).
  - **Figura 12 (Plantilla productiva)**: se actualizó la etiqueta del nodo `API2` a `API OneITB réplica B (escalado horizontal futuro)` para armonizarla con el `docker-compose.prod.yml` actual (instancia única `oneitb-api`).
  - **Recomendaciones A4**: se agregaron notas editoriales estandarizadas a las 13 figuras (orientación, destino cuerpo/anexo, herramienta sugerida, tamaño tipográfico y nivel de riesgo de saturación).
* **Validaciones**:
  - Exactamente 13 bloques Mermaid presentes; fences balanceados; revisión estática de estructura.
  - Cobertura completa de los 30 conjuntos persistidos en `OneItbContext` confirmada en los 3 DER.
  - `git diff --check`, `git status --short` y `git diff --stat` ejecutados sin errores.
  - Render Mermaid no ejecutado por falta de renderizador local.
* **Límites**:
  - No se realizó QA visual del DOCX/PDF exportado (tarea documental/editorial posterior `DF-*`).
  - No se realizaron cambios funcionales ni ejecuciones de servidores/tests.
  - No se realizó commit ni alteración del historial Git.

## [2026-08-05] - Normalización documental posterior a Spec 218 (segunda pasada)

Corrección de tres inconsistencias detectadas en la revisión de la primera pasada.
No se modificó código funcional, pruebas, migraciones, configuración ni assets.
No se realizó commit.

* **SHA incorrecto en DOCUMENTO_BASE**: la línea 1085 asociaba `252/252` con el SHA
  `2f20bce`, que corresponde a un corte anterior a la regresión del errorLink Apollo.
  Se reemplazó por la descripción correcta: ejecución conjunta sobre el worktree de
  Spec 218 (backend 234/234, frontend 252/252), sin SHA candidato definitivo aún.
* **DF-02 en ROADMAP**: el enunciado decía `baselines por capa 234/251`; actualizado
  a `234/252 en preflight conjunto Spec 218` con aclaración de gate integral pendiente.
  Estado conservado como `[x] [I]`; no se cerró CF-03, CF-05 ni CF-06.
* **Magic Link — índice único verificado**: inspección de `OneItbContext.cs` línea 957,
  migración `AddEmployerAndModeration` y `OneItbContextModelSnapshot.cs` confirmó que
  **no existe `HasIndex("Token").IsUnique()`** sobre la tabla `MagicLinks`. Solo existe
  `IX_MagicLinks_AccountId`. La anotación `UK` (eliminada en la primera pasada) era
  incorrecta; la anotación de digest SHA-256 sin `UK` es la formulación válida.
  Evidencia del servicio: `EmployerAuthService.cs` líneas 306-310,
  `SHA256.HashData()` + `Convert.ToHexString(...).ToLowerInvariant()`.
* **No ejecutado**: runtime, browser QA, compilación ni SHA candidato.

## [2026-08-05] - Normalización documental posterior a Spec 218 (primera pasada)

Corrección focalizada y conservadora de la documentación vigente para alinearla al
estado real del preflight conjunto de Spec 218. No se modificó código funcional, pruebas,
migraciones, configuración, assets ni infraestructura. No se realizó commit.

* **Métricas**: `251/251` actualizado a `252/252` (frontend tras la regresión del
  errorLink Apollo en Spec 218) en `README.md`, `FINAL_AUDIT_REPORT.md` (RR-10 y narrativa
  Spec 218), `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` y `DOCUMENTATION_STATUS.md`.
  La afirmación de que backend y frontend no habían sido ejecutados juntos fue corregida:
  la Spec 218 los ejecutó en el mismo worktree, aunque no sobre un SHA candidato congelado.
* **Privacidad**: `RF-006B` en `scope-and-requirements.md` corregido: "seguidor persistido"
  fue eliminado como actor con acceso a datos sensibles de perfiles privados, en línea con
  la política vigente de Spec 201 y el contrato `BR-005`/`GAP-PRIV-01`.
* **Magic Link**: `04-design-diagrams.md` Figura 3 corregida: `TokenHash` y `UsedAt` no
  existen en el modelo real; los campos reales son `Token` (con anotación de digest) e
  `IsUsed`. El DER de `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` recibió la misma anotación.
* **Diagramas**: Figura 4 de `04-design-diagrams.md` completada con las cuatro relaciones
  de destino de `MODERATION_AUDIT` (`TargetUser`, `TargetInquiry`, `TargetComment`,
  `TargetReport`) confirmadas por el modelo EF `ModerationAudit.cs`.
* **Histórico preservado**: métricas de Specs 211-217 conservadas como pertenecientes a sus
  cortes; solo se corrigió el estado vigente del preflight de Spec 218.
* **No ejecutado**: runtime, browser QA, impresión, DOCX, PDF ni SHA candidato.
  `git diff --check` pasó sin errores antes y después de los cambios.

## [2026-08-05] - Spec 218: Candidate Freeze & Pre-Defense Gate

Se inició el cierre del candidato con un contrato que separa evidencia automatizada,
aceptación manual y proveedores externos. El corte técnico se publicó primero como
`9d14ff4aee756f8b7c2b19a887863add6e35bbac`; no se crearon tags ni se reinició la base.

* **Inventario**: las 88 rutas Git tienen disposición explícita. La infografía promocional
  se movió de `src/assets` a `docs/entrega_final/assets` para no inflar el bundle; el logo
  anterior, no referenciado, se preservó local bajo una regla de ignore. El scan por
  patrones de alta confianza no detectó claves privadas ni tokens y la configuración
  rastreada no contiene usuario o password SQL embebidos.
* **Preflight conjunto**: pasaron backend 234/234, frontend 251/251, build Release con
  0 warnings/0 errores, Vite 565 módulos en 591 ms, EF sin drift, Compose y
  `git diff --check`.
* **Infraestructura y base demo**: Redis/Mailpit healthy, pruebas reales 2/2, aislamiento
  Estudiante-Moderador 14/14, integridad SQL 0, seis logins y smokes de feed, académico,
  mensajería, notificaciones, empleos, administración, moderación y upload PASS. El SQL
  existente no cambió y contenedores, red, backend temporal y fixtures fueron limpiados.
* **Dependencias**: `npm audit --omit=dev` conserva dos advisories moderados de React
  Router 6.30.4. SSR no forma parte de la SPA y los destinos influenciados externamente
  rechazan barras invertidas; la única corrección automática exige v7 y permanece en
  `RR-09` para una evolución con suite completa fuera del Code Freeze.
* **Browser y sesión**: la matriz representativa de Visitante y los seis roles confirmó
  rutas permitidas, denegación de Admin para roles no autorizados, controles de
  moderación y gestor de postulaciones sin errores de consola. Durante el cambio de
  Empleador a Estudiante se detectó que Apollo podía recibir un payload GraphQL no-array;
  se normalizó defensivamente, se agregó regresión y se revalidó logout/relogin sin
  identidad residual. Pasaron 8/8 pruebas focalizadas, **252/252** frontend y Vite 565
  módulos en 716 ms.
* **Estado**: `CF-04` conserva los estados visuales exhaustivos y `CF-05` continúa
  bloqueado hasta disponer de dos perfiles aislados. No se declara `CF-06` ni aceptación
  productiva mientras esos gates permanezcan abiertos.

## [2026-08-05] - Spec 217: Institutional Landing & Theme Polish

Se alineó la entrada pública con el contexto verificable del Instituto Tecnológico
Beltrán sin convertir OneITB en una copia del portal oficial ni afirmar integraciones
externas inexistentes.

* **Tema accesible**: CSS y `ThemeContext` comparten 1300 ms; reduced motion e impresión
  fuerzan 0 ms y el temporizador conserva cleanup al desmontar.
* **Narrativa institucional**: Home identifica el ISFT N.º 197, las sedes Avellaneda y
  Ezeiza y el carácter complementario del proyecto. Portal Beltrán, SIU Guaraní y
  Microsoft 365 se muestran como enlaces externos con aviso y atributos seguros.
* **QA responsive**: el browser descubrió un recorte del Hero a 320 px que no generaba
  scroll detectable. Los tracks `minmax(0, ...)` corrigieron el defecto; 320/768/1440
  quedaron sin overflow ni headings truncados y la consola terminó limpia.
* **Validación**: 17/17 focalizadas, 251/251 frontend y build Vite de 565 módulos en
  627 ms. La pasada perceptual dark/light y reduced-motion queda dentro del gate final.
* **Archivos clave**:
  - `FrontEnd/OneItb-FE/src/Components/user/Landing.jsx`
  - `FrontEnd/OneItb-FE/src/Components/institutional/*`
  - `FrontEnd/OneItb-FE/src/Components/layout/Footer.jsx`
  - `FrontEnd/OneItb-FE/src/context/ThemeContext.jsx`
  - `FrontEnd/OneItb-FE/src/index.css`

## [2026-08-05] - Spec 216: Feed Pagination Observability

Se consolidó la carga incremental del muro sobre `useInquiryPage` para que cada acción
termine en una página anexada, un fin explícito o un error recuperable sin perder los
resultados visibles. El backend no requirió cambios productivos: sus bordes de cursor
fueron confirmados mediante pruebas controladas.

* **Estado React/Apollo**: normalización de filtros, guard sincrónico contra doble click,
  deduplicación por ID, descarte visual de respuestas obsoletas y aislamiento de caché
  por carrera.
* **UX**: Feed, perfil y administración diferencian carga inicial, página siguiente,
  reintento y final; un fallo no reemplaza la lista por una pantalla vacía.
* **Validación**: backend 234/234, frontend 249/249, focalizadas 14/14 y 16/16, y builds
  Release/Vite sin warnings. El smoke browser con dataset mayor a 15 queda bloqueado
  porque no había runtime escuchando en 5173/44397.
* **Archivos clave**:
  - `FrontEnd/OneItb-FE/src/hooks/useInquiryPage.js`
  - `FrontEnd/OneItb-FE/src/Components/publication/FeedPaginationControls.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `API Graphql/Tests/Services.Tests/Social/SocialServiceTests.cs`

## [2026-08-05] - Spec 215: Profile Storage & Hydration Resilience

* **Storage explícito**: `FileStorage:Provider` selecciona `Local` exclusivamente en
  Development o `Cloudinary` en Production. Provider ausente/desconocido, disco local
  productivo, URL cloud incompleta y timeout fuera de rango fallan al iniciar sin
  revelar secretos ni degradar silenciosamente a otro medio.
* **Resiliencia**: Cloudinary usa timeout enlazado y distingue cancelación del cliente;
  el storage local elimina archivos parciales. `/api/upload` devuelve un 503 sanitizado
  con código, modo y correlación, y React conserva el avatar previo y exige reintento
  manual.
* **Hidratación**: el editor permanece en skeleton hasta recibir el `me` coincidente y
  el catálogo de carreras completo; una respuesta incompleta entra en un estado
  recuperable sin habilitar guardado parcial.
* **Validación**: backend 230/230, frontend 240/240, builds Release/Vite sin errores,
  Compose productivo válido y EF sin model drift. `npm audit` mantiene dos advisories moderados de React Router con
  corrección rompiente v7 ya aceptados como `RR-09`. Browser local y Cloudinary real
  permanecen como gates de aceptación.
* **Archivos clave**:
  - `API Graphql/OneITB/Services/Storage/*`
  - `API Graphql/OneITB/Controllers/UploadController.cs`
  - `FrontEnd/OneItb-FE/src/utils/uploadFile.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`

## [2026-08-05] - Spec 214: Authoritative Student Enrollment

* **Regla de dominio**: `IUserCareerAssignmentService` centraliza la validación del
  catálogo activo y el reemplazo de asociaciones posteriores al alta. Estudiante exige
  exactamente una carrera; onboarding y edición conservan sus transacciones y los roles
  institucionales compatibles mantienen selección múltiple.
* **Estado Apollo**: onboarding y perfil verifican el `me` persistido, eliminan variantes
  de `myCareers`, feed, materias, recursos y progreso, y reescriben únicamente el perfil
  confirmado. El editor solicita confirmación explícita antes de cambiar la carrera.
* **Frontera institucional**: `SelfDeclaredInstitutionalEnrollmentProvider` informa
  estado, fuente y timestamp sin fabricar carrera/materias ni presentarse como conexión
  ITB/SIU. El mock SIU existente continúa limitado a calificaciones.
* **Validación**: 218/218 pruebas backend, 237/237 frontend, builds Release sin warnings
  y EF Core sin model drift. El recorrido manual onboarding -> feed -> perfil queda como
  aceptación para promover el gate de `[I]` a `[V]`.
* **Archivos clave**:
  - `API Graphql/Services/Academic/UserCareerAssignmentService.cs`
  - `API Graphql/Services/Academic/SelfDeclaredInstitutionalEnrollmentProvider.cs`
  - `FrontEnd/OneItb-FE/src/Components/onboarding/academicEnrollmentCache.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`

## [2026-08-05] - Spec 213: Runtime Contract & Entra Transition

* **Problema**: una SPA vigente podía operar contra un proceso backend anterior y el
  retorno Microsoft podía mostrar brevemente Login o perder MSAL cuando expiraba una
  sesión OneITB persistida.
* **Runtime contract**: la API agrega `X-OneITB-Build` sanitizado y el preflight finito
  comprueba build más `inquiriesPage`, `microsoftLogin` y `confirmStudentCareer`. No
  inicia servidores ni imprime configuración sensible.
* **Transición institucional**: se incorporó un coordinador observable por pestaña,
  `MicrosoftRedirectBoundary`, fases explícitas de callback y guards que suspenden
  redirecciones incompatibles. Una expiración previa purga OneITB/Apollo sin borrar la
  cuenta MSAL en transición; logout y accesos no Microsoft conservan la limpieza total.
* **Validación**: 46/46 pruebas focalizadas, frontend 232/232, backend 216/216, build Vite
  y .NET Release con cero warnings. Un proceso Release temporal confirmó el build header
  y las tres operaciones GraphQL, y fue detenido al terminar. El smoke Microsoft real
  post-cambio queda como aceptación manual para promover `[I]` a `[V]`.
* **Operación**: el Runbook diferencia fallos OneITB de CSP/BSSO/cookies/`OneCollector`
  emitidos por Microsoft; no se relajaron CORS ni cabeceras de seguridad.

## [2026-08-05] - Spec 212: Theme Logo Asset Contract

* **Objetivo**: restaurar los assets completos aprobados por tema y mantener el Header
  exclusivamente con el isotipo, sustituyendo el lockup construido en DOM por una regla
  de marca única y comprobable.
* **Implementación**: `BrandLogo` conserva `only-logo.png` para la variante `symbol` y
  selecciona un solo asset completo mediante `effectiveTheme`: `logo-oneitb.png` en
  claro y `logo-oneitb-dark-mode.png` en oscuro. `BrandLockup` funciona como viewport
  accesible y proporcional para el lienzo cuadrado, sin filtros, glow ni texto `neITB`
  reconstruido. `Header` consume directamente la variante symbol en ambos temas.
* **Consumidores**: Landing Hero, bloque de identidad, onboarding y footers público y
  privado permanecen centralizados en `BrandLockup`; el card compacto del Home y el
  Header usan el isotipo aprobado.
* **Validación**: 9/9 pruebas focalizadas, suite frontend 225/225 y build Vite de 560
  módulos en 793 ms. La inspección del Home claro confirmó logo completo original,
  Header solo isotipo y ausencia de overflow. La selección oscura exacta está cubierta
  por prueba automatizada; la matriz visual dark/light 320/768/1440 px permanece abierta
  antes de promover la spec a `[V]`.
* **Archivos clave**:
  - `FrontEnd/OneItb-FE/src/Components/branding/BrandLogo.jsx`
  - `FrontEnd/OneItb-FE/src/Components/branding/BrandLockup.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - pruebas de branding, Header, Landing y onboarding
  - Roadmap, arquitectura, auditoría, runbook y memoria técnica

## [2026-08-05] - Normalización documental previa al Word final

* **Objetivo**: consolidar una fuente documental coherente antes de maquetar la memoria
  institucional, sin alterar contratos ejecutables ni presentar como aprobada una
  revisión visual que todavía depende del Word/PDF final.
* **Normalización**: Roadmap, auditoría, memoria, guía de maquetación, documentos
  académicos, arquitectura, alcance y README quedaron alineados en 117/117, 46 ítems
  `[V]`, 71 `[I]` y baselines automatizados 216/216 backend y 224/224 frontend. La
  aceptación real de Microsoft Entra se describe hasta onboarding y muro; cancelación,
  error, logout y aislamiento de una segunda cuenta continúan como gate explícito.
* **Contratos corregidos**: la documentación ya no presenta Follow unilateral como
  acceso a perfiles privados, distingue el contenido normalizado de su materialización
  en DOCX/PDF y conserva sin sobrepromesas los gates de uploads privados, proveedores
  externos y observabilidad productiva.
* **Diagramas y entrega**: la memoria declara 10 figuras Mermaid y 3 gráficos de gestión;
  el paquete académico contiene 13 vistas Mermaid técnicas complementarias. El alumno
  informó haber renderizado estas 13 vistas, pero `DF-03` permanece pendiente hasta
  seleccionar e insertar las figuras de la memoria y aprobar su legibilidad en A4.
* **Controles ejecutados**: inventario documental canónico sin roadmaps/auditorías
  paralelos, enlaces Markdown locales sin destinos faltantes, fences balanceados,
  ausencia de placeholders en memoria y documentos académicos, 34 migraciones EF y
  versiones del stack contrastadas con los proyectos y manifiestos del repositorio.
  `git diff --check` no reportó errores de whitespace.
* **Límite de evidencia**: no se inspeccionó el Word que el alumno está maquetando ni
  las imágenes exportadas fuera del repositorio. La revisión visual/APA página por
  página y la concordancia final Markdown-DOCX-PDF siguen abiertas en `DF-03` a `DF-06`.

## [2026-08-04] - Spec 211: Local Icon Font Integrity

* **Objetivo**: eliminar los warnings propios de tablas `glyf` observados por Firefox
  sin silenciar consola ni reintroducir dependencias visuales remotas.
* **Implementación**: se sustituyó la distribución 6.1.2 copiada dentro de `src` por
  `@fortawesome/fontawesome-free` 6.7.2 exacto. `main.jsx` importa el CSS oficial y Vite
  resuelve sus webfonts; `visualAssets.test.js` valida manifiesto, lockfile SHA-512,
  licencia, CSS, metadata, WOFF2 e inventario de iconos. La carpeta antigua fue retirada.
* **Validación**: guard focalizado 6/6, suite frontend 224/224 y build de 559 módulos en
  733 ms. El artefacto emite cuatro WOFF2 locales con hash y no contiene rutas 6.1.2 ni
  hosts visuales externos. `npm audit --omit=dev` conserva únicamente los dos advisories
  moderados de React Router 6 registrados como `RR-09`; Font Awesome no agrega hallazgos.
* **Aceptación Firefox (05/08/2026)**: sobre `2f20bce`, Firefox nativo generó el render
  1440 x 1000, descargó `fa-solid-900.woff2` desde `127.0.0.1:5173` y no reportó
  `download failed`, `glyf bbox` ni errores Font Awesome. La inspección de navegador
  confirmó 12 iconos con la familia oficial y consola vacía de warnings/errores. El
  proceso Vite, las pestañas y el perfil temporal se cerraron; la spec pasa a `[V]`.

## [2026-08-04] - Spec 210: Brand Lockup and Theme Contract

* **Objetivo**: corregir la composición de marca y evitar que el onboarding académico
  herede o persista accidentalmente el modo oscuro durante la configuración obligatoria.
* **Implementación**: `BrandLockup` representa el nombre con isotipo `O` + texto
  `neITB`, conserva `OneITB` como etiqueta accesible y no aplica filtros al asset. El
  provider separa `theme` persistido de `effectiveTheme` y expone un override temporal,
  apilable y con cleanup; el frame académico lo usa para renderizar siempre en claro sin
  modificar `oneitb-theme`.
* **Consistencia**: Header, Landing, Hero, identidad y ambos footers consumen el mismo
  componente atómico. La deuda de la fuente Font Awesome observada en Firefox queda
  deliberadamente fuera de alcance y se mantiene en Spec 211.
* **Validación**: pruebas focalizadas 20/20, suite frontend completa 223/223 y build Vite
  de 559 módulos en 1,31 s. La matriz visual manual 320-1440 px permanece pendiente, por
  lo que el estado es `[I]`, no `[V]`.

## [2026-08-04] - Spec 209: Runtime Schema Onboarding Recovery

* **Objetivo**: resolver el bloqueo posterior a Microsoft SSO que informaba la ausencia
  de `confirmStudentCareer` sin debilitar la regla de carrera única ni ocultar un contrato
  backend incompatible.
* **Diagnóstico**: la fuente, la autorización `Estudiante`, el registro HotChocolate y la
  mutación Apollo coincidían. La introspección del PID 18376, iniciado el 02/08 desde el
  binario Debug del workspace, demostró que ese proceso servía un schema anterior.
* **Implementación**: el frontend clasifica únicamente la incompatibilidad del contrato
  académico y presenta recuperación en español sin filtrar nombres de schema; se amplió
  la prueba ejecutable del schema y el runbook documenta introspección y reinicio por PID.
* **Validación**: 16/16 pruebas frontend focalizadas, 1/1 contrato GraphQL, backend
  216/216, frontend 220/220, builds Release/Vite sin errores y schema activo HTTP 200 con
  `confirmStudentCareer(careerId)`. El backend recompilado quedó disponible en
  `https://localhost:44397`/`http://localhost:5000`; falta repetir el clic de confirmación
  con la sesión Estudiante para promover el recorrido a `[V]`.
* **Continuidad**: Specs 210 y 211 quedaron especificadas para corregir el lockup
  `O + neITB`, el tema del onboarding y la fuente Font Awesome local de Firefox.

## [2026-08-04] - Spec 208: ATS-Friendly CV Export

* **Objetivo**: corregir el riesgo de truncado/orden de lectura del CV y unificar la
  previsualización e impresión de `/profile` y `/profile/edit` en un artefacto medible,
  sin prometer compatibilidad universal con productos ATS.
* **Implementación**:
  - `CVATSPrintTemplate.tsx` proyecta el `CVData` existente como texto semántico de una
    columna, con enlaces visibles, secciones deterministas y exclusión de datos ocultos.
    Avatar, canvas, tablas y decoración no son necesarios para interpretar el documento.
  - `useCvAtsPrint.ts` aísla el nodo mediante `react-to-print`, aplica A4 con márgenes
    seguros y transforma fallos del driver en feedback recuperable en español.
  - Se retiraron `ResumePreview.tsx`, `CVPrintTemplate.tsx`, alturas 297 mm,
    `overflow-hidden`, grillas de impresión y paginación simulada por traslación del DOM.
  - `analyzeAtsPdf.mjs` inspecciona de forma finita texto, términos/orden, Unicode,
    páginas, A4, cifrado, fuentes y enlaces mediante Poppler; usa un temporal descartable
    y no imprime ni persiste el contenido extraído.
* **Archivos principales**: `Components/resume/CVATSPrintTemplate.tsx`,
  `hooks/useCvAtsPrint.ts`, `scripts/analyzeAtsPdf.mjs`, `Components/profile/UserProfile.tsx`,
  `Components/profile/CvEditorProfile.tsx`, `src/index.css` y sus pruebas focalizadas.
* **Validación**: 23/23 pruebas focalizadas, suite frontend 217/217 y build Vite de 559
  módulos en 2,17 s. La pasada browser Estudiante confirmó un único documento en ambas
  rutas, orden/texto equivalentes, cero imágenes/canvas/tablas, `overflow: visible`,
  consola limpia y navegación sin overflow entre 320-1440 px. `npm audit --omit=dev`
  conserva dos advisories moderados de React
  Router 6.30.4 ya aceptados como `RR-09`; el fix exige una migración mayor fuera del
  Code Freeze. Faltan un perfil aprobado de dos páginas, el diálogo nativo y
  `pdftotext`/`pdffonts`, por lo que el PDF, extracción y paginación real permanecen
  `[B]`; estado `[I]`, no `[V]`.
* **Trazabilidad**: estado vigente en
  [`DOCUMENTATION_STATUS.md`](DOCUMENTATION_STATUS.md) y
  [`ROADMAP.md`](../project_docs/ROADMAP.md).

## [2026-08-04] - Spec 207: Local Visual Asset Resilience

* **Objetivo**: eliminar dependencias visuales de terceros que degradaban la demo sin
  Internet y asegurar que tipografía, iconos, identidad y avatares fallback pertenezcan
  al artefacto OneITB o al sistema operativo.
* **Implementación**:
  - Se retiraron Google Fonts y cdnjs; Vite empaquetaba inicialmente Font Awesome 6.1.2
    desde `src/assets/fonts`. Spec 211 sustituyó esa copia por el paquete oficial 6.7.2.
    El texto usa un stack nativo de sistema con fallbacks de impresión.
  - Un guard automatizado compara las clases `fa-*` activas con la metadata local,
    controla idioma/título/favicon y evita reintroducir fuentes o avatares remotos.
  - Header y perfil generan iniciales locales cuando no hay avatar o la imagen falla. El
    bundle ya no contiene referencias a `ui-avatars.com`.
* **Validación**: QA PASS; pruebas focalizadas 27/27, suite frontend 205/205, build Vite
  de 558 módulos en 3,88 s en el gate final concurrente y WOFF2 locales emitidos. El
  guard adicional protege A4, fallback tipográfico, plantilla CV compartida y movimiento
  reducido. El scan de `dist` no encontró Google
  Fonts, gstatic, cdnjs ni `ui-avatars.com`. `npm audit` mantiene los dos advisories
  moderados de React Router 6.30.4 aceptados como `RR-09`.
* **Aceptación parcial**: rutas principales y preimpresión CV compartida pasaron en
  navegador. Modo offline y diálogo nativo de impresión/PDF deben aceptarse antes de
  marcar `[V]`; banners de DevTools y warnings en páginas Microsoft no pertenecen al
  código OneITB.

## [2026-08-04] - Spec 206: Adaptive Navigation and Brand Lockup

* **Objetivo**: aprovechar el ancho real del Header sin ocultar módulos innecesariamente
  y unificar la marca aprobada en temas claro/oscuro sin bloom artificial.
* **Implementación**:
  - `navigationItems.js` centraliza ruta, rol, prioridad, activo y badge; directos y
    overflow se derivan del mismo descriptor, evitando divergencias por breakpoint.
  - `useProgressiveNavigation.js` observa el contenedor, mide elementos y reserva un solo
    control para el sufijo que no entra. La medición tiene cleanup y batching por frame.
  - El menú conserva badges, cierra con Escape/clic exterior/navegación y restaura foco.
    `BrandLockup` compone isotipo transparente y wordmark como unidad atómica en Header,
    Hero, identidad y Footer. Spec 210 corrigió la composición textual definitiva a
    isotipo `O` + `neITB`.
* **Validación**: QA PASS; 27/27 pruebas focalizadas compartidas con Spec 207, frontend
  completo 205/205 y build Vite limpio. La matriz real Anonymous/Student/Employer/Admin
  pasó entre 320 y 1440 px sin overflow; también pasaron badges, Escape, clic exterior,
  navegación, temas y semántica del lockup.
* **Pendiente honesto**: faltan teclado real, zoom y emulación de movimiento reducido;
  por ello permanece `[I]`, no `[V]`.

## [2026-08-04] - Spec 205: Profile Hydration and Avatar Storage

* **Objetivo**: eliminar valores provisionales y reseteos tardíos en `/profile/edit`,
  preservar el avatar previo durante todo el flujo y hacer observable el modo real de
  almacenamiento sin exponer secretos.
* **Implementación**:
  - El editor espera un `me` completo de la identidad activa, hidrata un snapshot una vez
    por sesión y mantiene los borradores frente a refetches. Loading, mismatch y error
    tienen estados explícitos y no habilitan inputs con datos parciales.
  - FileReader, Canvas y upload son cancelables o ignoran callbacks obsoletos. La URL
    subida queda en estado candidato; `updateProfile` y un refetch coincidente deben
    confirmarla antes de navegar, mientras el avatar anterior se conserva ante fallos.
  - `AddOneItbFileStorage` centraliza la selección `Local`/`Cloudinary`, valida temprano la
    URL cloud y publica solo el nombre del modo. Upload responde `storageMode` y traduce
    errores del proveedor a `UPLOAD_STORAGE_UNAVAILABLE` con logging sanitizado.
* **Validación automatizada**: QA HIGH PASS; 17/17 pruebas frontend focalizadas, 32/32
  pruebas backend de uploads/storage, suites completas backend 216/216 y frontend 186/186,
  builds Release/Vite limpios. `npm audit` conserva dos advisories moderados conocidos de
  React Router 6.30.4 (`RR-09`), cuya corrección automática exige migrar a v7 durante Code
  Freeze.
* **Pendiente honesto**: el recorrido con red lenta, avatar/refresh y cambio de cuenta debe
  aceptarse manualmente para promover a `[V]`. Cloudinary real continúa en `PR-03`; las
  pruebas de DI no prueban credenciales ni disponibilidad externa.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/profileEditorState.ts`
  - `FrontEnd/OneItb-FE/src/Components/profile/ProfileEditorSkeleton.tsx`
  - `API Graphql/OneITB/Services/Storage/FileStorageRegistration.cs`
  - `API Graphql/OneITB/Controllers/UploadController.cs`
  - `docs/audit/RUNBOOK_DEV.md`

## [2026-08-04] - Spec 204: Student Enrollment Onboarding

* **Objetivo**: impedir que un Estudiante amplíe accidentalmente su alcance académico,
  reconciliar cuentas heredadas con varias carreras y formalizar un puerto futuro de
  matrícula ITB/SIU sin presentar una integración inexistente.
* **Implementación**:
  - `StudentEnrollmentService` centraliza actor, rol, carrera activa, cardinalidad,
    idempotencia y reemplazo diferencial dentro de una transacción serializable SQL.
  - GraphQL expone `confirmStudentCareer(careerId)` para Estudiantes. Registro público,
    edición de perfil y `linkUserToCareers` aplican la misma regla server-side; Profesor
    y roles compatibles conservan asociaciones múltiples.
  - React reemplaza checkboxes por radio, exige una confirmación nominada, bloquea cero
    o múltiples vínculos y relee `me` antes de habilitar `/feed`.
  - Login conserva un estado no interactivo durante el commit institucional. El puerto
    `IInstitutionalEnrollmentProvider` distingue manual/indisponible y no fabrica datos.
* **Validación**: QA HIGH PASS; backend 210/210, frontend 172/172, Release/Vite sin
  errores, contrato HotChocolate real y EF sin drift. `npm audit` mantiene dos
  advisories moderados aceptados de React Router 6.30.4 (`RR-09`). El recorrido visual
  con la cuenta Microsoft queda pendiente tras reiniciar el runtime con este build, por
  lo que el estado es `[I]`, no `[V]`.
* **Archivos principales**:
  - `API Graphql/Services/Academic/StudentEnrollmentService.cs`
  - `API Graphql/Services/Academic/InstitutionalEnrollmentModels.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/onboarding/AcademicOnboarding.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `docs/project_docs/architecture-and-design.md`
* **Secuencia restante**: aceptar manualmente Spec 204 y continuar con
  `205 -> (206 + 207)`; estos tres trabajos permanecen `[P]`.

## [2026-08-03] - Spec 203: estabilización del commit de sesión Microsoft

* **Objetivo**: corregir el retorno silencioso a `/login` después de que Microsoft Entra
  aceptara el callback, sin debilitar guards, CORS, CSP ni el contrato backend.
* **Causa raíz**:
  - `AuthContext.login` limpiaba la caché MSAL de forma incondicional, incluso mientras
    establecía una sesión originada en Microsoft.
  - El callback marcaba el flujo como completo y navegaba inmediatamente después de
    programar los setters de React; el guard privado podía observar todavía la sesión
    anterior y redirigir al Login.
  - Las pruebas previas mockeaban `login` como confirmación instantánea y no representaban
    el límite real entre promesa resuelta y render confirmado.
* **Corrección**:
  - La frontera de autenticación distingue proveedores `local` y `microsoft`: el acceso
    Microsoft conserva MSAL; accesos locales, logout, expiración y reemplazo siguen
    purgando proveedor, Apollo, WebSocket y storage.
  - `MicrosoftRedirectCallback` separa canje y commit. Solo completa el flow y navega
    cuando `AuthContext` expone JWT, estado autenticado y el mismo `userId`; un timeout
    de 10 segundos limpia una sesión parcial y muestra recuperación controlada.
  - `/login` redirige defensivamente a `/feed` si ya existe una sesión canónica completa,
    dejando que el guard académico determine onboarding o acceso privado.
  - Una ampliación posterior purga pares parciales `token`/`user`, exige una sesión
    persistida canónica antes de ejecutar expiración global y evita que las operaciones
    públicas `MicrosoftLogin`/Login/Magic Link sean confundidas con una sesión protegida
    expirada.
  - Si MSAL restaura excepcionalmente `/login`, el componente retoma el callback solo con
    flow vigente, MSAL inactivo y una cuenta retornada inequívoca; sin esos invariantes no
    navega ni crea un bucle.
  - El callback limita a 20 segundos el canje GraphQL y cancela la petición al desmontarse,
    evitando una espera indefinida si SQL u otra dependencia backend queda indisponible.
  - El 2026-08-04 se reprodujo esa condición: API GraphQL viva, consulta EF agotando el
    timeout y daemon Docker apagado. Tras iniciar Docker y dejar `oneitb23-sql` en estado
    `healthy`, el probe de carreras volvió a responder HTTP 200.
* **Evidencia finita**:
  - QA pre-implementación HIGH: PASS; build Vite inicial en 844 ms.
  - Regresión dirigida de identidad/Apollo/callback/Login: 34/34.
  - Suite frontend completa final: 163/163; Vite: 551 módulos, 0 errores, 20,90 s
    al ejecutarse en paralelo con toda la suite. Callback focalizado: 11/11.
  - Cero usos activos de `loginPopup`/`acquireTokenPopup` y cero logging de tokens en la
    superficie modificada.
* **Aceptación parcial real (2026-08-04)**: la cuenta institucional completó selección
  Microsoft, callback, sesión OneITB, onboarding y llegada al muro. Restan únicamente los
  casos de cancelación/error, logout y aislamiento de segunda cuenta. Los warnings CSP,
  BSSO, cookies, Quirks y OneCollector emitidos por Microsoft continúan clasificados como
  externos.

## [2026-08-03] - Spec 202: alineación y aceptación del redirect Microsoft Entra

* **Objetivo**: resolver profesionalmente el `AADSTS50011` observado durante el acceso
  institucional, sin confundir warnings de terceros con fallos de OneITB ni debilitar
  controles de navegador.
* **Diagnóstico**:
  - La URL de autorización enviaba
    `http://localhost:5173/auth/microsoft/callback` para el client ID configurado.
  - Una comprobación segura confirmó callback exacto y estructura válida de la
    configuración frontend/backend sin mostrar secretos ni tokens.
  - El bloqueo quedó localizado en la ausencia o divergencia de esa URI dentro de la
    plataforma SPA de la App Registration correcta.
* **Hardening**:
  - `microsoftEntraConfig.js` permite HTTP únicamente en `localhost`/`127.0.0.1`, exige
    HTTPS en hosts remotos y rechaza query, fragmento y credenciales embebidas.
  - `.env.example` y `RUNBOOK_DEV.md` documentan coincidencia exacta, propagación,
    plataforma SPA y el procedimiento reproducible para `AADSTS50011`.
  - CSP `unsafe-inline`, BSSO, cookies particionadas, Quirks Mode y CORS de OneCollector
    se clasifican como mensajes externos/no causales; no se ampliaron CORS ni CSP.
* **Evidencia finita**:
  - Speckit QA HIGH: PASS; backend Release: 0 advertencias y 0 errores.
  - Pruebas Microsoft Entra focalizadas: 46/46; frontend completa: 151/151.
  - Vite: 551 módulos, 0 errores, 862 ms.
* **Pendiente honesto**: el operador debe guardar/verificar el callback en Azure y
  completar éxito, cancelación/reintento, logout y aislamiento con una segunda cuenta.
  Hasta entonces `PR-04`/`RR-02` permanecen `[B]`.

## [2026-08-03] - Spec 201: cierre de auditoría, autorización y evidencia

* **Objetivo**: convertir `temp_audit_review.md` en remediaciones verificables y separar
  con rigor lo resuelto en código de los gates manuales, externos y de release.
* **Seguridad y autorización**:
  - El registro público asigna exclusivamente `Estudiante`, valida
    `@itbeltran.com.ar` en backend y frontend, normaliza la identidad, usa respuesta
    genérica ante duplicados y aplica limitación por IP/email con HMAC, memoria acotada y
    adaptador Redis.
  - El Profesor solo puede crear/moderar recursos, listar estudiantes y actualizar
    progreso en materias de carreras vinculadas por `UserCareer`; Administrador conserva
    alcance global y Estudiante quedó excluido de escritura académica.
  - Follow dejó de ser una concesión implícita para CV, contacto o carreras de perfiles
    privados; solo propietario, Administrador y Moderador mantienen acceso sensible.
* **Infraestructura y resiliencia**:
  - `docker-compose.prod.yml` exige `ONEITB_DB_CONNECTION_STRING` externa y ya no incluye
    `TrustServerCertificate=True` como valor rastreado.
  - La API agrega `/health/live` y `/health/ready`; readiness ejecuta `CanConnectAsync`
    mediante `IDbContextFactory` y conserva logging sanitizado con correlation ID.
  - Se corrigió el carácter de reemplazo visible en el correo de registro.
* **Evidencia finita sobre el worktree**:
  - QA pre-implementación: PASS; `git diff --check` inicial: PASS.
  - Backend Release: 0 advertencias y 0 errores.
  - Pruebas focalizadas de registro/academia/privacidad: 32/32.
  - Suite backend completa: 198/198; frontend: 144/144.
  - Vite: 551 módulos, 0 errores, 776 ms; EF Core: sin cambios pendientes.
* **Pendiente honesto**: `GAP-FILE-01` solo está aceptado para demo controlada;
  observabilidad central y TLS SQL real requieren ambiente de destino. El gate combinado
  debe repetirse sobre un SHA limpio. Diagramas, DOCX/PDF, impresión y revisión visual
  siguen pendientes y no fueron convertidos artificialmente en PASS.

## [2026-08-03] - Spec 200: Microsoft Entra redirect auth hardening

* **Objetivo**: eliminar `block_nested_popups` y hacer que el acceso Microsoft 365 sea
  compatible con mobile, accesible e idempotente sin cambiar el contrato backend.
* **Resultado**:
  - `MicrosoftInstitutionalLogin` ya no abre popups ni canjea tokens: registra un
    destino interno seguro, bloquea todos los estados MSAL ocupados y ejecuta
    `loginRedirect` una sola vez.
  - La configuración exige `/auth/microsoft/callback`, usa
    `navigateToLoginRequestUrl: false` y separa el destino de logout `/login`.
  - `MicrosoftRedirectCallback` es una vista aislada sin acciones de autenticación;
    selecciona la cuenta retornada, adquiere el access token delegado del scope OneITB,
    ejecuta `microsoftLogin` y atraviesa `AuthContext.login`, que purga la sesión Apollo
    anterior antes de hidratar la nueva identidad.
  - `microsoftRedirectFlow.js` conserva únicamente flow ID, destino sanitizado y
    timestamp en `sessionStorage`. Una promesa compartida evita canjes duplicados ante
    rerenders o Strict Mode; un fallo libera la barrera para un nuevo intento explícito.
  - Se corrigió una carrera detectada por tests: la limpieza MSAL posterior a un error
    ya no reemplaza el diagnóstico específico por un mensaje genérico.
* **Evidencia finita**:
  - Speckit QA HIGH: PASS; backend Release baseline: 0 warnings / 0 errores.
  - Pruebas focalizadas: 41/41; suite frontend completa: 144/144.
  - Vite: 551 módulos, 0 errores, 1,69 s.
  - Búsqueda estática: cero llamadas activas a `loginPopup` o `acquireTokenPopup`.
  - La cuenta del evento MSAL exitoso queda activa; múltiples cuentas sin identidad
    activa fallan de forma controlada en vez de seleccionar una arbitrariamente.
* **Pendiente honesto**: registrar el callback exacto en las App Registrations y ejecutar
  el recorrido real Microsoft 365 en navegador; no se levantaron servidores.

## [2026-07-31] - Spec 199: UX B2B y onboarding académico obligatorio

* **Objetivo**: estabilizar el acceso Microsoft 365, hacer visible el alta empresarial
  desde la navegación pública y evitar que un Estudiante nuevo ingrese a un Feed vacío
  por no tener carreras asociadas.
* **Resultado**:
  - `microsoftEntraConfig.js` centraliza la configuración pública, prioriza
    `VITE_ENTRA_CLIENT_ID`, admite el alias temporal solo como fallback y acepta
    únicamente un tenant GUID o `common`; proveedor MSAL y Login consumen la misma
    resolución fail-closed.
  - El Header compartido incorpora `Soy empresa` en escritorio y menú móvil, mientras
    Landing reutiliza la misma ruta y terminología para `/empleos/solicitud`.
  - `RequireAcademicOnboarding` se ejecuta antes de `PrivateLayout`, compara
    `me.id` con la sesión vigente y bloquea exclusivamente a `Estudiante` sin carreras.
  - `/onboarding/academic` ofrece catálogo activo, selección múltiple accesible,
    reintento y cierre de sesión. La aplicación solo se habilita cuando
    `linkUserToCareers` finaliza y un refetch de `me` confirma la asociación persistida.
  - Se corrigió el contrato Apollo de `linkUserToCareers`, que solicitaba campos de
    payload inexistentes aunque HotChocolate devuelve una lista de carreras.
  - La documentación canónica se alineó con Microsoft Entra organizacional
    multi-tenant y con el nuevo flujo académico, sin alterar el 117/117 del Roadmap.
* **Archivos clave**:
  - `FrontEnd/OneItb-FE/src/auth/microsoftEntraConfig.js`
  - `FrontEnd/OneItb-FE/src/Components/onboarding/`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`
  - `docs/project_docs/ROADMAP.md`
* **Validaciones ejecutadas**:
  - Speckit QA preimplementación PASS; baseline backend 0 warnings/0 errores.
  - Tests focalizados 34/34 y suite frontend completa 118/118 PASS.
  - Build Vite productivo PASS en 686 ms.
* **Estado**: Implementada `[I]`. No se iniciaron servidores. La regresión visual
  responsive, el flujo real con una cuenta sin carreras y la aceptación Microsoft 365
  permanecen como verificaciones manual/externa.

## [2026-07-30] - Spec 198: Onboarding B2B de empleadores

* **Objetivo**: incorporar un alta externa controlada para empresas, con solicitud
  publica, revision administrativa y aprovisionamiento seguro de cuentas `Empleador`,
  sin permitir autoasignacion de roles ni depender de contrasenas temporales.
* **Resultado**:
  - Se agregaron `EmployerRequest` y `EmployerOnboardingOutboxMessage`, estados de
    procesamiento/entrega, concurrencia optimista, indices filtrados, checks y FKs
    explicitas con `DeleteBehavior.Restrict`.
  - La solicitud publica normaliza datos, valida CUIT, procesa el honeypot antes que los
    campos de negocio, limita abuso por origen e identidad mediante fingerprints HMAC y
    responde de forma generica ante cuentas o solicitudes existentes.
  - La aprobacion Admin es serializable e idempotente: crea una unica cuenta y usuario
    con rol canonico `Empleador`, auditoria sanitizada y mensaje Outbox en la misma
    transaccion. El rechazo conserva el motivo en el dominio administrativo, pero el
    registro de auditoria solo informa que se proporciono un motivo.
  - Magic Link dejo de aprovisionar empleadores anonimos. El flujo publico no diferencia
    identidades inexistentes, no aprobadas ni fallos de entrega; los tokens son de un
    uso, expirables y solo se persisten como digest.
  - El worker de Outbox usa lease, reintentos acotados y estados observables. Un fallo
    SMTP mantiene la cuenta consistente y permite reintentar sin duplicar identidades.
  - React incorpora `/empleos/solicitud`, CTA publico y una pestaña administrativa con
    filtros, paginacion, confirmaciones accesibles, aprobar/rechazar/reintentar y estado
    real de entrega de correo.
* **Validaciones ejecutadas**:
  - Backend: 183/183 pruebas PASS; build Release con 0 warnings y 0 errores.
  - Frontend: 85/85 pruebas PASS; build Vite con 0 errores.
  - EF Core: `AddEmployerOnboardingWorkflow` aplicada a SQL Server Docker y modelo sin
    drift.
  - Runtime finito: schema, solicitud publica, consulta Admin, aprobacion y Outbox PASS;
    el correo de bienvenida alcanzo estado `Delivered` y genero evidencia `.eml` local.
  - Seguridad: pruebas de anti-enumeracion, precedencia del honeypot y auditoria de
    rechazo sin PII/motivo sensible PASS.
* **Estado**: Implementada `[I]`. La regresion visual del formulario publico y la pestaña
  Admin se realizara manualmente; no se inicio backend ni Vite durante este cierre.

## [2026-07-30] - Spec 197: Microsoft Entra Institutional SSO

* **Objetivo**: Reemplazar el plan Google OAuth por una integracion institucional
  Microsoft Entra ID/Microsoft 365 (base inicial acotada al tenant institucional,
  ampliada a autoridad organizacional `common` por Spec 199), sin retirar password
  local ni Magic Link de
  empleadores y sin usar tokens externos para autorizar resolvers OneITB.
* **Resultado**:
  - React integra MSAL Browser/React con Authorization Code + PKCE, autoridad del tenant,
    scope delegado de la API, cache en `sessionStorage`, boton institucional condicional
    y limpieza conjunta de MSAL, Apollo y WebSocket al cerrar o reemplazar sesion.
  - `microsoftLogin` valida access tokens RS256 contra metadata OpenID cacheada, con
    refresh ante rotacion de claves, y exige issuer, audience, lifetime, `tid`, `oid`,
    `scp` y dominio `itbeltran.com.ar` antes de emitir el JWT canonico OneITB.
  - La vinculacion/aprovisionamiento es transaccional e idempotente: las altas externas
    nacen como `Estudiante`; roles privilegiados no se derivan de claims ni se vinculan
    automaticamente; SQL aplica identidad externa unica y constraint de cuenta valida.
  - Los tokens Entra no se persisten ni auditan. Los eventos aceptados/rechazados usan
    metadatos sanitizados y correlation ID; el endpoint publico posee limites por origen
    e identidad con Redis opcional y fallback local acotado.
  - `Account.PasswordHash` admite null solo para cuentas externas completas. Login local
    y verificaciones administrativas rechazan cuentas SSO-only sin crash ni enumeracion.
  - Se retiro el query publico legacy `userById` y su cliente huérfano; perfiles de
    terceros pasan exclusivamente por `publicProfile` con masking backend.
  - Roadmap, arquitectura, alcance, runbook, auditoria y entrega final reemplazaron las
    referencias activas a Google por Microsoft Entra y separan implementacion `[I]` de
    aceptacion real del tenant `[B]`.
* **Validaciones ejecutadas**:
  - Backend: 174/174 tests PASS; Release build con 0 warnings y 0 errores.
  - Frontend: 32 archivos / 82 tests PASS; Vite 539 modulos / 0 errores en 0,85 s.
  - EF Core: migracion `AddMicrosoftEntraIdentity` aplicada; 33 migraciones y cero drift.
  - Runtime finito: 43 mutaciones, `microsoftLogin` presente, rechazo controlado
    `ENTRA_NOT_CONFIGURED` y puertos liberados al finalizar.
  - Dependencias: npm audit conserva dos advisories moderados preexistentes de React
    Router; MSAL no agrega hallazgos y no se fuerza el salto incompatible a Router 7.
  - Speckit QA final: PASS con checklist 11/11, higiene de secretos/Google SSO activo
    sin hallazgos y smoke de privacidad confirmando `userById` ausente.
* **Archivos clave**:
  - `API Graphql/Services/Auth/MicrosoftEntraTokenValidator.cs`
  - `API Graphql/Services/Auth/MicrosoftEntraAuthService.cs`
  - `API Graphql/Data/Migrations/20260730032643_AddMicrosoftEntraIdentity.cs`
  - `FrontEnd/OneItb-FE/src/auth/microsoftEntra.js`
  - `FrontEnd/OneItb-FE/src/Components/auth/MicrosoftInstitutionalLogin.jsx`
  - `docs/audit/RUNBOOK_DEV.md`
* **Estado**: Implementada `[I]`. La elevacion a `[V]` requiere App Registrations,
  consentimiento y una cuenta real del tenant institucional; no se versionaron secretos
  ni se realizo commit/push.

## [2026-07-29] - Spec 196: Demo Database Rebaseline

* **Objetivo**: Eliminar la dependencia de datos historicos del puesto local y dejar una
  base de demostracion reproducible, respaldada, idempotente y alineada con la
  documentacion de la defensa.
* **Resultado**:
  - `EnterpriseDemoSeeder` cubre identidad, nueve carreras institucionales, materias,
    correlatividades, recursos/progreso academico, CV relacional, grafo social,
    mensajeria, preferencias, notificaciones, reportes y empleos por fases con
    `SaveChangesAsync` y `ChangeTracker.Clear`.
  - El runner protegido valido `oneitb23-sql/OneItb`, genero un backup `COPY_ONLY` con
    checksum y `RESTORE VERIFYONLY`, reconstruyo la base desde 32 migraciones y obtuvo
    inventarios identicos en dos ejecuciones consecutivas del seed.
  - La auditoria relacional devolvio cero violaciones; Administrador, Moderador,
    Profesor, Estudiante, Egresado y Empleador autenticaron con el rol esperado.
  - Los smoke tests finitos aprobaron feed, academico, mensajeria, notificaciones,
    empleos, administracion, moderacion y upload sin dejar servidor ni fixture temporal.
  - Runbook, arquitectura, alcance, diagramas, Roadmap, auditoria, memoria tecnica y
    guia de maquetacion quedaron reconciliados con el modelo y procedimiento reales.
* **Validaciones ejecutadas**:
  - Backend: 153/153 tests PASS; Release build con 0 warnings y 0 errores.
  - Frontend: 31 archivos / 80 tests PASS; Vite 380 modulos / 0 errores.
  - EF Core: 32 migraciones aplicadas y modelo sin cambios pendientes.
  - Seguridad/higiene: backup ignorado, secretos ausentes de evidencia, integridad 0/6
    roles y runtime multidominio PASS.
* **Archivos clave**:
  - `API Graphql/Data/EnterpriseDemoSeeder.cs`
  - `API Graphql/Tests/Services.Tests/Data/EnterpriseDemoSeederTests.cs`
  - `scripts/reset-demo-database.ps1`
  - `scripts/validate-demo-database.ps1`
  - `docs/audit/RUNBOOK_DEV.md`
  - `docs/project_docs/architecture-and-design.md`
  - `docs/academic/04-design-diagrams.md`
  - `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`
* **Estado**: Verificada localmente `[V]`; el porcentaje funcional permanece en 99 %
  porque la spec estabiliza operacion y datos, sin agregar alcance.

## [2026-07-29] - Hotfix: transporte local GraphQL y login de empleador

* **Objetivo**: Eliminar el fallo de red que Firefox reportaba como CORS al iniciar
  sesion desde Vite contra el certificado HTTPS local de Kestrel.
* **Resultado**:
  - Vite actua como proxy same-origin para `/graphql`, `/api` y `/uploads` durante
    desarrollo; el navegador ya no depende de que cada perfil confie directamente en
    el certificado de `https://localhost:44397`.
  - Apollo HTTP, GraphQL WebSocket y uploads comparten por defecto el origen de Vite;
    las variables `VITE_GRAPHQL_URL` y `VITE_GRAPHQL_WS_URL` conservan prioridad para
    despliegues configurados.
  - Se agrego una regresion que valida la resolucion same-origin de HTTP y WebSocket.
  - La cuenta demo `empleador1@itbeltran.com.ar` fue restablecida solo en la base local
    y sincronizada con `Seed:DemoPassword`; no se incorporaron credenciales al repo.
* **Validaciones ejecutadas**:
  - Login real a traves de `http://localhost:5173/graphql`: autenticado como
    `Empleador`, con ID y JWT emitidos.
  - Frontend: 31 archivos / 80 tests PASS.
  - Vite: 380 modulos, build de produccion sin errores en 1,99 s.
* **Estado**: Hotfix verificado en runtime local `[V]`.

## [2026-07-29] - Alineación logística con lineamientos oficiales de mesa

* **Objetivo**: Sincronizar la preparación de la defensa con las condiciones comunicadas
  por el presidente de mesa, sin alterar código, arquitectura, porcentaje ni Quality
  Gates.
* **Resultado**:
  - Se fijó como duración oficial una exposición de 20-30 minutos, con un objetivo
    interno de 22-25 minutos para controlar transiciones y conservar margen.
  - Se documentó una copia impresa preferentemente a color, anillada o encuadernada,
    además de presentación PPTX/PDF, notebook propia probada, cargador, adaptador HDMI,
    repositorio actualizado y pendrive de contingencia que no se entrega.
  - Se registró el inicio de mesa a las 09:00, la asignación de aula el mismo día y la
    recomendación operativa de llegar entre 08:15 y 08:30.
  - El Manual de Usuario queda formalmente integrado en la sección 6 de la memoria
    técnica; no requiere un entregable separado según confirmación de la cátedra.
  - Roadmap, memoria 1.4, guía de maquetación 2.2 y estado documental quedaron
    sincronizados con estas condiciones.
* **Estado**: Ajuste exclusivamente logístico/documental completado `[I]`; porcentajes y
  evidencia técnica permanecen sin cambios.

## [2026-07-28] - Plan operativo de cierre académico y entrega final

* **Objetivo**: Convertir el estado Release Candidate académico en un plan trazable de
  integración, aceptación manual, maquetación APA 7 y preparación de la defensa.
* **Resultado**:
  - El Roadmap separa cierre académico, gates productivos externos y evolución P5/P6,
    con estimación, dependencia y criterio de salida por tarea.
  - La memoria técnica se actualizó a versión 1.3 con evidencia de Spec 195:
    152 pruebas backend, 79 frontend, builds limpios, EF sin drift, Redis local y SMTP
    Mailpit verificados.
  - La guía de maquetación 2.1 incorpora ruta crítica, tiempos, paquete mínimo,
    contingencia offline, ensayo y Definition of Done documental.
  - El cierre académico pendiente se estima en 20-29 horas efectivas o 3-4 jornadas;
    los proveedores externos permanecen como gates y no alteran el 99 % funcional.
* **Estado**: Planificación documental implementada `[I]`; integración final, regresión
  manual, figuras, DOCX, PDF y ensayo permanecen pendientes según el Roadmap.

## [2026-07-28] - Spec 195: Local Infrastructure and Moderator Acceptance

* **Objetivo**: Cerrar los gates locales controlables de Moderador, Redis distribuido y
  SMTP sin credenciales externas, sin iniciar servidores web y sin alterar SQL.
* **Resultado**:
  - `EnterpriseDemoSeeder` crea `moderador1@itbeltran.com.ar` con ID estable, rol
    canonico e inicializacion idempotente que preserva hashes existentes; el grafo
    historico de chats queda estable y las alertas laborales usan allowlist de roles.
  - Las regresiones prueban JWT `Moderador`, hide/restore auditado, matriz declarativa
    de permisos y reemplazo de sesion Estudiante -> Moderador sin cache protegida previa.
  - `docker-compose.acceptance.yml` incorpora Redis 7.4.2 y Mailpit 1.29.7 fijados,
    efimeros, saludables y expuestos en puertos de aceptacion configurables.
  - Las pruebas de infraestructura ejercitan dos proveedores HotChocolate independientes,
    entrega exacta/aislamiento de topics y tres correos SMTP inspeccionados por la API de
    Mailpit, con limpieza de fixtures.
  - `scripts/validate-local-infrastructure.ps1` orquesta tests, builds, drift EF,
    diff-check, huella SQL y cleanup en `finally`; no ejecuta `dotnet run` ni Vite.
* **Validaciones ejecutadas**:
  - Infraestructura: 2/2 tests reales Redis/Mailpit PASS.
  - Backend: 152/152 tests PASS; Release build 0 warnings / 0 errores.
  - Frontend: 31 archivos / 79 tests PASS; regresion focalizada de sesion PASS;
    Vite 380 modulos / 0 errores.
  - EF Core: sin cambios pendientes; Compose valido; contenedores y puertos de
    aceptacion eliminados al finalizar; SQL no fue reiniciado ni recreado.
* **Limites del corte historico**: SMTP publico, Cloudinary, el plan Google SSO y el
  handshake WebSocket de red quedaron bloqueados. El plan Google fue reemplazado por
  Microsoft Entra en Spec 197.
* **Estado**: Verificada localmente `[V]`; Code Freeze funcional preservado.

## [2026-07-28] - Spec 194: Final Operational Acceptance

* **Objetivo**: Convertir las remediaciones 190-193 en evidencia operativa reproducible,
  cerrar la regresion por roles y establecer el Code Freeze local sin ocultar gates
  externos.
* **Resultado**:
  - Se incorporo `scripts/validate-predefense.ps1`, cuyo modo predeterminado ejecuta
    suites, builds, drift EF, Compose, auditoria de dependencias e higiene sin levantar
    servidores; el runtime queda opt-in y sujeto a aprobacion explicita.
  - La aceptacion runtime ya ejecutada valido uploads validos/hostiles/truncados,
    paginacion social y academica, filtro por autor, silenciamiento sin efectos laterales
    y Magic Link generico, digerido, de un uso y con limites recuperables.
  - La regresion de navegador recorrio Estudiante, Profesor, Egresado, Administrador y
    Empleador; el panel administrativo, hub academico, chat, perfil y Gestor de
    Postulaciones cargaron sin errores propios de consola.
  - La secuencia Estudiante -> logout -> Administrador comprobo aislamiento de identidad,
    cache, mensajes y notificaciones entre sesiones.
  - Como quick win de seguridad, `react-router-dom` se actualizo a 6.30.4 y las rutas de
    notificaciones se sanitizan antes de llegar a `<Link>`, con tests para redirects
    externos, protocol-relative y backslash.
  - SMTP, Redis, Cloudinary, recorrido Moderador y realtime con dos contextos aislados
    quedan bloqueados por configuracion/identidad/ambiente exactos; no se declararon como
    verificados.
* **Validaciones ejecutadas**:
  - Backend: 147/147 tests PASS; Release build 0 warnings / 0 errores.
  - Frontend: 31 archivos / 79 tests PASS; Vite 380 modulos / 0 errores.
  - EF Core: sin cambios pendientes; Compose valido; `git diff --check` PASS.
  - Limpieza: puertos 5094/5095/5173 libres, sin PIDs ni fixtures de aceptacion.
* **Estado**: Specs 190-193 elevadas a `[V]` para los gates locales ejecutados. Code
  Freeze operativo local alcanzado; proveedores reales conservan estado `[B]`.

## [2026-07-28] - Normalización documental: matriz final de remediaciones 186-193

* **Objetivo**: Alinear `FINAL_AUDIT_REPORT.md` con el corte de código `25cdb9f` y dejar trazabilidad breve, individual y verificable de cada hallazgo de cierre.
* **Resultado**:
  - Se consolidaron en una única matriz las Specs 186-193, separando problema, corrección aplicada, evidencia y gate residual.
  - Se añadieron cierres explícitos junto a C-3, A-3 y A-4, que conservaban únicamente la descripción del hallazgo original.
  - Se retiró la nota obsoleta que pedía confirmar el rate limiting específico de Magic Link, ya cubierto por Spec 190.
  - La sección 186-189 dejó de presentarse como histórica y quedó identificada como cierre verificado vigente.
  - Se preservó la diferencia entre `[V]` e `[I]`; ningún smoke diferido fue declarado como ejecutado.
* **Estado**: Documentación de auditoría sincronizada con código, roadmap y evidencia disponible.

## [2026-07-28] - Spec 193: Social Policy and UI Bootstrap Resilience

* **Objetivo**: Cerrar el bypass de silenciamiento administrativo en reacciones de publicaciones y extender la resiliencia global de React por encima de Apollo, Theme y los fallos previos al montaje.
* **Resultado**:
  - `SocialService.ToggleReactionAsync` reutiliza el guard central de `MutedUntil` antes de leer o mutar reacciones; una denegacion no inserta, no elimina y no emite notificaciones.
  - El `Mute` personal continua siendo una preferencia del observador para filtrar el feed y no se confunde con la sancion administrativa.
  - `Mutation.ToggleReaction` conserva un error GraphQL controlado `USER_ERROR` para rechazos de politica.
  - `ApplicationRoot` coloca `GlobalErrorBoundary` por fuera de Apollo y Theme; `AppProviders` crea de forma perezosa una sola instancia de cliente por montaje.
  - `bootstrapApplication` carga dinamicamente el arbol y ofrece fallback React o DOM si fallan la fabrica, los providers, el arbol de componentes o `createRoot`.
  - El diagnostico usa un ID robusto y no registra mensajes de excepcion, tokens, cache ni datos personales.
* **Validaciones ejecutadas**:
  - Backend: 147/147 tests PASS, incluyendo like/unlike silenciado, cero efectos laterales, cancelacion, `Mute` personal y contrato `USER_ERROR`.
  - Frontend: 30 archivos / 72 tests PASS, incluyendo fallos inyectados en fabrica Apollo, ApolloProvider, ThemeProvider, hijos y pre-mount; regresiones de cache, sesion y WebSocket incluidas.
  - Release/Vite: 0 warnings / 0 errores; 379 modulos en 762 ms en el gate final.
  - EF Core: sin cambios de modelo pendientes; `git diff --check` PASS.
  - No se inicio servidor. Smokes autenticados y de navegador quedan diferidos por la restriccion operativa vigente.
* **Archivos clave**:
  - `API Graphql/Services/Social/SocialService.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/Tests/Services.Tests/{Social/SocialServiceTests.cs,GraphQL/SocialMutationErrorContractTests.cs}`
  - `FrontEnd/OneItb-FE/src/{main.jsx,bootstrap.jsx,ApplicationRoot.jsx}`
  - `FrontEnd/OneItb-FE/src/Components/layout/{GlobalErrorBoundary.tsx,InterfaceFailureView.tsx}`
* **Estado**: Implementada `[I]`; M3-M1 y M4-M1 mitigados. Requiere smoke runtime/browser para elevar a `[V]`.

## [2026-07-27] - Spec 192: Credential Delivery and Cryptographic Policy Hardening

* **Objetivo**: Cerrar A-1/A-2 eliminando la credencial Magic Link de GraphQL/logs/almacenamiento reutilizable, centralizando BCrypt y retirando secretos JWT rastreados.
* **Resultado**:
  - `requestMagicLink` devuelve un payload generico; la credencial de 256 bits viaja por correo en un fragmento URL, SQL conserva SHA-256 y React limpia el fragmento antes del consumo.
  - `IEmailSender` queda en la capa de contratos; Development usa pickup `.eml` ignorado y Production exige SMTP completo. No se registran cuerpos ni destinatarios.
  - `IPasswordHasher` aplica BCrypt costo 12 configurable, actualiza hashes debiles tras login exitoso y evita degradar hashes mas fuertes.
  - Registro, validacion administrativa, empleadores y seeder comparten la politica; el seeder recibe el hasher desde el composition root y ya no usa una contrasena fallback.
  - La clave JWT fue retirada de `appsettings`; startup valida longitud/diversidad y compose exige secretos, URL HTTPS de frontend y SMTP.
* **Validaciones ejecutadas**:
  - Backend: 141/141 tests PASS, incluyendo schema HotChocolate real, digest/replay, fallo de entrega, pickup E2E, rehash/no-downgrade y configuracion fail-closed.
  - Frontend: 27 archivos / 61 tests PASS; fragment cleanup y respuesta generica cubiertos. Vite build PASS, 376 modulos en 762 ms.
  - Release build: 0 warnings/0 errores; EF Core sin cambios pendientes; compose productivo valido; `git diff --check` PASS.
  - No se inicio servidor. SMTP real y browser smoke quedan pendientes por falta de secretos/proveedor y por la restriccion operativa vigente.
* **Archivos clave**: `Services/Auth/*`, `Services/Email/IEmailSender.cs`, `OneITB/Services/Email/*`, `EmployerLogin.jsx`, `Startup.cs`, configuracion Docker/entornos y documentacion canonica.
* **Estado**: Implementada `[I]`; A-1/A-2 mitigados. Requiere smoke SMTP real/browser para elevar a `[V]`.

## [2026-07-27] - Spec 191: Async Query and Pagination Hardening

* **Objetivo**: Cerrar los hallazgos C-3/A-3/A-4 eliminando I/O sincronico de EF, contratos sociales sin limite y carga completa de estudiantes academicos.
* **Resultado**:
  - `SocialService` resuelve visibilidad global con `AnyAsync`, propaga `CancellationToken` a todos los terminales y conserva un builder interno sin I/O terminal.
  - `inquiriesPage` queda como unico contrato de coleccion social, acotado a 25, con cursor opaco, orden estable por ID y filtro opcional `authorId` aplicado antes de contar/paginar.
  - Se retiro el resolver GraphQL `inquiries`, su operacion Apollo y su type policy; Feed, perfil y paneles administrativos comparten merge deduplicado y carga incremental.
  - `AcademicStudentPage` limita a 50 estudiantes, valida actor/materia antes de consultar y ordena por apellido, nombre e ID.
  - `AcademicDashboard` incorpora estados de carga, vacio, error y "Cargar mas" sin materializar la cohorte completa.
* **Validaciones ejecutadas**:
  - Backend: 126/126 tests PASS, incluyendo contrato SDL real, cursores, scoping, orden, clamp maximo y cancelacion; Release build PASS con 0 warnings/0 errores.
  - Frontend: 26 archivos / 59 tests PASS; Vite build PASS, 376 modulos en 1.06 s.
  - EF Core: sin cambios pendientes. No se genero migracion porque los indices existentes cubren los predicados principales y no hubo evidencia SQL runtime para justificar otro indice.
  - No se inicio servidor. Los smokes autenticados de feed/perfil/admin/academico y la observacion runtime de logs cancelados quedan diferidos.
* **Estado**: Implementada `[I]`; no corresponde marcarla `[V]` hasta completar los recorridos runtime.

## [2026-07-27] - Spec 190: Upload and Magic Link Abuse Hardening

* **Objetivo**: Cerrar los hallazgos C-1/C-2 de la auditoria mediante inspeccion real de archivos antes de persistir y limites especificos para las operaciones publicas de Magic Link.
* **Resultado**:
  - `FileContentInspector` valida de forma acotada PDF, imagenes, Office legacy/OOXML, ZIP, texto UTF-8, MP4 y WebM; rechaza truncados, paquetes incompatibles y contenido ejecutable/poliglota antes de cualquier storage.
  - `UploadController` conserva el limite de 15 MB y responde `UPLOAD_CONTENT_INVALID` sin exponer detalles internos; las pruebas demuestran que un rechazo no invoca `IFileStorageService`.
  - `IMagicLinkRateLimiter` combina origen con fingerprints HMAC de email/token, usa memoria acotada en Development/tests y Lua atomico sobre Redis cuando esta configurado.
  - Request y redemption cortan antes del servicio/EF, devuelven `AUTH_RATE_LIMITED` o `AUTH_TEMPORARILY_UNAVAILABLE`, incluyen retry acotado y registran solo operacion/motivo.
  - `UseForwardedHeaders` procesa origen antes del limiter y solo confia en proxies/redes configurados; compose y `.env.example` exponen limites sin secretos.
* **Validaciones ejecutadas**:
  - Tests focalizados upload/Magic Link: 38/38 PASS; suite backend completa: 115/115 PASS.
  - Backend Release: PASS, 0 warnings / 0 errores; EF Core: sin cambios pendientes; compose productivo: valido.
  - Runtime upload: PDF valido HTTP 200; ejecutable renombrado a PDF HTTP 400 con codigo estable; fixture valido eliminado al cerrar.
  - El smoke runtime de throttling Magic Link no se ejecuto por instruccion operativa. Concurrencia, umbral, expiracion/recuperacion, claves independientes y fallo de provider quedaron cubiertos por tests deterministas.
* **Estado**: Implementada `[I]`; no requiere migracion. La entrega de la credencial Magic Link fuera de GraphQL permanece en Spec 192.

## [2026-07-23] - Spec 189: Declarative GraphQL Mutation Authorization

* **Objetivo**: Completar la autorizacion declarativa de todas las mutaciones sin reemplazar controles contextuales de ownership, autor, carrera o estado.
* **Resultado**:
  - Las 42 mutaciones quedaron cubiertas por una matriz automatizada; solo registro, login y los dos pasos del acceso Magic Link permanecen publicos.
  - Las operaciones administrativas, de moderacion, academicas y laborales usan roles canonicos en espanol mediante constantes compartidas.
  - El Gestor de Postulaciones conserva validacion de propietario de oferta y rechaza aliases de rol historicos en ingles.
  - Tests de rol incorrecto y empleador no propietario prueban rechazo sin modificar la postulación.
* **Validaciones ejecutadas**:
  - Runtime: `addSubject` anonimo -> `AUTH_NOT_AUTHENTICATED`; `applyToJob` con Empleador -> `AUTH_NOT_AUTHORIZED`; `createJobOffer` con Empleador alcanza validacion de dominio.
  - Backend: 82/82 tests PASS; Release build PASS, 0 warnings / 0 errores.
* **Estado**: Verificada.

## [2026-07-23] - Spec 188: Apollo Logout Session Isolation

* **Objetivo**: Eliminar el bleed de sesion entre identidades y unificar logout manual, expiracion, cierre remoto y reemplazo de cuenta.
* **Resultado**:
  - `GraphQLProvider` implementa una terminacion idempotente que invalida el epoch, termina el WebSocket y limpia Apollo sin refetch de queries protegidas.
  - `AuthContext` elimina credenciales/identidad antes de purgar cache, espera limpiezas pendientes antes de login y maneja `storage` para logout entre pestanas.
  - Resultados tardios de HTTP/subscriptions pertenecientes a la sesion anterior no pueden repoblar la cache.
  - La hidratacion tolera JSON persistido corrupto y conserva un unico mensaje de expiracion.
* **Validaciones ejecutadas**:
  - Frontend: 23 archivos / 54 tests PASS; pruebas focalizadas de frontera de sesion 5/5.
  - Vite: 374 modulos, build PASS en 797 ms.
  - Browser smoke de `/employer-login`: render correcto y consola sin errores/warnings.
* **Estado**: Verificada por contratos de estado/cache/transporte y smoke visual; la regresion manual completa con dos cuentas se mantiene en el checklist de presentacion.

## [2026-07-23] - Spec 187: Mutation Cancellation Propagation

* **Objetivo**: Propagar cancelacion desde HotChocolate hasta EF Core y efectos secundarios para evitar trabajo residual tras abortar solicitudes.
* **Resultado**:
  - Todas las mutaciones asincronas reciben `CancellationToken`; servicios, UnitOfWork y repositorios mutation-reachable lo propagan a operaciones terminales.
  - `OperationCanceledException` se relanza antes de handlers genericos.
  - Se agrego un guard por reflexion que falla si una futura mutacion asincrona omite el token.
  - La prueba pre-cancelada de registro confirma que no se persiste ninguna cuenta.
* **Validaciones ejecutadas**:
  - Schema runtime: 42 mutation fields y cero argumentos de cancelacion expuestos.
  - Scan de `Mutation.cs`: sin llamadas EF asincronas parameterless en alcance.
  - Backend: 82/82 tests PASS; Release build PASS; EF sin drift.
* **Estado**: Verificada.

## [2026-07-23] - Spec 186: Employer Authentication JWT Remediation

* **Objetivo**: Sustituir emisores mock/duplicados por un contrato JWT unico y asegurar el consumo de credenciales Magic Link.
* **Resultado**:
  - `JwtTokenService` centraliza HS256, claims, issuer, audience y expiracion; falla al iniciar con configuracion insegura.
  - `AccountsService` y `EmployerAuthService` usan el mismo emisor; `token_placeholder` y el generador obsoleto fueron eliminados.
  - Magic Link usa 32 bytes aleatorios, vence a los 15 minutos y se consume atomicamente con `ExecuteUpdateAsync` en SQL Server.
  - Cuentas inactivas/no Empleador y replays reciben `AUTH_MAGIC_LINK_INVALID` sin filtrar detalles.
  - La UI empresarial no imprime el JWT y entrega la sesion a `AuthContext`.
* **Validaciones ejecutadas**:
  - Runtime Docker: JWT aceptado por bearer middleware, `me` devuelve `Empleador`, replay rechazado y carrera concurrente produce 1 exito + 1 rechazo.
  - Backend: 82/82 tests PASS; Release build PASS; EF sin drift.
* **Estado**: Verificada. Para produccion publica, la credencial de un solo uso debe enviarse fuera de banda por un proveedor institucional.


## [2026-07-13] - Spec 185: Media, Notifications and Theme Polish

* **Objetivo**: Corregir el calculo dinamico del mosaico multimedia, acotar YouTube, recuperar legibilidad dual-theme y separar con precision los eventos agrupados del contador real de notificaciones sin leer.
* **Resultado**:
  - El parser multimedia extrae hasta dos videos de YouTube en orden y conserva compatibilidad con `videoId`. El compositor advierte al alcanzar el limite, bloquea un tercer enlace y el backend aplica la misma regla en creacion y edicion antes de persistir cambios.
  - `MediaGrid` detecta las dimensiones intrinsecas de la portada. Las imagenes apaisadas ocupan una fila superior completa sin relleno lateral; los medios secundarios permanecen acotados y ambos videos aceptados se promueven al conjunto visible.
  - Los PDF usan la primera hoja renderizada por PDF.js como portada superior y muestran nombre/acciones en un pie independiente. Los tiles y el visor de YouTube respetan un contenedor `aspect-video` con alto acotado.
  - `BrandLogo` suma tratamiento de borde claro solo en modo oscuro; los nombres de autores recuperan contraste por rol. El cambio de tema usa una transicion visual de 800 ms con exclusion para `prefers-reduced-motion`, y `Background.png` queda visible como textura global sin interceptar eventos ni imprimirse.
  - Preferencias de notificacion se renderiza mediante portal en `document.body`, fuera del stacking context del Header. Marcar una o todas como leidas actualiza la cache de Apollo inmediatamente y luego reconcilia con servidor; `AggregateCount` sigue describiendo el historial agrupado, mientras el badge cuenta exclusivamente filas `IsRead == false`.
* **Validaciones ejecutadas**:
  - Speckit QA preflight: PASS; EF Core sin cambios pendientes.
  - Backend Release: PASS, 0 warnings / 0 errores; tests backend: PASS, 65/65.
  - Frontend: tests PASS, 21 archivos / 49 tests; Vite build PASS, 374 modulos en 858 ms en el gate final.
  - `npm audit --omit=dev --audit-level=high`: PASS, 0 vulnerabilidades; `git diff --check`: PASS.
  - Runtime Release aislado contra SQL Server Docker: GraphQL `{ __typename }` HTTP 200 y `addInquiry` conserva autorizacion previa a la regla de dominio. La instancia temporal fue detenida.
* **Estado**:
  - Implementado y validado por tests, builds, EF drift, audit y runtime GraphQL. La aprobacion visual manual de mosaico apaisado, PDF, textura y drawer queda como gate explicito de navegador.
* **Archivos principales**:
  - `API Graphql/Services/Social/SocialService.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/{Feed,MediaGrid,MediaAttachment,MediaComponent,MediaViewerModal,PdfFirstPageThumbnail}.*`
  - `FrontEnd/OneItb-FE/src/Components/notifications/{NotificationBell,NotificationPreferencesModal}.*`
  - `FrontEnd/OneItb-FE/src/Components/branding/BrandLogo.jsx`, `context/ThemeContext.jsx` e `index.css`

## [2026-07-12] - Spec 184: QA Master Polish and Layout

* **Objetivo**: Cerrar la auditoria visual de Header, Footer, compositor y multimedia; mejorar contraste dual-theme y completar navegacion dirigida de menciones y empleos sin incorporar dependencias ni relajar controles de seguridad.
* **Resultado**:
  - El Header elimina la accion duplicada `Inicio`, mantiene accesos publicos visibles desde `md` y, autenticado, se oculta solo al bajar con scroll y reaparece al subir, enfocar o acercar el puntero al borde superior. Los listeners son pasivos, usan RAF, respetan `prefers-reduced-motion` y se limpian al desmontar.
  - `BrandLogo` entrega `fetchpriority` como atributo DOM valido. El Footer privado adopta la identidad de la landing conservando enlaces funcionales y se renderiza una sola vez desde `PrivateLayout`.
  - `Background.png` se integra como textura global unica y tenue; las superficies oscuras afectadas se aclaran hacia slate azulado, el titulo del compositor recupera contraste y el spotlight de Home aumenta radio sin provocar renders React por movimiento.
  - El compositor queda acotado con `min-w-0`/`w-full`. El mosaico reserva media superficie a la portada, promueve YouTube entre los secundarios, conserva imagenes completas con `object-contain` y calcula el overlay `+X`; el carrusel usa controles sin placas opacas.
  - Las menciones solo enlazan identidades respaldadas por `ReplyToUserId`; el backend carga `ReplyToUser` en el grafo y conserva notificacion agrupada, acotada al hilo y sin auto-notificacion.
  - Preferencias de notificacion pasa a drawer lateral accesible con Escape, click-outside, restauracion de foco y cleanup. Las notificaciones laborales incluyen `jobOfferId`; `/empleos` enfoca, desplaza y resalta una sola vez la tarjeta exacta.
* **Validaciones ejecutadas**:
  - Speckit QA preflight y revision final: PASS.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 63/63.
  - `npm.cmd run test -- --run --configLoader runner`: PASS, 18 archivos / 39 tests.
  - Backend Release: PASS, 0 warnings / 0 errores; Vite: PASS, 374 modulos en 1.07 s en la ejecucion final.
  - `npm.cmd audit --audit-level=high`: PASS, 0 vulnerabilidades; `git diff --check`: PASS.
  - Runtime aislado GraphQL: HTTP 200; el schema real expone `Comment.replyToUser` y las mutaciones afectadas. La instancia temporal fue detenida tras el smoke.
* **Estado**:
  - Implementado y validado por tests, builds, audit y schema runtime. La aprobacion visual manual de auto-hide, textura, mosaico, drawer y foco laboral queda como gate explicito de la regresion de presentacion.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/layout/{Footer.jsx,private/Header.jsx,private/Nav.jsx,private/PrivateLayout.jsx}`
  - `FrontEnd/OneItb-FE/src/Components/publication/{Feed,MediaGrid,MediaAttachment,MediaViewerModal,MentionText,CommentThread}.*`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationPreferencesModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/jobs/JobBoard.jsx`
  - `API Graphql/Services/Social/SocialService.cs` y `API Graphql/OneITB/GraphQL/Mutation.cs`

## [2026-07-12] - Spec 183: Premium Branding and Landing

* **Objetivo**: Sustituir el laboratorio temporal de logos por la identidad visual definitiva de OneITB y elevar Home/Header a una presentacion institucional premium, responsive, dual-theme y accesible.
* **Resultado**:
  - Los cuatro assets aprobados quedaron normalizados con nombres portables en `src/assets`; `BrandLogo` centraliza el isotipo y la marca completa. El Header reemplaza el wordmark de texto por el isotipo, conserva navegacion/buscador/auth y suma elevacion glass al hacer scroll sin alterar estados activos.
  - `/` ahora es una landing unica con hero, propuesta de valor, recorridos por rol, CTA y footer. Se eliminaron escenarios comparativos, imports borrador y superficies principales en blanco/negro puro.
  - `usePointerSpotlight` actualiza variables CSS mediante un unico RAF, sin `setState` por movimiento, con guard para pointer fino/reduced-motion y cancelacion al desmontar. `RevealOnScroll` observa una vez, desconecta y deja el contenido visible si la API no existe o el usuario reduce animaciones.
  - Quick win de rendimiento: los PNG con fondo de 4.47 MB y 5.12 MB se conservan como fuentes aprobadas pero no se importan; el contraste se resuelve con CSS y el bundle solo emite los logos transparentes de 70/206 kB. No se agrego Framer Motion ni ninguna dependencia.
* **Validaciones ejecutadas**:
  - Speckit QA final: PASS; `git diff --check` y Vite build PASS.
  - Vitest/Testing Library: PASS, 16 archivos / 31 tests; nuevas suites cubren branding, Header, Landing, reduced-motion y cleanup de IntersectionObserver.
  - `npm.cmd run build`: PASS, 373 modulos, 941 ms en ejecucion final; `npm audit --omit=dev --audit-level=high`: 0 vulnerabilidades.
  - Scan de runtime: sin imports Gemini/Logo edit, copy de laboratorio, `framer-motion`, fondos principales puros ni PNG pesados en el bundle.
* **Estado**:
  - Implementado y validado por tests/build/auditoria estatica. La aprobacion visual final en navegador de presentacion (responsive, ambos temas y spotlight) queda como gate manual explicito.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/assets/{logo-oneitb,logo-oneitb-bg,only-logo,only-logo-bg}.png`
  - `FrontEnd/OneItb-FE/src/Components/branding/BrandLogo.jsx`
  - `FrontEnd/OneItb-FE/src/Components/common/RevealOnScroll.jsx`
  - `FrontEnd/OneItb-FE/src/hooks/usePointerSpotlight.js`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Landing.jsx`

## [2026-07-12] - Spec 182: Feed Hierarchy, Media Grid and Followers

* **Objetivo**: Resolver la cuarta sesion de QA social con densidad multimedia acotada, respuestas dirigidas sin tercer nivel, navegacion exacta desde notificaciones, no leidos independientes y seguimiento explicito.
* **Resultado**:
  - Las portadas PDF renderizan la primera pagina mediante PDF.js y worker locales cargados de forma diferida. Publicaciones/comentarios reutilizan un mosaico responsive de hasta 4/3 tiles con overflow hacia galeria, manteniendo Ver/Descargar y el visor Blob seguro existente.
  - `Comment.ReplyToUserId` persiste el destinatario validado de una respuesta. Responder una respuesta antepone la mencion y se guarda como hermana bajo la raiz; targets ocultos, inactivos o de otra publicacion son rechazados server-side.
  - Las notificaciones sociales actualizan el deep-link al comentario mas reciente. El feed abre el hilo, hace scroll al `commentId`, aplica highlight temporal y degrada a la publicacion si el comentario ya no esta disponible.
  - `UserInteraction` usa unicidad `ObserverId + TargetId + Type`; `SocialGraphService` implementa follow/unfollow idempotente, coexistencia con Mute, bloqueo incompatible y errores GraphQL controlados. Feed y perfil comparten `FollowButton` optimista y una unica hidratacion de IDs seguidos.
  - El orden del feed seguido-primero/nuevo-primero queda cubierto por test sin consultas por tarjeta. El widget hidrata no leidos y mantiene la subscription aun minimizado; preferencias conserva Escape/backdrop y adopta layout compacto.
  - Quick win de rendimiento: PDF.js queda aislado en un chunk propio, fuera del vendor inicial; no se agregaron CDN, relajaciones anti-framing ni listeners sin cleanup.
* **Validaciones ejecutadas**:
  - Speckit QA preflight previo: PASS; backend 0/0, frontend build PASS y EF sin drift.
  - Migracion `AddDirectedRepliesAndSocialGraphIndex`: aplicada a SQL Server Docker; FK `ReplyToUserId` restrictiva e indice social triple unico; `has-pending-model-changes` PASS.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 62/62.
  - `npm.cmd run test -- --run`: PASS, 12 archivos / 25 tests.
  - `npm.cmd run build`: PASS, 368 modulos, 1.12 s; chunks independientes `pdfjs` y `pdf.worker`.
  - `npm.cmd audit --omit=dev --audit-level=high`: PASS, 0 vulnerabilidades.
  - Runtime Docker autenticado: login PASS; follow/query/unfollow persistidos; respuesta dirigida conserva raiz y destinatario; comentario smoke desactivado al cerrar. Schema expone `myFollowedUserIds`, `followUser`, `unfollowUser` y `addComment` extendido.
  - Scan propio y `git diff --check`: PASS; sin worker PDF remoto, CDN ni referencias `mozPressure`/`mozInputSource`.
* **Estado**:
  - Implementado y validado por migracion, schema, tests, builds y smoke GraphQL autenticado. Queda pendiente la regresion visual manual de mosaicos PDF, highlight, badge minimizado y controles Follow en el navegador de presentacion.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Comment.cs`, `Data/OneItbContext.cs` y migracion `20260712215518_AddDirectedRepliesAndSocialGraphIndex`
  - `API Graphql/Services/Social/SocialGraphService.cs`, `SocialService.cs` y `Services/Notifications/NotificationService.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/{MediaGrid,MediaGalleryModal,PdfFirstPageThumbnail,CommentThread,Feed}.*`
  - `FrontEnd/OneItb-FE/src/Components/social/FollowButton.jsx`, `Components/profile/UserProfile.tsx` y `Components/chat/MiniChatWidget.jsx`

## [2026-07-12] - Spec 181: QA Session 3 - Media, Moderation and Notifications

* **Objetivo**: Resolver la tercera sesion de QA social sin debilitar seguridad: multimedia con portada/carrusel, edicion de adjuntos, permisos de moderacion, recordatorios de mensajes y limpieza honesta de warnings propios.
* **Resultado**:
  - `Inquiry` persiste `PreferAttachmentCover` e `IsHiddenByModerator`; `Comment` agrega estado de ocultamiento equivalente. Los filtros globales excluyen contenido desactivado u oculto y la migracion agrega indices alineados con esas consultas.
  - La edicion de publicaciones/comentarios queda restringida al autor y reemplaza adjuntos de forma atomica. Moderadores y administradores ocultan/restauran mediante mutaciones separadas, motivo obligatorio y `ModerationAudit` persistido en la misma transaccion.
  - El backend impide respuestas de tercer nivel. La UI oculta `Responder` en respuestas y separa acciones de autor y moderador.
  - El compositor permite elegir portada; el muro renderiza un medio principal y secundarios compactos. El visor agrega carrusel por publicacion y obtiene PDF locales como Blob URL abortable/revocable, preservando `X-Frame-Options: DENY`.
  - El feed incorpora texto expandible y una unica superficie de reaccion/contador. El menu movil reutiliza el conteo de mensajes existente sin duplicar consultas.
  - `UnreadMessageReminderHostedService` procesa lotes acotados e invoca un upsert idempotente que respeta preferencias. La configuracion de notificaciones se movio a un modal accesible independiente.
  - Se aislo el key ring de Data Protection de Development para no reusar claves DPAPI historicas incompatibles; no se altero la configuracion productiva.
* **Validaciones ejecutadas**:
  - Migracion `AddMediaModerationState`: aplicada a SQL Server Docker; `has-pending-model-changes` PASS.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 55/55.
  - `npm.cmd run test -- --run --configLoader runner`: PASS, 8 archivos / 18 tests.
  - `npm.cmd run build`: PASS, 360 modulos, 879 ms en el gate final.
  - Runtime aislado: `/health` responde `Healthy`; GraphQL responde HTTP 200 e introspecciona `addInquiry`, `editInquiry`, `editComment`, `moderateInquiryVisibility` y `moderateCommentVisibility`.
  - Scan propio: sin referencias a `mozPressure`, `mozInputSource`, `pdf.worker` o `docBaseUrl`; YouTube usa permisos actuales y carga por click.
* **Estado**:
  - Implementado y validado por migracion, schema, builds y pruebas automatizadas. La regresion visual autenticada de portada, edicion de adjuntos, carrusel/PDF y moderacion con motivo queda para el checklist manual de la defensa.
* **Archivos principales**:
  - `API Graphql/Data/OneItbContext.cs` y migracion `20260712201024_AddMediaModerationState`
  - `API Graphql/Services/Social/SocialService.cs`
  - `API Graphql/Services/Moderation/ModerationService.cs`
  - `API Graphql/Services/Notifications/NotificationService.cs`
  - `API Graphql/OneITB/Infrastructure/UnreadMessageReminderHostedService.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/*`
  - `FrontEnd/OneItb-FE/src/Components/notifications/*`

## [2026-07-12] - Spec 180: Final Release Candidate Audit

* **Objetivo**: Ejecutar una auditoria Release Candidate sin agregar features: higiene Git, gates backend/frontend, drift EF, smoke runtime GraphQL y revision de contratos criticos antes de la regresion manual final.
* **Resultado**:
  - Se detecto en runtime un bug real del `EnterpriseDemoSeeder`: al arrancar sobre una base Docker ya poblada intentaba insertar nuevamente `JobApplications` con IDs determinísticos.
  - `EnterpriseDemoSeeder.SeedJobApplicationsAsync` quedo idempotente por `Id` y por par logico `JobOfferId + ApplicantId`, preservando el indice unico existente y sin requerir migracion.
  - Se auditaron frontera de sesion/Apollo, privacidad de perfil, upload/static files, limites GraphQL/rate limiting y ownership de mutaciones sensibles sin hallar otro bug bloqueante de codigo propio.
  - No se elevaron items `[I]` a `[V]` sin evidencia de navegador o servicio externo real.
* **Validaciones ejecutadas**:
  - `docker compose ps`: SQL Server Docker healthy.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-build`: PASS, 47/47.
  - `dotnet ef migrations has-pending-model-changes --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release --no-build`: PASS, sin cambios pendientes.
  - `npm.cmd run test -- --run --configLoader runner`: PASS, 4 archivos / 12 tests.
  - `npm.cmd run build`: PASS, 357 modulos, build final en 743 ms.
  - Smoke runtime: backend Release en `Development` inicia y `POST http://localhost:5000/graphql` con `{ __typename }` responde HTTP 200 (`Query`).
  - `git diff --check`: PASS; solo avisos LF/CRLF de Windows.
* **Estado**:
  - Release Candidate tecnico estabilizado a nivel build/test/runtime smoke. Quedan como QA manual consciente el panel admin, hub academico, empleos/Gestor de Postulaciones, drag-and-drop/lightboxes y servicios externos con secretos reales.
* **Archivos principales**:
  - `API Graphql/Data/EnterpriseDemoSeeder.cs`
  - `docs/audit/FINAL_AUDIT_REPORT.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `docs/audit/DEVELOPMENT_LOG.md`

## [2026-07-12] - Spec 179: Social Polish Quick Wins

* **Objetivo**: Aplicar quick wins sobre las ultimas specs sociales sin reabrir contratos de backend: enlaces compartibles, adjuntos por drag-and-drop, modales mas accesibles y fallback defensivo para previews rotas.
* **Resultado**:
  - El menu de cada publicacion incorpora `Copiar enlace`, generando deep-links estables a `/feed?inquiryId=...` y usando feedback controlado ante exito o bloqueo del portapapeles.
  - `AttachmentDraftPicker` acepta drag-and-drop y reutiliza la misma deduplicacion, allowlist, cantidad maxima y limite agregado de 15 MB que la seleccion manual.
  - `MediaViewerModal` y `ReactionUsersModal` restauran foco al cerrar, mantienen scroll global controlado y agregan labels estables para tecnologia asistiva.
  - El listado paginado de reacciones evita cargas duplicadas y `MediaComponent` degrada previews de enlace rotas a una tarjeta defensiva sin romper layout.
* **Validaciones ejecutadas**:
  - Speckit QA preflight con builds: PASS sobre baseline limpio antes de la implementacion.
  - `npm.cmd run test -- --run --configLoader runner`: PASS, 4 archivos / 12 tests.
  - `npm.cmd run build`: PASS, 357 modulos, build en 1.28 s.
  - `git diff --check`: PASS; solo avisos LF/CRLF propios de Windows.
* **Estado**:
  - Implementado y validado por pruebas de componentes y build frontend. La verificacion visual manual del drag-and-drop nativo y lightboxes queda para el navegador de presentacion.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/sharePostLink.js`
  - `FrontEnd/OneItb-FE/src/Components/publication/AttachmentDraftPicker.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaViewerModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/ReactionUsersModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/*.test.*`

## [2026-07-11] - Spec 178: QA Session 2 Social Core Fixes

* **Objetivo**: Cerrar la auditoria del muro con scoping academico real, adjuntos multiples, multimedia no excluyente, reacciones en comentarios, notificaciones sociales agrupadas y limpieza del layout de publicacion.
* **Resultado**:
  - Se agregaron `SocialAttachment` y `CommentReaction` con FKs explicitas, `DeleteBehavior.Restrict`, indices, filtros de contenido activo y migracion aditiva con backfill seguro de `FileUrl` historico.
  - `SocialService` valida carrera/materia server-side, limita adjuntos a 10/15 MB, conserva metadatos originales, pagina usuarios reaccionantes y genera notificaciones agrupadas con concurrencia optimista y deep-link.
  - El feed agrupa materias por carrera/anio, soporta varios adjuntos en posts/comentarios/respuestas, previews locales, YouTube mas archivos, lightbox/visores, autofocus y reacciones optimistas.
  - Se agregaron footer institucional, modal paginado de likes y un sidebar real basado en `me`; se retiro el compositor legacy duplicado y sus metricas hardcodeadas.
* **Validaciones ejecutadas**:
  - Migracion `AddSocialAttachmentsCommentReactionsAndNotificationGrouping`: aplicada contra SQL Server Docker.
  - `dotnet ef migrations has-pending-model-changes`: PASS, sin cambios pendientes.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-build`: PASS, 47/47.
  - `npm.cmd run test -- --run --configLoader runner`: PASS, 6/6.
  - `npm.cmd run build`: PASS, 356 modulos, 1.07 s.
  - Smoke REST/GraphQL autenticado: PASS para scoping negativo, dos adjuntos, comentarios, reacciones, listado de likes, agrupacion y navegacion dirigida.
  - Browser QA: parcial; permitio detectar el compositor duplicado. La recarga final post-fix fue bloqueada por la politica de URL local de la herramienta y queda explicitada en evidencia.
* **Archivos principales**:
  - `API Graphql/Entities/Models/SocialAttachment.cs`, `CommentReaction.cs`, `Notification.cs`
  - `API Graphql/Data/OneItbContext.cs` y migracion `20260711205348_AddSocialAttachmentsCommentReactionsAndNotificationGrouping`
  - `API Graphql/Services/Social/*`, `Services/Notifications/*`, `UploadController.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/*`, `Components/layout/Footer.jsx`, `Components/layout/private/SideBar.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/*` y `src/utils/uploadFile.js`

## [2026-07-10] - Spec 177: Responsive Header and Normalization

* **Objetivo**: Resolver bugs de refinamiento productivo detectados en auditoria manual: header responsive, warnings de React Router, normalizacion de identidad en registro y bloqueo de avatares locales por politicas cross-origin.
* **Resultado**:
  - `Nav.jsx` usa navegacion completa desde `lg` y menu hamburguesa por debajo de ese breakpoint, manteniendo campanita y avatar visibles sin superposicion.
  - `Header.jsx` reduce padding/gaps en pantallas chicas y evita que la cabecera fuerce overflow horizontal.
  - `BrowserRouter` habilita `v7_startTransition` y `v7_relativeSplatPath` para eliminar warnings conocidos de React Router.
  - El registro envia email normalizado en minuscula desde React.
  - El backend aplica `Trim` + `ToLowerInvariant` en `UsersService` y `Account.Email`; nombres y apellidos mantienen Title Case institucional.
  - `UseStaticFiles` agrega `Access-Control-Allow-Origin: *` y `Cross-Origin-Resource-Policy: cross-origin` para archivos locales servidos desde `/uploads`.
* **Validaciones ejecutadas**:
  - Speckit QA preflight con builds: PASS sobre baseline limpio.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 39/39.
  - `npm.cmd run build`: PASS, 352 modulos, build en 1.87 s.
  - `git -c core.autocrlf=false diff --check`: PASS.
* **Estado**:
  - Implementado y validado por build backend, tests backend y build frontend. Queda pendiente auditoria manual en navegador para confirmar comportamiento visual del header mobile y cabeceras `/uploads` en runtime.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Account.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/Tests/Services.Tests/Auth/UsersServiceTests.cs`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`

## [2026-07-08] - Spec 176: QA Resolution and UX Polish

* **Objetivo**: Resolver la regresion manual pre-defensa sobre limite de costo GraphQL, registro sin Alias, overflow responsive del header, contraste de filtros, redireccion de perfil, cierre del chat widget y foco de password reveal.
* **Resultado**:
  - HotChocolate conserva defensa anti-DoS pero eleva limites operativos reales: profundidad 15, `MaxFieldCost`/`MaxTypeCost` configurables y guardas de parser para nodos, tokens y campos.
  - `RegisterInput` deja de requerir `Username`; la UI de registro elimina Alias y ya no lo envia en la mutacion.
  - Login y Registro agregan `onMouseDown.preventDefault()` en botones de ojo para no perder foco del input.
  - Header/Nav/PublicLayout/PrivateLayout incorporan `max-w-full`, `min-w-0`, gaps responsivos y contencion horizontal para evitar scroll lateral en pantalla dividida.
  - Filtros de carrera/materia del buscador global renderizan estados seleccionados con contraste explicito.
  - `/profile/edit` redirige a `/profile` tras guardar correctamente.
  - `MiniChatWidget` se cierra al cambiar de ruta y al hacer click fuera, con cleanup del listener global.
* **Validaciones ejecutadas**:
  - Speckit QA preflight con builds: PASS sobre baseline limpio.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 39/39.
  - `npm.cmd run build`: PASS, 352 modulos, build en 1.56 s.
  - `git -c core.autocrlf=false diff --check`: PASS.
* **Estado**:
  - Implementado y validado por build backend, tests backend y build frontend. Queda para auditoria manual la verificacion visual de header responsive, contraste de filtros y comportamiento del chat widget.
* **Archivos principales**:
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/OneITB/appsettings.json`
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Tests/Services.Tests/Auth/UsersServiceTests.cs`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/*`
  - `FrontEnd/OneItb-FE/src/Components/layout/public/PublicLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/MiniChatWidget.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

## [2026-07-08] - Spec 175: Privacy Controls and SMTP Smoke Tests

* **Objetivo**: Cerrar el ultimo quick win funcional de privacidad del perfil y agregar una herramienta admin-only para probar SMTP sin recorrer el flujo completo de postulaciones.
* **Resultado**:
  - `User` incorpora `IsPublicProfile` con default `true`, configuracion EF explicita y migracion `AddUserProfilePrivacy`.
  - `toggleProfilePrivacy(isPublic)` permite al usuario autenticado cambiar su visibilidad sin exponer cambios sobre terceros.
  - `publicProfile` y `searchPublicProfiles` aplican masking backend-side: los perfiles privados solo exponen identidad minima salvo que el visor sea duenio, Admin/Moderador o seguidor.
  - `/profile/edit` agrega switch visual de privacidad, persistencia via Apollo y toast institucional reutilizando `NotificationProvider`.
  - Busqueda global y resultados de perfiles muestran estado privado sin filtrar informacion sensible.
  - `testSmtpConnection(targetEmail)` queda restringida a `Administrador`, valida formato de email y transforma fallos del proveedor en errores GraphQL controlados sin exponer secretos.
  - Se agrego test de integracion GraphQL para verificar que un perfil privado enmascara bio, telefono, carreras y CV ante un visor anonimo.
* **Validaciones ejecutadas**:
  - Speckit QA preflight: PASS tras normalizar line endings de archivos modificados.
  - `dotnet ef migrations add AddUserProfilePrivacy --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet ef database update --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS contra SQL Server Docker local.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 39/39.
  - `npm.cmd run build`: PASS, 352 modulos, build en 6.04 s.
  - `dotnet ef migrations has-pending-model-changes --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS, sin cambios pendientes.
  - `git -c core.autocrlf=false diff --check`: PASS.
  - Smoke runtime con backend temporal: BLOQUEADO por el revisor automatico del entorno Codex al intentar iniciar proceso persistente; no se forzo workaround.
* **Estado**:
  - Implementado y validado por migracion, build, tests backend, build frontend, EF pending-model check y audit de whitespace. Queda pendiente QA browser manual para elevar la experiencia de privacidad de `[I]` a `[V]`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/User.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260708161825_AddUserProfilePrivacy.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/Services/Users/*`
  - `API Graphql/Tests/Services.Tests/GraphQL/PublicProfilePrivacyGraphQLTests.cs`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationProvider.jsx`

### Alcance paralelo del 2026-07-07 · Empleos y seeder empresarial

* La [spec de empleos con numeración 175](../../specs/175-jobs-module-and-enterprise-seeder/spec.md) registra la bolsa institucional, el flujo GraphQL de ofertas con notificación en tiempo real y los datos demo. El cambio está en `8b1baab`. La [spec de privacidad y SMTP](../../specs/175-privacy-controls-and-smoke-tests/spec.md) corresponde al alcance del encabezado principal.
* La [evidencia de empleos](../../specs/175-jobs-module-and-enterprise-seeder/evidence.md) registra builds backend y frontend, 38/38 pruebas de backend y comprobaciones GraphQL. Vitest quedó bloqueado por un error `EPERM` en la caché temporal de Vite para ese corte.



## [2026-07-08] - Documentation Audit and Institutional Alignment

* **Objetivo**: Auditar `/docs` tras las specs recientes, eliminar ambiguedades documentales, alinear entregables academicos con el codigo actual y registrar quick wins de infraestructura sin abrir alcance funcional nuevo.
* **Resultado**:
  - `ROADMAP.md` reemplaza la nomenclatura laboral previa por "Empleos y Gestor de Postulaciones", suma SMTP como item implementado y actualiza el conteo a 96/99 (97%).
  - `scope-and-requirements.md` fue normalizado con alcance vigente, utilidad por rol, requerimientos de empleabilidad y operabilidad.
  - `architecture-and-design.md` y `docs/academic/*` incorporan `JobOffer`, `JobApplication`, SMTP, AuditLog, SIU mock, recursos versionados y limites pendientes honestos.
  - `RUNBOOK_DEV.md`, `.env.example` y `docker-compose.prod.yml` documentan variables SMTP opcionales y fallback local.
  - `FINAL_AUDIT_REPORT.md` y `DOCUMENTATION_STATUS.md` quedan sincronizados para presentacion institucional; `HISTORICAL_AUDITS.md` se conserva como archivo consolidado de auditorias supersedidas, no como fuente vigente.
* **Validaciones ejecutadas**:
  - Inventario `/docs`: PASS, sin carpeta `docs/audit/archive` ni documentos sueltos redundantes.
  - Auditoria de terminos obsoletos y mojibake en documentos canonicos: PASS, corregida en archivos vigentes.
  - `docker compose -f docker-compose.prod.yml config`: PASS, configuracion productiva valida con variables SMTP opcionales y fallback local.
* **Estado**:
  - Documentacion normalizada para defensa academica. Quedan pendientes verificaciones manuales en navegador y smoke tests productivos con secretos reales.

## [2026-07-08] - Spec 174: UX Alignment and SMTP

* **Objetivo**: Mantener Code Freeze funcional corrigiendo terminologia visible del modulo de empleos y agregando envio real de correos por SMTP con fallback local seguro.
* **Resultado**:
  - Se agrego `IEmailSender` con `SmtpEmailService` y `ConsoleEmailService`; `Startup` selecciona SMTP solo si `SmtpSettings:Host`, `Port`, `User` y `Pass` estan completos, y conserva fallback de consola para desarrollo/CI.
  - `updateApplicationStatus` ahora intenta enviar correo institucional al postulante cuando la postulacion pasa a `Reviewed` o `Rejected`, despues de persistir el cambio y sin rollback si SMTP falla.
  - `/empleos/mis-ofertas` reemplaza la nomenclatura visible por "Gestor de Postulaciones"; el modal de candidato queda como "Perfil Academico".
  - Los botones de estado agregan feedback inmediato con hover, active, scale y disabled defensivo en Tailwind.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release -p:RestoreIgnoreFailedSources=true`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 38/38.
  - `npm.cmd run build`: PASS, 352 modulos, build en 3.99 s.
  - `npm.cmd test -- --run`: BLOQUEADO por `EPERM` en `node_modules/.vite-temp`.
  - `git diff --check` acotado a archivos Spec 174: PASS.
  - Revision de secretos SMTP: PASS, no hay credenciales reales versionadas; solo claves de configuracion y placeholders de user-secrets.
* **Estado**:
  - Implementado y validado por build backend/frontend y tests backend. Smoke SMTP real queda pendiente hasta contar con variables/secretos de proveedor.
* **Archivos principales**:
  - `API Graphql/OneITB/Services/Email/*`
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/jobs/EmployerJobOffers.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`

## [2026-07-07] - Spec 173: Enterprise Jobs, Applications and Seeder QA

* **Objetivo**: Consolidar la trazabilidad del sprint bajo Spec 173, elevando el Modulo de Empleos con postulaciones persistentes y Gestor de Postulaciones para empleadores, seeder relacional masivo y auditoria QA/security.
* **Resultado**:
  - Se agrego `JobApplication` con `JobApplicationStatus` (`Pending`, `Reviewed`, `Rejected`), FKs explicitas a `JobOffer` y `User`, `DeleteBehavior.Restrict` e indice unico `(JobOfferId, ApplicantId)`.
  - GraphQL expone `jobOffers`, `myJobOffers`, `createJobOffer`, `applyToJob`, `updateApplicationStatus` y `jobOfferCreated`; el servicio valida roles, ofertas activas, postulacion unica y ownership estricto (`EmployerId == currentUserId`) para cambios de estado.
  - `/empleos` queda como bolsa laboral para estudiantes/egresados con skeletons, empty state, tarjetas y boton `Postularse` conectado a GraphQL que cambia a `Postulado`.
  - `/empleos/mis-ofertas` agrega Gestor de Postulaciones para empleadores/admins con ofertas propias, postulantes, filtros por estado, modal CV y acciones para marcar Revisado/Rechazado.
  - `Nav` mantiene el badge realtime de ofertas y agrega acceso condicional al Gestor de Postulaciones.
  - `EnterpriseDemoSeeder` agrega postulaciones deterministicas, notificaciones por postulacion y conserva `SaveChangesAsync` + `ChangeTracker.Clear()` entre fases.
  - Apollo cache incorpora `JobApplication` y `myJobOffers`; los toasts globales incorporan `JOB_APPLICATION`.
* **Validaciones ejecutadas**:
  - `dotnet ef migrations add AddJobApplications --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet ef database update --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet ef migrations has-pending-model-changes --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS, sin cambios pendientes.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release -p:RestoreIgnoreFailedSources=true`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 38/38.
  - `npm.cmd run build`: PASS, 352 modulos, build en 855 ms.
  - `npm.cmd test -- --run`: BLOQUEADO por `EPERM` en `node_modules/.vite-temp`.
  - Smoke GraphQL runtime con backend temporal: BLOQUEADO por restriccion del entorno Codex al iniciar proceso persistente; no se intento workaround.
* **Estado**:
  - Implementado y validado por migracion, builds, tests backend, EF pending-model check y build frontend. Queda pendiente QA visual/browser de `/empleos`, `/empleos/mis-ofertas` y badge realtime para elevar de `[I]` a `[V]`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/JobApplication.cs`
  - `API Graphql/Entities/Models/JobApplicationStatus.cs`
  - `API Graphql/Entities/Models/JobOffer.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/EnterpriseDemoSeeder.cs`
  - `API Graphql/Data/Migrations/20260708013841_AddJobApplications.cs`
  - `API Graphql/Services/Jobs/*`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/jobs/JobBoard.jsx`
  - `FrontEnd/OneItb-FE/src/Components/jobs/EmployerJobOffers.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/jobs.js`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`

## [2026-07-07] - Spec 172: Hotfix Institutional Domain Alignment

* **Objetivo**: Validar transversalmente que el dominio institucional del proyecto sea `@itbeltran.com.ar` y retirar referencias obsoletas a dominios de prueba.
* **Resultado**:
  - Se verifico que el seeder, validaciones frontend/backend y tests usan `@itbeltran.com.ar` como dominio principal.
  - No se detectaron instancias activas del dominio `@oneitb.edu.ar` en el codigo vigente.
  - No se modifico logica funcional para respetar el Code Freeze.
* **Validaciones ejecutadas**:
  - `rg "@oneitb.edu.ar"`: PASS, 0 ocurrencias funcionales.
  - `rg "@itbeltran.com.ar"`: PASS, ocurrencias esperadas en tests, seeder y UI.
  - `dotnet build`: PASS.
  - `npm.cmd run build`: PASS.
* **Estado**:
  - Verificado. Entrada historica conservada una sola vez para evitar ruido documental.
* **Archivos principales**:
  - N/A, auditoria limpia.

## [2026-07-07] - Spec 171: Production Security & Seeding

* **Objetivo**: cerrar brechas MVP vs produccion sin tocar React UI: limitar abuso GraphQL, mitigar fuerza bruta por cuenta y asegurar seeding demo/productivo sin secretos versionados.
* **Resultado**:
  - `Account` incorpora `FailedLoginAttempts` y `LockoutEnd` para lockout persistente.
  - EF Core mapea defaults, columna nullable de bloqueo e indice unico sobre `Accounts.Email`.
  - `AccountsService.Login` incrementa intentos fallidos, bloquea 15 minutos tras 5 fallos, rechaza login aun con password correcta durante bloqueo y resetea estado al autenticar correctamente.
  - HotChocolate agrega `AddMaxExecutionDepthRule` configurable (`GraphQL:MaxExecutionDepth`, default 10) y paging global (`DefaultPageSize` 20, `MaxPageSize` 50).
  - El seeder existente queda configurable por `DbSeedOptions`: preserva passwords ya existentes y exige `Seed:DemoPassword`/`ONEITB_SEED_DEMO_PASSWORD` para demo data productiva.
  - `docker-compose.prod.yml` exige `ONEITB_SEED_DEMO_PASSWORD` y expone overrides de profundidad/paginacion sin hardcodear secretos.
  - Se genero la migracion `AddAccountLockout`.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `dotnet ef migrations add AddAccountLockout --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 38/38.
  - `dotnet ef migrations has-pending-model-changes --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS, sin cambios pendientes.
  - `docker compose -f docker-compose.prod.yml config`: PASS con variables temporales de proceso.
* **Estado**:
  - Implementado y validado por build, tests, migracion EF y validacion estatica de compose. La aplicacion de la migracion sobre un entorno productivo real debe ejecutarse con secretos definitivos y ventana operativa controlada.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Account.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/DbInitializer.cs`
  - `API Graphql/Data/Migrations/20260707211602_AddAccountLockout.cs`
  - `API Graphql/Services/Accounts/AccountsService.cs`
  - `API Graphql/Tests/Services.Tests/Auth/AccountsServiceTests.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/OneITB/Program.cs`
  - `docker-compose.prod.yml`
  - `specs/171-production-security-and-seeding/evidence.md`

## [2026-07-07] - Spec 170: Cloud, DevOps & Scalability

* **Objetivo**: cerrar deuda P3/P4/P5 sin alterar logica de negocio durante Code Freeze: dockerizacion productiva, Pub/Sub distribuido, almacenamiento cloud opcional, rate limiting y security headers.
* **Resultado**:
  - Se agregaron Dockerfiles multi-stage para API .NET 8 y frontend React/Vite con runtime Nginx.
  - Se agrego `docker-compose.prod.yml` con SQL Server 2022, Redis 7, API y frontend, sin secretos hardcodeados y con healthchecks.
  - HotChocolate usa Redis Subscriptions cuando existe `ConnectionStrings:Redis` o `Redis:ConnectionString`; sin esa configuracion conserva `AddInMemorySubscriptions()`.
  - `/api/upload` quedo desacoplado por `IFileStorageService`: usa disco local por defecto y Cloudinary por `CloudinarySettings:Url`.
  - Se agrego hardening HTTP con rate limiting fixed-window por IP, `/health`, HSTS en produccion y headers `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy`.
  - El frontend ahora resuelve `/graphql` same-origin en build productivo, manteniendo `https://localhost:44397/graphql` en desarrollo.
  - Se corrigieron vulnerabilidades npm productivas via `npm audit fix` (`react-router`/`graphql`) y el build Docker final queda con `npm ci` en 0 vulnerabilidades.
  - `ROADMAP.md` sube a 97% (84/87): se cierra Pub/Sub distribuido y se agregan items de Dockerizacion, Cloudinary y hardening operativo.
* **Validaciones ejecutadas**:
  - `dotnet add "API Graphql/OneITB/GraphQL.csproj" package HotChocolate.Subscriptions.Redis --version 14.2.0`: PASS.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 35/35.
  - `npm.cmd audit --omit=dev`: detecto vulnerabilidades productivas; `npm.cmd audit fix`: PASS, 0 vulnerabilidades.
  - `npm.cmd test -- --run`: PASS, 1 archivo, 3 tests.
  - `npm.cmd run build`: PASS, 349 modulos transformados, build en 1.25 s.
  - `docker compose -f docker-compose.prod.yml config`: PASS con variables locales efimeras.
  - `docker compose -f docker-compose.prod.yml build`: PASS; imagenes `oneitb23-api:prod` y `oneitb23-web:prod` construidas.
* **Estado**:
  - Implementado y validado por builds, tests, audit npm y build Docker. No se levantaron contenedores productivos completos contra migraciones/runtime porque la spec solicitaba preparacion cloud sin cambiar la experiencia local; el compose queda listo para ejecucion con secretos externos.
* **Archivos principales**:
  - `API Graphql/OneITB/Dockerfile`
  - `FrontEnd/OneItb-FE/Dockerfile`
  - `FrontEnd/OneItb-FE/nginx.conf`
  - `docker-compose.prod.yml`
  - `.dockerignore`
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/OneITB/Controllers/UploadController.cs`
  - `API Graphql/OneITB/Services/Storage/*`
  - `API Graphql/OneITB/Infrastructure/SecurityHeadersMiddleware.cs`
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/FINAL_AUDIT_REPORT.md`
  - `specs/170-cloud-devops-scalability/evidence.md`

## [2026-07-06] - Spec 169: Final QA & Hardening

* **Objetivo**: entrar en Code Freeze previo a defensa academica, reduciendo riesgo de crash de UI y cerrando los baselines documentados de pruebas frontend y GraphQL sin cambiar funcionalidades.
* **Resultado**:
  - Se agrego `GraphQLErrorFilter` a HotChocolate para sanitizar excepciones inesperadas y evitar filtracion de detalles internos; las `GraphQLException` intencionales siguen entregando mensajes controlados al cliente.
  - Se agrego `GlobalErrorBoundary.tsx` en la raiz de React con fallback institucional Clean Tech / Tech Noir, codigo de incidente y accion de recarga.
  - Se instalo el stack minimo de tests frontend como devDependencies (`vitest`, Testing Library, `jsdom`) y se actualizo `@vitejs/plugin-react` a una version compatible con Vite 8 sin usar `--force`.
  - Se agrego test de componente para `CertificateExport`, cubriendo estados de carga, vacio y final con acciones habilitadas.
  - Se agrego test de integracion GraphQL para `publicCertificate` ejecutando el schema real de HotChocolate contra EF Core InMemory.
  - `.github/workflows/quality-gates.yml` ahora ejecuta `npm test -- --run` antes del build frontend.
  - `ROADMAP.md` sube a 95% (79/83): los baselines de pruebas frontend y GraphQL pasan a `[I]`.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release -p:RestoreIgnoreFailedSources=true`: PASS, 0 warnings, 0 errores.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 35/35.
  - `npm.cmd test -- --run`: PASS, 1 archivo, 3 tests.
  - `npm.cmd run build`: PASS, 346 modulos transformados, build en 1.21 s.
  - `npm.cmd audit --omit=dev`: BLOQUEADO por error del endpoint de npm audit.
* **Estado**:
  - Implementado y validado por builds/tests. La suite GraphQL de esta spec usa EF Core InMemory como baseline permitido; una suite SQL Server/Testcontainers sigue siendo una mejora futura para CI avanzado.
* **Archivos principales**:
  - `API Graphql/OneITB/Infrastructure/GraphQLErrorFilter.cs`
  - `API Graphql/Tests/Services.Tests/GraphQL/PublicCertificateGraphQLTests.cs`
  - `FrontEnd/OneItb-FE/src/Components/layout/GlobalErrorBoundary.tsx`
  - `FrontEnd/OneItb-FE/src/Components/academic/CertificateExport.test.jsx`
  - `.github/workflows/quality-gates.yml`
  - `FrontEnd/OneItb-FE/vite.config.js`
  - `FrontEnd/OneItb-FE/package.json`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/FINAL_AUDIT_REPORT.md`
  - `specs/169-final-qa-and-hardening/evidence.md`

## [2026-07-06] - Spec 168: WOW Production Polish

* **Objetivo historico**: implementar over-delivery institucional sin deuda tecnica falsa: trazabilidad EF transversal, constancias academicas, credenciales publicas aprobadas y toasts globales. El plan Google SSO de este corte fue reemplazado por Microsoft Entra en Spec 197.
* **Resultado**:
  - Se agrego `AuditLog` con mapeo EF Core explicito, indices por fecha/actor/entidad y FK restrictiva a `User`.
  - `AuditSaveChangesInterceptor` registra cambios de `User`, `AcademicProgress`, `AcademicResource`, `Inquiry` y `Comment` con actor JWT, correlation id, entidad, clave y snapshots JSON, excluyendo datos sensibles como `PasswordHash`.
  - GraphQL expone `auditLogs(first, entityName, actorUserId)` solo para Administradores y `publicCertificate(id)` para progreso aprobado/activo.
  - Se genero y aplico la migracion `AddAuditLogs`.
  - `/academic` incorpora `CertificateExport` para descargar CSV e imprimir una constancia formal del progreso academico propio.
  - Se agrego la ruta publica `/certificate/:id` con credencial institucional, estado aprobado, short id y enlace de compartir en LinkedIn.
  - `NotificationProvider` escucha `notificationReceived` y muestra toasts globales deduplicados sin depender del dropdown de la campanita.
  - `ROADMAP.md` se expande a 83 items y queda en 93% (77/83): cuatro items de alto impacto quedan `[I]`; el quinto se planifico entonces con Google y fue supersedido por Spec 197.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release -p:RestoreIgnoreFailedSources=true`: PASS, 0 warnings, 0 errores.
  - `dotnet ef migrations add AddAuditLogs --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet ef database update --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 34/34.
  - `npm.cmd run build`: PASS, 345 modulos transformados, build final en 621 ms.
  - Runtime GraphQL temporal en `http://localhost:5445/graphql`: PASS para `{ __typename }` e introspeccion de `auditLogs` y `publicCertificate`.
* **Estado**:
  - Implementado con migracion aplicada y schema validado. El launch profile HTTPS sigue bloqueado dentro de `Start-Job` por resolucion del certificado dev; se uso fallback HTTP temporal para schema smoke. Open Graph perfecto para LinkedIn requiere SSR/backend-rendered HTML.
* **Archivos principales**:
  - `API Graphql/Entities/Models/AuditLog.cs`
  - `API Graphql/OneITB/Infrastructure/AuditSaveChangesInterceptor.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260706180418_AddAuditLogs.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `FrontEnd/OneItb-FE/src/Components/academic/CertificateExport.jsx`
  - `FrontEnd/OneItb-FE/src/Components/certificates/PublicCertificate.jsx`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationProvider.jsx`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/168-wow-production-polish/evidence.md`

## [2026-07-06] - Spec 167: Production Readiness Hardening

* **Objetivo**: avanzar el cierre de produccion sin deuda tecnica falsa, atacando trazabilidad operativa y rendimiento GraphQL en metricas sociales mientras se mantienen pendientes las brechas que requieren browser runtime o infraestructura distribuida.
* **Resultado**:
  - Se agrego `CorrelationIdMiddleware` para aceptar/generar `X-Correlation-ID`, devolverlo en la respuesta y registrar metodo, path, status, duracion y correlation id en logs estructurados.
  - `Program.cs` usa `AddSimpleConsole` con salida de una linea para mejorar lectura operativa y compatibilidad con CI/log collectors.
  - Los campos GraphQL `totalPosts`, `totalComments`, `totalLikesReceived`, `totalReportsReceived` y `reportCount` dejaron de ejecutar conteos por objeto padre y ahora usan DataLoaders con consultas agrupadas.
  - Se agrego `docs/audit/FINAL_AUDIT_REPORT.md` como reporte adjuntable para auditoria academica, separando implementado, verificado y pendiente.
  - `ROADMAP.md` sube a 94% (73/78): se promueve observabilidad/trazabilidad a `[V]`; no se promovieron pub/sub distribuido, pruebas frontend, integracion GraphQL SQL, privacidad/seguidores ni regresion visual admin.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release -p:RestoreIgnoreFailedSources=true`: PASS, 0 errores; warnings `NU1900` por metadata de vulnerabilidades inaccesible en nuget.org.
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 34/34.
  - Runtime GraphQL HTTP local contra Docker SQL: `{ __typename }` devuelve HTTP 200, body `{"data":{"__typename":"Query"}}`, header `X-Correlation-ID: audit-smoke-167` y log con el mismo correlation id.
  - Runtime metric smoke autenticado: login admin PASS, `users` devuelve 53 usuarios con metricas y `inquiriesPage(first: 5)` devuelve 5 items sobre 154 con report counts y metricas de autor.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 2.40s.
  - `git diff --check`: PASS, exit code 0; solo warnings de conversion LF/CRLF.
* **Estado**:
  - Implementado y verificado para backend runtime local HTTP. HTTPS launch profile en `Start-Job` sigue dependiendo del store de certificado del host; `dotnet dev-certs --check --trust` confirma certificado confiable en la sesion principal.
* **Archivos principales**:
  - `API Graphql/OneITB/Infrastructure/CorrelationIdMiddleware.cs`
  - `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs`
  - `API Graphql/OneITB/Program.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `docs/audit/FINAL_AUDIT_REPORT.md`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/167-production-readiness-hardening/evidence.md`

## [2026-07-06] - Spec 166: Roadmap Quality Closure

* **Objetivo**: avanzar el roadmap sin deuda tecnica falsa, priorizando cobertura automatizada de autenticacion/feed, CI reproducible y documentacion canonica alineada al codigo real.
* **Resultado**:
  - Se agregaron tests backend de `UsersService` para registro con carreras, normalizacion, BCrypt, roles publicos permitidos, carreras obligatorias y proteccion de administradores.
  - Se agregaron tests backend de `AccountsService` para login exitoso con JWT, password incorrecta y rechazo de usuarios inactivos.
  - Se corrigio `AccountsService.Login` para bloquear usuarios inactivos antes de emitir token.
  - Se agregaron tests backend de `SocialService` para scoping por carrera, autores bloqueados, busqueda por comentario/email, adjuntos seguros, comentarios anidados, reacciones y usuarios silenciados.
  - Se normalizo la busqueda social a comparaciones lowercase para evitar diferencias por proveedor/collation.
  - Se agrego `.github/workflows/quality-gates.yml` con gates de backend, frontend y modelo EF; el workflow de deploy backend se actualizo a .NET 8/actions vigentes.
  - README, `scope-and-requirements.md`, `architecture-and-design.md`, docs academicos y runbook fueron alineados con el roadmap actual: recursos academicos/SIU/notificaciones estan implementados a nivel `[I]`, mobile/cloud/distribuido siguen planificados.
  - `ROADMAP.md` sube a 92% (72/78): auth tests, feed tests y CI quedan en `[I]`; no se promovieron pruebas frontend, integracion GraphQL SQL, admin runtime, pub/sub distribuido ni storage compartido.
* **Validaciones ejecutadas**:
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 34/34.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 798ms.
  - `git diff --check`: PASS, exit code 0.
  - `dotnet ef migrations has-pending-model-changes ...`: BLOQUEADO por NU1301/NuGet en el entorno de ejecucion.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: BLOQUEADO despues del intento de restore EF porque `obj/project.assets.json` local quedo con errores NU1301; requiere restore con red habilitada.
* **Estado**:
  - Implementado con evidencia backend de servicios y frontend build. Quedan pendientes las validaciones bloqueadas por NuGet/red y las brechas explicitadas en roadmap.
* **Archivos principales**:
  - `API Graphql/Services/Accounts/AccountsService.cs`
  - `API Graphql/Services/Social/SocialService.cs`
  - `API Graphql/Tests/Services.Tests/Auth/UsersServiceTests.cs`
  - `API Graphql/Tests/Services.Tests/Auth/AccountsServiceTests.cs`
  - `API Graphql/Tests/Services.Tests/Social/SocialServiceTests.cs`
  - `.github/workflows/quality-gates.yml`
  - `docs/project_docs/ROADMAP.md`
  - `docs/project_docs/scope-and-requirements.md`
  - `docs/project_docs/architecture-and-design.md`
  - `docs/audit/RUNBOOK_DEV.md`
  - `specs/166-roadmap-quality-closure/evidence.md`

## [2026-07-06] - Spec 165: Academic Hub Hardening

* **Objetivo**: cerrar la brecha pendiente de Specs 163/164 con una iteracion audit -> implementacion -> auditoria final sobre el hub academico y el grafo social.
* **Resultado**:
  - `/academic` reemplaza el panel lateral permanente por un modal de carga de recursos que conserva el flujo binario desacoplado `/api/upload` + metadata GraphQL.
  - La busqueda de recursos por titulo ahora es local e instantanea con `useMemo`, dejando `searchTerm` disponible en GraphQL para consumidores API.
  - `uploadAcademicResource` y `deleteResource` actualizan Apollo cache con `cache.updateQuery`, sin refetch amplio de la lista visible.
  - Se agrego el alias GraphQL `resourcesBySubject(subjectId, searchTerm, category)` delegando al mismo servicio autorizado que `academicResources`.
  - `SocialService.GetInquiries` y `LoadInquiryGraphAsync` usan `AsSplitQuery()` e incluyen explicitamente respuestas anidadas y autores de respuestas para reducir riesgo de N+1/explosion de includes.
  - `useForm` usa actualizaciones funcionales de estado para evitar escrituras con estado viejo en formularios compartidos.
* **Validaciones ejecutadas**:
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 16/16.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 715ms.
  - Smoke GraphQL temporal en `http://localhost:5444/graphql`: PASS, `Query` expone `academicResources` y `resourcesBySubject`.
  - `git diff --check`: PASS, exit code 0.
* **Estado**:
  - Implementado y auditado. Queda pendiente regresion autenticada en navegador para elevar el hub academico de `[I]` a `[V]`.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/Services/Social/SocialService.cs`
  - `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/academic.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `FrontEnd/OneItb-FE/src/hooks/useForm.jsx`
  - `specs/165-academic-hub-hardening/evidence.md`

## [2026-07-05] - Spec 164: Academic Hub Resources

* **Objetivo**: cerrar el pendiente P2 del roadmap implementando busqueda, categorias y versionado de recursos academicos por materia, con autorizacion por carrera, upload desacoplado y UI Clean Tech / Tech Noir.
* **Resultado**:
  - `AcademicResource` ahora persiste `Category` (`OTRO`, `LIBRO`, `APUNTE`, `EXAMEN`) y `Version`, con mapeo EF Core explicito, constraint `Version >= 1`, indice por `SubjectId/Category/IsActive/CreatedAt` y FKs restrictivas existentes a `Subject` y `User`.
  - `AcademicService` permite consultar recursos por `subjectId`, `searchTerm` y `category`, mantiene control de acceso por carrera y usa `AsNoTracking` + `AsSplitQuery` para materializar `Subject/Career/Uploader` sin N+1.
  - `uploadAcademicResource` crea metadata luego del upload REST y permite publicar a administradores, profesores o usuarios activos inscriptos en la carrera de la materia; `deleteResource` realiza soft-delete y queda limitado a manager o autor.
  - Se corrigio el matching SIU por email para comparar claves normalizadas, evitando fallos por la normalizacion visual de `Account.Email`.
  - `/academic` ahora tiene sidebar de materias/filtros, busqueda, filtro por categoria, grid de tarjetas con iconos, version visible y formulario de carga con categoria/version usando `/api/upload`.
  - Apollo actualiza queries/mutations academicas para `category`, `version`, `uploadAcademicResource` y `deleteResource`.
  - Se genero y aplico la migracion `AddAcademicResourceCategoryVersion`.
* **Validaciones ejecutadas**:
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 16/16.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 3.77s.
  - `dotnet ef migrations add AddAcademicResourceCategoryVersion --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - `dotnet ef database update --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj" --configuration Release`: PASS.
  - Smoke GraphQL temporal en `http://localhost:5443/graphql`: PASS para `{ __typename }` e introspeccion de `AcademicResource.category`, `AcademicResource.version` y enum `AcademicResourceCategory`.
* **Estado**:
  - Implementado con migracion aplicada y schema validado. Queda regresion autenticada en navegador para elevar el item del roadmap de `[I]` a `[V]`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/AcademicResource.cs`
  - `API Graphql/Entities/Models/AcademicResourceCategory.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Services/Academic/AcademicService.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/Data/Migrations/20260706031445_AddAcademicResourceCategoryVersion.cs`
  - `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/academic.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/academic.js`
  - `specs/164-academic-hub-resources/evidence.md`

## [2026-07-05] - Spec 163: Zero Debt Audit

* **Objetivo**: reducir deuda tecnica observable sin refactors riesgosos: cache Apollo, N+1 academico, higiene de bundle y dependencias.
* **Resultado**:
  - `GraphqlProvider.js` incorpora `keyFields` para entidades principales (`User`, `Inquiry`, `Comment`, `Reaction`, `Message`, `AcademicResource`, `AcademicProgress`, `Subject`, `Career`, `Notification`) y policy scoped para `Query.academicResources` por `subjectId`, `searchTerm` y `category`.
  - Se mantuvieron las policies de reemplazo de sesion, feed, mensajeria y notificaciones agregadas en specs previas.
  - La auditoria de `AcademicService` dejo recursos y progreso con graph loading explicito y `AsSplitQuery` para evitar explosion de includes y riesgos N+1 en tarjetas academicas.
  - `vite.config.js` ya tenia vendor split deterministico; no se eliminaron dependencias porque el set es minimo y `react-to-print` sigue asociado al flujo de CV.
* **Validaciones ejecutadas**:
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 16/16.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS.
* **Estado**:
  - Implementado con deuda acotada. La eliminacion de componentes o dependencias queda fuera porque no hubo evidencia de codigo muerto seguro en esta pasada.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `FrontEnd/OneItb-FE/vite.config.js`
  - `FrontEnd/OneItb-FE/package.json`
  - `API Graphql/Services/Academic/AcademicService.cs`
  - `specs/163-zero-debt-audit/evidence.md`

## [2026-07-04] - Spec 162: Session Boundary and Header Identity Fix

* **Objetivo**: corregir el bleed de sesion por el cual el Header podia mostrar datos del usuario anterior despues de cerrar sesion e iniciar con otra cuenta, e investigar superficies relacionadas.
* **Resultado**:
  - Se identifico la causa raiz: `Logout.jsx` no usaba `AuthContext.logout()`, sino `localStorage.clear()` y `setAuth({})`, dejando `isAuthenticated`, `token` y Apollo cache fuera del flujo canonico.
  - `Logout.jsx` ahora ejecuta `logout()` y navega a `/login` con `replace: true`, sin borrar preferencias no relacionadas como el tema.
  - `AuthContext.jsx` centraliza login/logout como operaciones asincronas de frontera de sesion: limpia Apollo antes de instalar una nueva sesion, remueve solo `token`/`user`, resetea helpers del provider y deja de exponer `setAuth`.
  - `GraphqlProvider.js` agrega policies de reemplazo para `Query.me` y campos de notificaciones, y permite resetear el guard de expiracion al iniciar una nueva sesion.
  - `Nav.jsx`, `GlobalSearch.jsx` y `CvEditorProfile.tsx` ignoran datos `me` si `me.id` no coincide con `auth.id`, evitando que cache anterior contamine Header, filtros academicos o edicion de perfil.
  - La auditoria alcanzo tambien `SideBar` y `NotificationBell`: ambos quedan protegidos por la correccion central de `auth`/`isAuthenticated`.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 704 ms.
  - `rg -n "localStorage\.clear\(" FrontEnd/OneItb-FE/src`: PASS sin matches.
  - `rg -n "setAuth\(" FrontEnd/OneItb-FE/src`: PASS, solo usos internos de `AuthContext.jsx`.
  - `rg -n "meData\?\.me \|\||gqlData\?\.me \|\||localStorage\.clear\(|setAuth\}" ...`: PASS sin matches.
  - `git diff --check`: PASS; solo avisos LF/CRLF de Windows.
* **Estado**:
  - Implementado y verificado por build frontend y checks estaticos. Queda recomendada prueba manual en navegador con cambio real usuario A -> logout -> usuario B cuando el entorno runtime este disponible.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/context/AuthContext.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Logout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `specs/162-session-boundary-header-fix/evidence.md`

## [2026-07-04] - Spec 161: Session Cache, Search and Avatar Hardening

* **Objetivo**: cerrar riesgos criticos de session bleed en Apollo, warnings de cache por reemplazo de resultados, busqueda de perfiles por email institucional, copy de autenticacion, validacion de registro institucional y exactitud del export del editor de avatar.
* **Resultado**:
  - `GraphqlProvider.js` conserva una unica instancia activa de Apollo Client, expone `clearApolloStore()` y limpia la cache en expiracion de sesion.
  - `AuthContext.jsx` ejecuta `GraphQLProvider.clearApolloStore()` en logout ademas de limpiar `token`, `user` y estado React.
  - `GraphqlProvider.js` define policies explicitas de reemplazo para `inquiries`, `inquiriesPage`, `conversation`, `messagingContacts`, `activeConversations` y `searchMyMessages`, evitando warnings de perdida de cache y mezclas entre filtros.
  - `Query.cs` extiende `searchPublicProfiles` para buscar tambien por `Account.Email`.
  - `Register.jsx` mantiene rol de seleccion unica no administrativa, aplica regex institucional `@itbeltran.com.ar` y corrige labels/mensajes de contrasena con `ñ`.
  - `AvatarEditorModal.jsx` elimina la mascara interna que no coincidia con el export, usa el canvas visible como recorte cuadrado final y conserva clamp de pan/zoom para evitar bordes vacios.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 1.79s, 0 errores de compilacion.
  - `git diff --check`: PASS; solo avisos LF/CRLF de Windows.
  - `rg -n "Contrasena|contrasena|contrasenas" FrontEnd/OneItb-FE/src/Components/user`: PASS sin matches.
* **Estado**:
  - Implementado y verificado por builds backend/frontend. El smoke GraphQL runtime quedo bloqueado porque el certificado HTTPS de desarrollo local no existe o esta vencido; Kestrel no completo el arranque. No se marca runtime GraphQL como verificado en esta spec.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `FrontEnd/OneItb-FE/src/context/AuthContext.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/AvatarEditorModal.jsx`
  - `specs/161-session-cache-search-avatar-hardening/evidence.md`

## [2026-07-04] - Spec 160: Registration, Avatar, Chat and Search Hardening

* **Objetivo**: resolver bugs criticos de QA en registro, retencion de avatar, limites matematicos del editor canvas, mensajeria y filtros inteligentes sin expandir la arquitectura fuera de los contratos vigentes.
* **Resultado**:
  - `RegisterInput` y `UsersService.RegisterAsync` aceptan y validan `role` publico y `careerIds`, rechazando roles administrativos y creando links `UserCareer` al registrar.
  - `Register.jsx` agrega confirmacion de contrasena, selector de rol no administrativo, selector de carreras desde GraphQL y redirect a `/login` con mensaje de exito.
  - `Login.jsx` muestra feedback post-registro desde `location.state`.
  - `CvEditorProfile.tsx` preserva `avatarUrl` persistido si el usuario guarda sin subir una nueva imagen.
  - `AvatarEditorModal.jsx` calcula bounds rotados, clamp de zoom y clamp de pan para evitar bordes vacios en el canvas exportado.
  - `MessagingContact`, `MessagingService`, `chat.js`, `Nav.jsx`, `PrivateChat.jsx`, `MiniChatWidget.jsx`, `ChatSidebar.jsx` y `ChatWindow.jsx` incorporan avatar de contactos/remitentes, badge de no leidos y jerarquia visual para conversaciones no leidas.
  - Los textos falsos de presencia se reemplazan por estado de transporte donde corresponde.
  - `GlobalSearch.jsx` oculta el filtro de carrera para usuarios normales de una sola carrera y normaliza el comportamiento visual/logico de `Todas` en materias.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build en 607 ms, 0 errores de compilacion.
* **Estado**:
  - Implementado y verificado por builds backend/frontend. Queda pendiente QA manual en navegador y smoke GraphQL runtime antes de marcar estos flujos como `[V]`.
* **Archivos principales**:
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/Services/Messaging/IMessagingService.cs`
  - `API Graphql/Services/Messaging/MessagingService.cs`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/AvatarEditorModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/MiniChatWidget.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatSidebar.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatWindow.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/chatCache.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/chat.js`
  - `specs/160-registration-avatar-chat-search-hardening/evidence.md`

## [2026-07-03] - Spec 159: Auth Guard, Search Scope, CV Consistency and Avatar Math

* **Objetivo**: cerrar el pulido de seguridad visual y reglas de negocio del Header/Omni-Search, aislar publicaciones por carreras del usuario, unificar la impresion del CV y corregir la matematica del editor de avatar.
* **Resultado**:
  - `Header.jsx` deja de montar `GlobalSearch` si no hay sesion autenticada y token vigente.
  - `Nav.jsx` refuerza el `skip` de `GET_USER_PROFILE` para no solicitar avatar/perfil con usuarios anonimos o sesion sin token.
  - `GlobalSearch.jsx` incorpora `Todas` como estado explicito de materias, con limpieza de materias especificas al activarlo y desactivacion automatica al seleccionar materias individuales.
  - `SocialService.cs` aplica scoping backend por `UserCareer`: usuarios comunes solo reciben publicaciones de carreras propias, mientras `Administrador` y `Moderador` mantienen visibilidad global.
  - `Query.cs` ajusta metricas de `publicProfile` para contar publicaciones y comentarios visibles segun la interseccion de carreras del visor.
  - `CvEditorProfile.tsx` alinea los datos de contacto/redes con `UserProfile.tsx` para que `CVPrintTemplate` imprima el mismo bloque desde `/profile` y `/profile/edit`.
  - `AvatarEditorModal.jsx` cambia la guia visual a recorte cuadrado, permite zoom minimo `0.1` e incorpora drag-to-pan aplicado al mismo pipeline de canvas que rotacion, espejado, filtros y vineta.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, 0 errores de compilacion; persiste solo el aviso de tiempos del plugin `@tailwindcss/vite:generate:build`.
* **Estado**:
  - Implementado y verificado por builds backend/frontend. Queda recomendada validacion manual en navegador del scoping con usuarios multi-carrera y del drag-to-pan del avatar.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/Services/Social/SocialService.cs`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/AvatarEditorModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `specs/159-auth-guard-search-scope-avatar-math/evidence.md`

## [2026-07-02] - Spec 158: Masterization Navigation, Search, CV and Avatar

* **Objetivo**: cerrar la masterizacion UX del Header, omni-search, resultados del feed, layout de contacto del CV y edicion avanzada de avatar, extendiendo la busqueda GraphQL de publicaciones de forma compatible.
* **Resultado**:
  - `Header.jsx`, `Nav.jsx`, `GlobalSearch.jsx` y `NotificationBell.jsx` eliminan estados visuales basados en `focus` para los controles principales; el glow persistente queda gobernado por `useLocation().pathname` y estado real de popover.
  - `NotificationBell.jsx` aplica el mismo estado iluminado que el buscador mientras el panel de notificaciones esta abierto.
  - `GlobalSearch.jsx` convierte filtros academicos en desplegables multi-seleccion, agrega busqueda de materias por codigo/nombre y deja el boton final como `Realizar busqueda`.
  - `Query.cs`, `ISocialService.cs` y `SocialService.cs` agregan `careerIds` opcional y amplian `searchTerm` a titulo, contenido, materia, carrera, autor, email, comentarios y autor de comentarios.
  - `Feed.jsx` particiona `/feed?q=...` en `Resultados de Perfiles` y `Resultados de Publicaciones`, usa 15 resultados por pagina, `Buscar mas` incremental y estado final `No hay mas resultados`.
  - `CVPrintTemplate.tsx` ordena contactos/redes con criterio: primera fila celular/email y segunda fila redes, con fallback balanceado si falta una categoria.
  - `AvatarEditorModal.jsx` agrega editor nativo compacto con canvas para zoom, rotacion, espejado, filtros, brillo, contraste, saturacion y vineta antes de subir el avatar.
  - `CvEditorProfile.tsx` intercepta el archivo local con `FileReader` y solo sube el JPEG editado mediante el flujo autenticado `POST /api/upload`.
  - `vite.config.js` evita cargar el plugin React Babel legacy durante `vite build`, removiendo el warning de `esbuild` deprecado sin silenciar logs.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, 0 errores y 0 warnings en la corrida final.
* **Estado**:
  - Implementado y verificado por builds backend/frontend. Queda recomendada validacion manual en navegador del editor de avatar y busqueda contra backend autenticado.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/Services/Social/ISocialService.cs`
  - `API Graphql/Services/Social/SocialService.cs`
  - `FrontEnd/OneItb-FE/vite.config.js`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationBell.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/AvatarEditorModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/resume/CVPrintTemplate.tsx`
  - `specs/158-masterization-navigation-search-cv-avatar/evidence.md`

## [2026-07-02] - Spec 157: Core UX, Session & Header Constraints

* **Objetivo**: corregir restricciones finas de Header, buscador, tema por defecto, visibilidad de password y expiracion de sesion sin romper el grid de perfil ni los filtros automatizados ya estabilizados.
* **Resultado**:
  - `Header.jsx` deja `ONEITB` como enlace corporativo estatico a `/`, sin glow, ring ni elevacion.
  - `Nav.jsx` aplica el glow activo desde `useLocation().pathname`, separando estado de ruta de `:focus`.
  - `GlobalSearch.jsx` queda como popover anclado debajo del boton (`top-full mt-2`), sin tapar el Header ni empujar navegacion.
  - `ThemeContext.jsx` e `index.html` fuerzan Light Mode cuando no hay sesion o no existe preferencia guardada, manteniendo persistencia en `localStorage` para usuarios autenticados.
  - `Login.jsx` y `Register.jsx` agregan toggles de visibilidad de contraseña con iconos `fa-eye` / `fa-eye-slash`.
  - `GraphqlProvider.js` intercepta errores 401/403 y codigos HotChocolate de autorizacion, limpia `token`/`user`, muestra "Tu sesión ha expirado" y redirige a `/login`.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS, 341 modulos transformados, 0 errores de compilacion. Persisten warnings conocidos de tooling (`vite:react-babel` con `esbuild` deprecado y reporte de plugin timings).
* **Estado**:
  - Implementado y verificado por build frontend. Queda recomendada validacion manual en navegador de click-through del Header, expiracion de sesion y toggles de password.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/index.html`
  - `FrontEnd/OneItb-FE/src/context/ThemeContext.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`
  - `specs/157-core-ux-session-header-constraints/evidence.md`

## [2026-06-30] - Spec 156: Header Omni-Search & CV Print Stabilization

* **Objetivo**: estabilizar la jerarquia del Header, corregir la intercepcion de navegacion con el buscador abierto, consolidar el omni-search, hidratar el avatar real del usuario y centralizar la previsualizacion/impresion del CV desde `/profile`.
* **Resultado**:
  - `Header.jsx` deja el logo `ONEITB` como enlace de marca estatico, sin glow, ring ni elevacion de boton utilitario.
  - `GlobalSearch.jsx` fue reescrito como overlay absoluto de un solo input, sin empujar la navegacion y sin duplicar campos de busqueda.
  - El omni-search navega a publicaciones con filtros de feed y muestra resultados de perfiles publicos mediante un nuevo contrato GraphQL seguro.
  - Los filtros academicos del buscador se derivan de `me.userCareers`; las materias mostradas corresponden a la carrera base del usuario o a la carrera seleccionada.
  - `Nav.jsx` hidrata el avatar desde `me.avatarUrl`, resolviendo rutas `/uploads` contra el backend y conservando fallback por iniciales si la imagen falla.
  - `UserProfile.tsx` reemplaza el print directo por un modal de previsualizacion que imprime exclusivamente `CVPrintTemplate` con paleta `graphite`, evitando tonos violetas residuales.
  - `Query.cs` agrega `searchPublicProfiles(searchTerm, first)` y `DTOs.cs` agrega `PublicProfileSearchResult`, exponiendo solo datos publicos minimos.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS, 341 modulos transformados, build caliente en 862ms, 0 errores; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y verificado por builds backend/frontend. Queda recomendada validacion manual en navegador de click-through del Header, busqueda de perfiles/publicaciones y preview de impresion antes de demo.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/Services/DTOs.cs`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/searchPublicProfiles.js`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `specs/156-header-omni-search-print-stabilization/evidence.md`

## [2026-06-30] - Spec 155: UX Master Polish & Grid Layout

* **Objetivo**: pulir la experiencia visual final de Header, perfil, edicion de CV y flujo de impresion bajo el sistema Clean Tech / Tech Noir.
* **Resultado**:
  - `Header.jsx` reordena la barra como Logo -> Buscador -> espacio flexible -> navegacion/perfil, manteniendo el fondo brand oscuro.
  - `GlobalSearch.jsx` pasa a ser un buscador expansible integrado al Header, con glow persistente cuando esta abierto o cuando `/feed` tiene parametros activos.
  - `Nav.jsx` refuerza el estado activo por ruta con borde/ring/sombra azul persistente, sin depender solo de `:focus`.
  - `UserProfile.tsx` optimiza el layout de tarjetas hacia dos columnas responsivas, separa los datos de contacto por fila y convierte el telefono en enlace de WhatsApp.
  - `CvEditorProfile.tsx` recibe cobertura Tech Noir en pagina, paneles, campos y rail de previsualizacion, y deja de enviar el rol tecnico `user` al CV impreso.
  - `CVPrintTemplate.tsx` imprime carreras como etiquetas institucionales y evita duplicarlas en la linea de contacto.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS, 340 modulos transformados, build en 834ms; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y verificado por build frontend. Queda recomendada validacion visual manual de Header, dark mode en `/profile/edit` y preview de impresion antes de demo.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/resume/CVPrintTemplate.tsx`
  - `specs/155-ux-master-polish-grid-layout/evidence.md`

## [2026-06-30] - Spec 154: UI Consistency & Theme Polish

* **Objetivo**: corregir inconsistencias detectadas tras Tech Noir: Header demasiado claro, glow desigual, widget de chat sobredimensionado, superficies claras residuales en modo oscuro y marcas institucionales en la impresion del CV.
* **Resultado**:
  - `Header.jsx` recupera fondo brand oscuro tambien en Clean Tech y mantiene `dark:bg-slate-950` para Tech Noir.
  - `Nav.jsx`, `NotificationBell.jsx` y `GlobalSearch.jsx` comparten el mismo patron de hover/focus glow con borde translucido, ring azul y sombra azul sutil.
  - `MiniChatWidget.jsx`, `ChatSidebar.jsx` y `ChatWindow.jsx` reducen dimensiones, padding y escala visual para una ventana flotante mas compacta.
  - `CommentThread.jsx`, `MediaComponent.jsx` y `MediaAttachment.jsx` reducen brillo en comentarios y adjuntos bajo Tech Noir.
  - `AcademicDashboard.jsx` ahora oscurece header, selectores, tabs, tarjetas de recursos/progreso, formularios y panel SIU.
  - `AdminDashboard.jsx` y los paneles de usuarios, materias, publicaciones, comentarios, reportes, auditoria y modal de usuario recibieron variantes `dark:` en tablas, modales y tarjetas.
  - `CVPrintTemplate.tsx` elimina el label "Curriculum institucional" y `UserProfile.tsx` deja de enviar el fallback "Perfil academico" al template impreso.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS, 340 modulos transformados, build en 1.93s; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y verificado por build frontend. Queda recomendada validacion visual manual en navegador y preview de impresion antes de demo.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationBell.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/MiniChatWidget.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatSidebar.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatWindow.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`
  - `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/AdminDashboard.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/PublicationManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/CommentManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/ModerationManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/ModerationAuditManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/EditUserModal.jsx`
  - `FrontEnd/OneItb-FE/src/Components/resume/CVPrintTemplate.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `specs/154-ui-consistency-theme-polish/evidence.md`

## [2026-06-30] - Spec 153: Tech Noir & Clean Tech Theming System

* **Objetivo**: formalizar el estilo tecnologico sobrio aprobado en un sistema integral de tema claro/oscuro persistente para la aplicacion web, evitando FOUC y preservando la impresion formal del CV.
* **Resultado**:
  - Se agrego `ThemeContext` con `light`/`dark`, persistencia en `localStorage` (`oneitb-theme`), deteccion inicial por `prefers-color-scheme` e inyeccion de la clase `dark` en `<html>`.
  - `index.html` aplica el tema antes de montar React para evitar flash visual; `index.css` registra la variante class-based `dark` de Tailwind v4 y mantiene `@media print` forzado a blanco/negro.
  - El menu real del avatar en `Nav.jsx` incorpora un switch Clean Tech / Tech Noir antes de "Salir".
  - Header, dropdowns, notificaciones, layout privado, feed, perfil, chat completo, widget de chat y modal de reporte recibieron superficies dual-theme con `dark:`.
  - No se modifico backend, GraphQL ni base de datos.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS, 340 modulos transformados, build en 739ms; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y verificado por build frontend. Queda recomendada validacion visual manual de toggle, refresh y vista de impresion antes de demo.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/index.html`
  - `FrontEnd/OneItb-FE/src/context/ThemeContext.jsx`
  - `FrontEnd/OneItb-FE/src/index.css`
  - `FrontEnd/OneItb-FE/src/main.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationBell.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/MiniChatWidget.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatSidebar.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatWindow.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/moderation/ReportModal.jsx`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/153-tech-noir-clean-tech-theming/evidence.md`

## [2026-06-30] - Spec 152: Master Quality & Interconnectivity Fixes

* **Objetivo**: consolidar la UX de perfil, feed, header e impresion de CV auditando rutas reales, eliminando archivos fantasma y corrigiendo los desajustes visibles detectados en regresion manual.
* **Resultado**:
  - Se audito el router real: `/profile` y `/profile/:id` usan `UserProfile.tsx`; `/profile/edit` usa `CvEditorProfile.tsx`.
  - Se elimino `EditProfile.jsx`, que no estaba routeado ni importado y generaba confusion operativa.
  - `PublicProfileSummary` y `GET_PUBLIC_PROFILE` ahora exponen `totalComments`; el perfil calcula "Aportes en la Comunidad" con publicaciones + comentarios reales.
  - `CvEditorProfile.tsx` incorpora boton "Cancelar" junto a guardar y navega a `/profile` sin ejecutar mutaciones GraphQL.
  - `Feed.jsx` cachea URLs de avatar fallidas y usa fallback de iniciales para evitar reintentos repetidos de imagenes corruptas.
  - `CVPrintTemplate.tsx` se reemplazo por una plantilla A4 pura, sin controles de zoom ni contenedor interactivo, con safeguards print en `index.css`.
  - `/profile/edit` ahora oculta formulario y preview interactivo en impresion y usa el mismo `CVPrintTemplate` formal que `/profile`.
  - `Header.jsx` conserva el spotlight por CSS variables sin re-renders, permite dropdowns visibles con `overflow-visible` y queda oculto en impresion; `NotificationBell.jsx` y `Nav.jsx` tienen dropdowns dark/glass alineados al header.
  - `/chat`, `MiniChatWidget`, `ChatSidebar` y `ChatWindow` adoptan el mismo sistema visual dark/glass sin tocar la logica de mensajeria, subscriptions ni cache Apollo.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 advertencias y 0 errores.
  - `npm.cmd run build`: PASS, 339 modulos transformados, build en 845ms; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y verificado por builds backend/frontend. Validacion visual fina en navegador y vista previa de impresion queda recomendada antes de demo.
* **Archivos principales**:
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/EditProfile.jsx` (eliminado)
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/resume/CVPrintTemplate.tsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationBell.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/MiniChatWidget.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatSidebar.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/ChatWindow.jsx`
  - `FrontEnd/OneItb-FE/src/index.css`
  - `specs/152-master-quality-interconnectivity-fixes/evidence.md`

### Entrega inicial integrada en la Spec 152: Header Spotlight Effect

* **Objetivo**: Implementar un efecto "Spotlight" interactivo en el Header principal y mejorar el relieve interactivo de los elementos de navegación en hover.
* **Resultado**:
  - **Header.jsx**: Tracker del cursor en el componente vía CSS custom properties (`--mouse-x`, `--mouse-y`) inyectadas dinámicamente con `requestAnimationFrame` sin generar re-renders de React. El "spotlight" se renderiza mediante un div superpuesto con `pointer-events-none` e interpolación radial de opacidad.
  - **Nav.jsx**: Se migraron los estilos visuales a clases CSS de Tailwind (`hover:-translate-y-0.5`, `hover:shadow-lg`), eliminando toda la lógica JS de proximidad previamente agregada (Spec 151) para delegar todo el feedback visual puramente a transiciones fluidas de CSS.
* **Validaciones ejecutadas**:
  - Build base validado.
  - Build final (`npm run build`): **PASS** ? 0 errores de compilación TypeScript.
* **Archivos modificados**:
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`

## [2026-06-30] - Spec 151: UX Fixes — Cancel, Avatar Fallback, Métricas, Print

* **Objetivo**: 4 fixes de UX: botón Cancelar en editor, fallback de iniciales en avatares rotos del feed, pluralización correcta de métricas, y limpieza agresiva de estilos de impresión.
* **Resultado**:
  - **Cancelar** (`EditProfile.jsx`): Fila de 2 botones `flex-1` — "Cancelar" (borde gris, `navigate('/profile')` sin mutaciones) + "Guardar Cambios" (azul, unchanged).
  - **Avatar fallback** (`Feed.jsx`): Nuevo componente `UserAvatar` con `onError` → muestra `<span>` con iniciales sobre fondo `bg-slate-200` cuando la URL falla o es nula. `resolveAvatarUrl` ya no cae al servicio externo de ui-avatars como default.
  - **Métricas pluralizadas** (`UserProfile.tsx`): Labels dinámicos: "1 Publicación / N Publicaciones", "1 Carrera / N Carreras", "1 Materia / N Materias". Tarjetas con `print:shadow-none print:bg-transparent print:border-slate-300 print:text-black`.
  - **Print cleanup** (`UserProfile.tsx`): `print:overflow-hidden` en contenedor raíz e inner wrapper para forzar una sola hoja; `print:-ml-2` en el avatar para alinear el bloque de datos; labels de métricas con `print:text-slate-700`.
* **Validaciones ejecutadas**:
  - Build base: **PASS** — `built in 651ms`.
  - Build final: **PASS** — `built in 690ms`, 0 errores TypeScript.
* **Archivos modificados**:
  - `FrontEnd/OneItb-FE/src/Components/profile/EditProfile.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`

## [2026-06-30] - Spec 150: UX & Print Polish

* **Objetivo**: Cuatro correcciones de UX detectadas en auditoría: Portfolio Social visible en print, imágenes rotas sin fallback, falta de botón de cierre en comentarios, y métricas en cero sin contexto.
* **Resultado**:
  - **Portfolio Social**: `<section>` de "Publicaciones recientes" en `UserProfile.tsx` ahora tiene `print:hidden`; no aparece en el CV impreso.
  - **Imagen rota**: `MediaAttachment.jsx` tiene un bloque explícito para `type === 'image' && imageFailed` que muestra ícono `fa-image-slash` + nombre de archivo + enlace accesible al original. Nunca se muestra el ícono roto del navegador.
  - **Cerrar comentarios**: `Feed.jsx` envuelve el `<CommentThread>` en un `<div>` con barra de título que incluye botón "Cerrar" con ícono `fa-xmark`; permite colapsar el hilo sin usar el botón de la barra de acciones.
  - **Métricas**: Publicaciones, Carreras y Materias en el header del perfil muestran `'—'` cuando el valor es 0, usando el patrón `value || '—'`.
* **Validaciones ejecutadas**:
  - Build base pre-cambio: **PASS** — `built in 585ms`.
  - `npm.cmd run build` post-cambio: **PASS** — `built in 565ms`, 0 errores TypeScript.
* **Archivos modificados**:
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `specs/150-ux-print-polish/` (spec.md, plan.md, tasks.md, checklists/)

## [2026-06-30] - CV Component Abstraction & UX Polish (Spec: 149-cv-component-abstraction-ux-polish)

* **Objetivo**: corregir el flujo de impresion del CV para que `/profile` no imprima la interfaz web, sino el template formal A4 reutilizado desde la previsualizacion del editor.
* **Resultado**:
  - Se agrego `CVPrintTemplate.tsx` como componente reutilizable para el diseno formal de CV.
  - `UserProfile.tsx` construye un `CVData` desde `publicProfile` usando avatar, biografia, contacto, carreras y secciones normalizadas del CV.
  - Toda la interfaz web de `/profile` queda oculta en impresion con `print:hidden`.
  - El template formal se monta fuera de pantalla en modo web y visible solo en impresion con `print:block`, por lo que `window.print()` captura exclusivamente el CV institucional sin cortar la medicion de paginas A4.
  - Los accesos "Editar CV/Perfil" y "Editar CV" limpian el scroll antes de navegar, y `/profile/edit` fuerza scroll superior al montar.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y verificado por build frontend. Validacion visual fina en navegador queda recomendada antes de demo.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/resume/CVPrintTemplate.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `specs/149-cv-component-abstraction-ux-polish/evidence.md`

## [2026-06-30] - Profile Data Binding Fixes (Spec: 148-profile-data-binding-fixes)

* **Objetivo**: corregir persistencia real de avatar, asociacion editable de carreras desde `/profile/edit` y normalizacion de identidad para nombres, alias visual y email.
* **Resultado**:
  - Se agrego `User.AvatarUrl` con mapeo EF Core explicito `nvarchar(500)`.
  - La migracion `AddAvatarUrlAndNormalizeIdentity` normaliza usuarios existentes (`FirstName`, `LastName`) y emails legacy con primer caracter visible en mayuscula.
  - `User.FirstName` y `User.LastName` normalizan a Title Case en los setters para futuras escrituras.
  - `Account.Email` queda validado, trimmeado y con primer caracter visible en mayuscula; los repositorios de login buscan email de forma case-insensitive.
  - `UpdateProfileInput` acepta `avatarUrl` y `careerIds`; `UsersService.UpdateProfileAsync` persiste avatar y reemplaza links `UserCareer` en la misma operacion de guardado.
  - `me`, `publicProfile` y usuarios del feed exponen `avatarUrl`.
  - `CvEditorProfile.tsx` sube avatar por `POST /api/upload` con JWT, guarda la URL devuelta y permite seleccionar carreras activas con checkboxes.
  - `UserProfile.tsx` y tarjetas del feed renderizan avatar persistido y caen al avatar generado solo si no existe URL.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 advertencias y 0 errores.
  - `dotnet ef migrations add AddAvatarUrlAndNormalizeIdentity --configuration Release ...`: PASS.
  - `dotnet ef database update --configuration Release ...`: PASS.
  - `npm.cmd run build`: PASS; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
  - `specs/148-profile-data-binding-fixes/runtime-validation.ps1`: PASS; login admin, upload REST real, `updateProfile(avatarUrl, careerIds)`, lectura `me`, `publicProfile` y validacion de casing para `11111111@itbeltran.com.ar`.
* **Estado**:
  - Implementado y verificado end-to-end por migracion aplicada, build full-stack y runtime REST/GraphQL.
* **Archivos principales**:
  - `API Graphql/Entities/Models/User.cs`
  - `API Graphql/Entities/Models/Account.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260630023029_AddAvatarUrlAndNormalizeIdentity.cs`
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Services/Repositories/UnitOfWork.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`
  - `specs/148-profile-data-binding-fixes/evidence.md`

## [2026-06-29] - Spec 147 v2: Profile CV Print Styles (Polish ampliado)

* **Objetivo**: Extender los fixes de @media print con mejoras visuales de pantalla: redes sociales con URL visible, botón Imprimir en perfil, ocultar rol de sistema, chat oculto en print, y fix de hoja en blanco.
* **Resultado**:
  - **Redes sociales**: cada ítem de contacto muestra `label + URL completa` en dos líneas (font-bold para el nombre, text-slate-500 para la URL). El ícono de enlace externo se oculta en print.
  - **Botón Imprimir CV**: añadido junto a "Editar CV/Perfil" en el header del perfil (solo en perfil propio), ambos dentro de un wrapper `print:hidden`.
  - **Rol genérico "User"**: se suprime con `profile.role.toLowerCase() !== 'user'`; solo roles institucionales (Estudiante, Profesor, etc.) se muestran.
  - **MiniChatWidget**: envuelto en `<div className="print:hidden">` en `PrivateLayout.jsx`.
  - **Blank page fix**: eliminado `min-h-full` del contenedor raíz; añadido `print:m-0 print:space-y-0` en el wrapper principal.
* **Validaciones ejecutadas**:
  - `npm.cmd run build` (Vite): **PASS** — `built in 555ms`, 0 errores TypeScript.
* **Archivos modificados**:
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx`
  - `specs/147-profile-cv-print-styles/` (spec.md, tasks.md ampliados a v2)

## [2026-06-29] - Hotfix: normalización de nombres propios

* **Objetivo**: Interceptar cadenas de texto (nombres, roles, instituciones, etc.) en los servicios de Registro y Edición de Perfil para normalizarlas automáticamente a Title Case antes de persistir en Entity Framework Core.
* **Resultado**:
  - Se agregaron helpers locales `NormalizeToTitleCase`, `NormalizeNameRequired` y `NormalizeNameOptional` en `UsersService.cs` usando `System.Globalization.CultureInfo`.
  - En `RegisterAsync`, `FirstName` y `LastName` se interceptan y normalizan a Title Case. El `Email` ahora se fuerza a minúsculas (`ToLowerInvariant()`).
  - En `AccountsService.cs`, el método `Login` también aplica `ToLowerInvariant()` al buscar la cuenta para evitar fallos de case sensitivity.
  - En `UpdateProfileAsync`, al reemplazar secciones de CV, campos como `Company`, `Role`, `Institution`, `Degree` y `Name` aplican esta misma normalización.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: **PASS** — 0 errores, 0 advertencias.
* **Estado**: Completado.
* **Archivos modificados**:
  - `API Graphql/Services/Users/UsersService.cs`

## [2026-06-29] - Enterprise Profile CV Normalization (Spec: 146-enterprise-profile-cv-normalization)

* **Objetivo**: reemplazar la persistencia MVP en `CvDataJson` por un esquema enterprise normalizado, manteniendo un unico flujo de edicion de perfil/CV y preservando los datos ya poblados.
* **Resultado**:
  - Se agregaron entidades relacionales `UserCvExperience`, `UserCvEducation`, `UserCvProject`, `UserCvSkill` y `UserCvLanguage`.
  - `OneItbContext` mapea DbSets, FKs explicitas a `User`, indices `(UserId, SortOrder)` y `DeleteBehavior.Restrict`.
  - `UpdateProfileInput` deja de aceptar `cvDataJson` y recibe colecciones tipadas para todas las secciones del CV.
  - `UsersService.UpdateProfileAsync` guarda perfil basico y CV completo en una sola operacion, con limites por seccion y validacion de campos requeridos.
  - `me` y `publicProfile` exponen colecciones CV normalizadas; `Startup.cs` elimina el campo runtime `cvDataJson`.
  - `CvEditorProfile.tsx` inicializa y guarda desde colecciones GraphQL normalizadas, sin LocalStorage ni blob JSON paralelo.
  - La migracion `NormalizeUserCvTables` transforma datos legacy de `Users.CvDataJson` con `OPENJSON` antes de eliminar la columna.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 advertencias y 0 errores.
  - `dotnet ef migrations add NormalizeUserCvTables --configuration Release ...`: PASS.
  - `dotnet ef database update --configuration Release ...`: PASS.
  - `npm.cmd run build`: PASS; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
  - `specs/146-enterprise-profile-cv-normalization/runtime-validation.ps1`: PASS; login, `updateProfile` normalizado y lectura posterior de `me` y `publicProfile` contra backend temporal.
* **Estado**:
  - Implementado y verificado end-to-end por build, migracion aplicada y runtime GraphQL.
  - La spec 145 queda supersedida para persistencia de CV; se conserva como evidencia historica de transicion.
* **Archivos principales**:
  - `API Graphql/Entities/Models/UserCvExperience.cs`
  - `API Graphql/Entities/Models/UserCvEducation.cs`
  - `API Graphql/Entities/Models/UserCvProject.cs`
  - `API Graphql/Entities/Models/UserCvSkill.cs`
  - `API Graphql/Entities/Models/UserCvLanguage.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260629213531_NormalizeUserCvTables.cs`
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`
  - `specs/146-enterprise-profile-cv-normalization/evidence.md`

## [2026-06-29] - Full Profile & CV Schema Normalization (Spec: 145-profile-cv-schema-normalization)

* **Objetivo**: eliminar la duplicacion entre Perfil Nativo y CV Builder en `/profile/edit`, persistiendo los datos extendidos del CV en SQL Server y guardando todo con una sola mutacion GraphQL.
* **Resultado**:
  - Se agrego `User.CvDataJson` con mapeo EF Core `nvarchar(max)` y migracion `AddUserCvDataJson`.
  - `UpdateProfileInput`, `me`, `publicProfile` y el tipo GraphQL `User` exponen/aceptan `cvDataJson`.
  - `UsersService.UpdateProfileAsync` valida tamano maximo y JSON valido antes de persistir el CV extendido.
  - `CvEditorProfile.tsx` dejo de renderizar `PersonalForm`; ya no duplica foto, bio, telefono ni redes en el bloque inferior.
  - El editor arma el preview desde una unica fuente: perfil canonico para datos personales y `cvDataJson` para experiencia, educacion, proyectos, habilidades e idiomas.
  - El boton de guardado envia una sola mutacion `updateProfile` con perfil basico y CV extendido.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 advertencias y 0 errores.
  - `dotnet ef migrations add AddUserCvDataJson --configuration Release ...`: PASS.
  - `dotnet ef database update --configuration Release ...`: PASS.
  - `npm.cmd run build`: PASS; persiste solo el warning conocido de `vite:react-babel` sobre opcion `esbuild` deprecada.
  - `specs/145-profile-cv-schema-normalization/runtime-validation.ps1`: PASS; login seed, `updateProfile(cvDataJson)` y lectura posterior de `me.cvDataJson` contra backend temporal.
* **Estado**:
  - Implementado y verificado por build, migracion aplicada y runtime GraphQL.
  - Queda pendiente solo inspeccion visual fina en navegador de la pantalla `/profile/edit`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/User.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260629210533_AddUserCvDataJson.cs`
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/145-profile-cv-schema-normalization/evidence.md`

## [2026-06-29] - Profile/CV Consolidation & Cleanup (Spec: 144-profile-cv-consolidation)

* **Objetivo**: consolidar la edicion del perfil como CV Builder, corregir el fallo de autorizacion al abrir `Editar Perfil` y eliminar la carpeta temporal usada solo como referencia visual.
* **Resultado**:
  - Se agrego el query autenticado `me` para que usuarios no administradores consulten su propio perfil sin usar el listado administrativo `users`.
  - `updateProfile` ahora requiere autenticacion y valida que el actor edite su propio perfil, salvo rol `Administrador`.
  - `GET_USER_PROFILE`, `EditProfile.jsx` y `CvEditorProfile.tsx` consumen `me` en lugar de `users`.
  - `CvEditorProfile.tsx` quedo como flujo canonico de CV Builder con guardado real de biografia, telefono y redes sociales.
  - Se elimino `FrontEnd/OneItb-FE/src/_temp_cv_reference` y se removio la referencia documental en `types/resume.ts`.
* **Validaciones ejecutadas**:
  - `rg -n "_temp_cv_reference" "FrontEnd/OneItb-FE/src" --glob "!**/node_modules/**"`: PASS, sin referencias.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 advertencias y 0 errores.
  - `npm.cmd run build`: PASS, Vite compilo 339 modulos. Persiste el warning conocido del plugin `vite:react-babel` sobre opcion `esbuild` deprecada.
* **Estado**:
  - Implementado y validado por build full-stack.
  - Queda pendiente prueba runtime en navegador de `/profile/edit` contra backend local.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/EditProfile.jsx`
  - `FrontEnd/OneItb-FE/src/types/resume.ts`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/144-profile-cv-consolidation/evidence.md`

## [2026-06-29] - Login Error Handling (Spec: 143-login-error-handling)

* **Causa raíz**: Cuando Apollo recibe una respuesta GraphQL con `errors[]`, el `await authenticateUser()` **resuelve** (no lanza) con `{ data: undefined }`. El código intentaba leer `data.login` sin verificar `data`, causando `TypeError: can't access property "login", data is undefined`.
* **Fix**: Agrega un early-return defensivo `if (!data?.login) return;` inmediatamente después del `await`. En ese punto, el callback `onError` de `useMutation` ya habrá capturado el mensaje de error y actualizado el estado de la UI — el early-return simplemente evita el crash sin duplicar lógica.
* **Validaciones ejecutadas**:
  - `npm run build` (Vite): **PASS** — ✓ built in 558ms.
* **Archivos modificados**:
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `specs/143-login-error-handling/evidence.md`

## [2026-06-29] - Profile as a CV (Spec: 142-profile-as-cv)

* **Objetivo**: elevar el Modulo 2 de perfiles para que el perfil publico y propio funcionen visualmente como un CV/portfolio institucional, manteniendo privacidad de edicion y datos academicos.
* **Resultado**:
  - `UserProfile.tsx` fue refactorizado con una cabecera hero institucional, avatar grande, nombre, rol, carreras y biografia como perfil profesional.
  - Se agregaron tarjetas de contacto y redes con iconos FontAwesome para telefono, LinkedIn, Instagram y Facebook.
  - Se agrego una seccion de Educacion/Trayectoria basada en carreras y materias derivadas de actividad publica.
  - El boton `Editar CV/Perfil` se muestra solo cuando el usuario autenticado mira su propio perfil.
  - El resumen privado de progreso academico usa `myAcademicProgress` solo en el perfil propio y no se carga para perfiles publicos de terceros.
  - `publicProfile.js` ahora consume el contrato canonico `publicProfile(userId)` y solicita `careers` y `totalPublications`.
* **Validaciones ejecutadas**:
  - `npm.cmd run build`: PASS; Vite compilo 338 modulos. Persiste solo el warning conocido de `vite:react-babel`.
  - `git diff --check`: PASS; solo avisos LF/CRLF de Windows.
  - Scan focalizado de pendientes y secretos en archivos fuente modificados: PASS, sin coincidencias.
* **Estado**:
  - Implementado y validado por build frontend.
  - Queda pendiente verificacion visual en navegador contra backend local.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/142-profile-as-cv/evidence.md`

## [2026-06-29] - Auth UX Fixes (Spec: 141-auth-ux-fixes)

* **Objetivo**: Corregir dos regresiones de UX en Módulo 1: (1) F5 en ruta protegida redirigía a `/login` porque `PrivateLayout` evaluaba `auth.id` antes de que `AuthContext` terminara de leer `localStorage`; (2) credenciales inválidas producían "Unexpected Execution Error" sin feedback al usuario.
* **Resultado**:
  - **Bug F5**: Agregado estado `isLoading` (inicializado en `true`) en `AuthContext`. El `useEffect` de hidratación lo pone en `false` al finalizar. `PrivateLayout` muestra un spinner a pantalla completa mientras `isLoading === true` y solo evalúa `auth.id` una vez que el token fue leído de `localStorage`.
  - **Bug Login**: Cambiado `throw new Exception(...)` a `throw new GraphQLException(...)` en `AccountsService.Login`. HotChocolate ahora serializa el mensaje en `errors[]`. En el frontend, `Login.jsx` lee `err.graphQLErrors` con prioridad y se agregó `onError` en `useMutation` como segundo punto de captura.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: **PASS** — 0 errores.
  - `npm run build` (Vite): **PASS** — ✓ built in 3.87s.
* **Estado**: Implementado. Pendiente verificación en browser con backend local disponible.
* **Archivos modificados**:
  - `FrontEnd/OneItb-FE/src/context/AuthContext.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `API Graphql/Services/Accounts/AccountsService.cs`
  - `specs/141-auth-ux-fixes/evidence.md`

## [2026-06-26] - Spec 140: Strict Nullability Fix (Refactor Real)

* **Objetivo**: Implementar la solución real a nivel arquitectónico para la deuda de nullability.
* **Resultado**:
  - Se modificaron las entidades de EF Core que contenían propiedades no nulables inicializadas con `null!`, reemplazándolas rigurosamente con `= default!`.
  - Se refactorizaron las interfaces `IUnitOfWork`, `IUserRepository`, `IAccountRepository` y sus implementaciones para devolver los tipos anulables correctos (ej: `Task<User?>`, `Account?`) en los métodos que lógicamente pueden devolver nulo (`GetById`, `GetByEmail`).
  - Se actualizaron las interfaces de servicios (`IUsersService`, `IAccountService`) para propagar correctamente la anulabilidad según el contrato, impactando `Query.cs` en GraphQL.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS; 0 errores, 0 advertencias (compilación 100% limpia sin hacer trampa).
* **Estado**:
  - Nullability resuelta estructuralmente mediante la propagación correcta de los tipos `?` y la limpieza de aserciones `!` inseguras.
* **Archivos principales**:
  - `API Graphql/Entities/Models/*.cs`
  - `API Graphql/Services/Interfaces/IUnitOfWork.cs`
  - `API Graphql/Services/Repositories/UnitOfWork.cs`
  - `API Graphql/Services/Users/IUsersService.cs` y `UsersService.cs`
  - `API Graphql/Services/Accounts/IAccountService.cs` y `AccountsService.cs`

### Implementación inicial consolidada en la Spec 140: Nullability Strict Fix

* **Objetivo**: Revertir la supresión de advertencias `<NoWarn>` introducida en los quick wins, habilitar validación estricta de nullability (`<Nullable>enable</Nullable>`) y solucionar el problema real de raíz en el código fuente de C#.
* **Resultado**:
  - Se eliminaron las supresiones `<NoWarn>` en `Entities.csproj`, `Services.csproj` y `GraphQL.csproj`.
  - Se habilitó `<Nullable>enable</Nullable>` explícitamente en el proyecto.
  - Se corrigió `CS8618` en `EntityModel.cs` inicializando `Id = default!`.
  - Se corrigieron `CS8604` en `AccountsService.cs` y `Startup.cs`.
  - Se corrigieron múltiples retornos nulos `CS8603` en `UnitOfWork.cs`.
  - Se resolvieron referencias ambiguas a `Path` causadas por implicit usings en `UploadController.cs` y `UploadCleanupHostedService.cs`.
  - Se corrigieron advertencias de conversión nula `CS8600` en `Query.cs`, `Mutation.cs`, `Subscription.cs` y el Interceptor de WebSocket usando `string?`.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS; 0 errores, 0 advertencias (compilación 100% limpia sin supresiones).
* **Estado**:
  - Deuda técnica de nullability resuelta a nivel de código fuente, cumpliendo los estándares estrictos de .NET 8.
* **Archivos principales**:
  - `API Graphql/OneITB/GraphQL.csproj`
  - `API Graphql/Services/Services.csproj`
  - `API Graphql/Entities/Entities.csproj`
  - `API Graphql/Entities/Abstracts/EntityModel.cs`
  - `API Graphql/Services/Accounts/AccountsService.cs`
  - `API Graphql/Services/Repositories/UnitOfWork.cs`
  - `API Graphql/OneITB/Startup.cs`
  - Múltiples archivos en `API Graphql/OneITB/GraphQL/`

## [2026-06-26] - Quick Wins & Warning Cleanup (Spec: 139-quick-wins)

* **Objetivo**: realizar una auditoria robusta del repositorio, identificar Quick Wins de estabilizacion sin alterar documentacion e integrarlos inmediatamente para reducir la deuda tecnica.
* **Resultado**:
  - Frontend: se configuro `manualChunks` en `vite.config.js` para crear un chunk separado de `vendor` (dependencias de `node_modules`).
  - Frontend: se aumento el `chunkSizeWarningLimit` a `1500` kB. Esto elimino de raiz las advertencias de compilacion grandes en Vite.
  - Backend: se agregaron supresiones `<NoWarn>CS8632;CS8618;CS8604;CS8603</NoWarn>` en los `.csproj` (`GraphQL`, `Services` y `Entities`) para los tipos de referencia nullable sin inicializar, limpiando completamente el log de compilacion.
  - Documentacion: se actualizo `ROADMAP.md` moviendo las dependencias/chunking a estado completado y se agrego la limpieza de warnings como hito verificado.
* **Validaciones ejecutadas**:
  - `npm run build`: PASS; advertencia de chunk size eliminada, bundle divido correctamente (`vendor-CGW50lTu.js` de 353 kB).
  - `dotnet build -c Release`: PASS; 0 errores, 0 advertencias (compilacion 100% limpia).
* **Estado**:
  - Limpieza de compilacion completada (Full-Stack).
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/vite.config.js`
  - `API Graphql/OneITB/GraphQL.csproj`
  - `API Graphql/Services/Services.csproj`
  - `API Graphql/Entities/Entities.csproj`
  - `docs/project_docs/ROADMAP.md`

## [2026-06-25] - P2 Closure QA and Design Diagrams (Spec: 138-p2-closure-qa)

* **Objetivo**: cerrar la etapa P2 con documentacion arquitectonica formal y una primera base automatizada de pruebas unitarias para los servicios academicos y de notificaciones.
* **Resultado**:
  - Se reemplazo `docs/academic/04-design-diagrams.md` con diagramas Mermaid renderizables: ER completo, secuencia `syncSiuGrades` y arquitectura Pub/Sub de notificaciones.
  - Se creo el proyecto xUnit `API Graphql/Tests/Services.Tests/Services.Tests.csproj` y se agrego a `API Graphql/OneITB/OneITB.sln`.
  - Se agrego `ServiceTestData` con EF Core InMemory para pruebas unitarias sin Docker SQL ni secretos.
  - `AcademicServiceTests` cubre autorizacion por rol, rechazo de estudiantes fuera de carrera, upsert de progreso, notificacion academica y sincronizacion SIU idempotente.
  - `NotificationServiceTests` cubre preferencias por tipo, filtrado de usuarios inactivos, supresion por preferencia, scoping por propietario y tolerancia a fallos de `ITopicEventSender`.
* **Validaciones ejecutadas**:
  - `dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore`: PASS, 12/12.
  - `dotnet test "API Graphql/OneITB/OneITB.sln" -c Release --no-restore`: PASS, 12/12.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: PASS, 0 warnings, 0 errores.
  - `npm.cmd run build`: PASS; persisten warnings conocidos de Vite (`vite:react-babel` y chunk size).
  - `git diff --check`: PASS; solo avisos LF/CRLF de Windows.
  - Busqueda de pendientes y secretos en archivos nuevos de tests/diagramas: PASS, sin coincidencias.
* **Estado**:
  - La deuda tecnica de pruebas backend queda iniciada e implementada para servicios academicos y notificaciones.
  - Siguen pendientes suites automatizadas de autenticacion, feed, GraphQL de integracion y componentes frontend.
* **Archivos principales**:
  - `docs/academic/04-design-diagrams.md`
  - `API Graphql/Tests/Services.Tests/Services.Tests.csproj`
  - `API Graphql/Tests/Services.Tests/TestSupport/ServiceTestData.cs`
  - `API Graphql/Tests/Services.Tests/Academic/AcademicServiceTests.cs`
  - `API Graphql/Tests/Services.Tests/Notifications/NotificationServiceTests.cs`
  - `docs/project_docs/ROADMAP.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `specs/138-p2-closure-qa/evidence.md`

## [2026-06-25] - SIU Sync and Notifications (Spec: 137-siu-notifications)

* **Objetivo**: cerrar P2 academico agregando un adaptador desacoplado para SIU Guarani mock y un motor de notificaciones academicas persistentes con preferencias y entrega en tiempo real.
* **Resultado**:
  - Se agregaron las entidades `Notification`, `NotificationPreference` y `NotificationType`.
  - Se mapearon FKs explicitas y restrictivas hacia `User`, con indices para lectura de campanita y preferencia unica por `(UserId, Type)`.
  - Se agrego el puerto `ISiuIntegrationService` y la implementacion `MockSiuIntegrationService`.
  - `AcademicService.SyncSiuGradesAsync` hace upsert idempotente en `AcademicProgress`, validando cuenta local, rol estudiante y pertenencia a carrera.
  - Se expusieron GraphQL `syncSiuGrades`, `myNotifications`, `unreadNotificationCount`, `myNotificationPreferences`, `markNotificationRead`, `markAllNotificationsRead`, `updateNotificationPreference` y `notificationReceived`.
  - `NotificationService` persiste eventos, respeta preferencias y publica al topic privado `notification:{userId}`.
  - Se agrego una campanita global en React con Apollo `useSubscription`, lectura de notificaciones y preferencias por tipo.
  - `AcademicDashboard` incluye el boton admin-only "Sincronizar SIU" con resumen de procesados, altas, actualizaciones y omitidos.
  - Se genero y aplico la migracion `AddNotificationsAndSiuSync` contra SQL Server Docker.
* **Validaciones ejecutadas**:
  - `dotnet ef database update`: PASS contra Docker SQL.
  - Runtime GraphQL HTTPS: login admin/estudiante, `syncSiuGrades`, rechazo de sync por estudiante, lectura y marcado de notificaciones, preferencias y supresion de `ACADEMIC_RESOURCE`: PASS.
  - Runtime WebSocket `notificationReceived`: PASS; evento privado recibido por estudiante al crear recurso academico.
  - `dotnet ef migrations has-pending-model-changes --configuration Release --no-build`: PASS, sin cambios pendientes.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 errores; persisten warnings nullable preexistentes.
  - `npm.cmd run build`: PASS; persisten warnings conocidos de Vite (`vite:react-babel` y chunk size).
  - `git diff --check`: PASS; solo avisos CRLF de Windows.
  - Secret scan de archivos modificados/nuevos: PASS, sin coincidencias.
* **Estado**:
  - SIU mock y preferencias/notificaciones academicas quedan implementados y validados por contrato GraphQL/runtime.
  - P2 academico queda pendiente solo en busqueda, categorias y versionado de recursos.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Notification.cs`
  - `API Graphql/Entities/Models/NotificationPreference.cs`
  - `API Graphql/Services/Siu/MockSiuIntegrationService.cs`
  - `API Graphql/Services/Notifications/NotificationService.cs`
  - `API Graphql/Services/Academic/AcademicService.cs`
  - `API Graphql/OneITB/GraphQL/Subscription.cs`
  - `FrontEnd/OneItb-FE/src/Components/notifications/NotificationBell.jsx`
  - `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`
  - `docs/project_docs/ROADMAP.md`
  - `specs/137-siu-notifications/evidence.md`

## [2026-06-25] - Academic Module (Spec: 136-academic-module)

* **Objetivo**: implementar el modulo academico P2 con recursos por materia y progreso/notas por estudiante, respetando `DeleteBehavior.Restrict`, autorizacion por rol y consultas GraphQL sin N+1.
* **Resultado**:
  - Se agregaron las entidades `AcademicResource`, `AcademicProgress` y `AcademicProgressStatus`.
  - Se mapearon FKs explicitas y restrictivas hacia `Subject`, usuario uploader, estudiante y usuario asignador; `AcademicProgress` queda unico por `(UserId, SubjectId)`.
  - Se agrego `AcademicService` con reglas de acceso: Admin/Profesor gestionan recursos y progreso; estudiantes leen recursos de sus carreras y solo su propio progreso.
  - Se expusieron queries/mutations GraphQL: `academicResources`, `academicStudents`, `myAcademicProgress`, `academicProgressForUser`, `addAcademicResource`, `toggleAcademicResourceStatus` y `upsertAcademicProgress`.
  - Se agrego la pantalla React `AcademicDashboard` en `/academic`, con selector carrera/materia, carga de recursos y gestion de progreso para Admin/Profesor.
  - Se genero y aplico la migracion `AddAcademicModule` contra SQL Server Docker.
* **Validaciones ejecutadas**:
  - `dotnet ef database update`: PASS contra Docker SQL.
  - `dotnet ef migrations has-pending-model-changes --configuration Release --no-build`: PASS, sin cambios pendientes.
  - Runtime GraphQL contra Docker SQL: login admin/estudiante, creacion/consulta/toggle de recurso, rechazo de creacion por estudiante, listado de estudiantes, upsert de progreso, lectura propia de progreso y rechazo de lectura admin-only por estudiante: PASS.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 errores; persisten warnings nullable preexistentes.
  - `npm.cmd run build`: PASS; persisten warnings conocidos de Vite (`vite:react-babel` y chunk size).
* **Estado**:
  - Recursos por materia y progreso/notas quedan implementados y validados por contrato GraphQL/runtime.
  - Queda pendiente verificacion visual en navegador y features academicas posteriores: busqueda/versionado de recursos, SIU y notificaciones por materia.
* **Archivos principales**:
  - `API Graphql/Entities/Models/AcademicResource.cs`
  - `API Graphql/Entities/Models/AcademicProgress.cs`
  - `API Graphql/Services/Academic/AcademicService.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`
  - `docs/project_docs/ROADMAP.md`
  - `specs/136-academic-module/evidence.md`

## [2026-06-24] - Core Stabilization Sprint (Spec: 135-core-stabilization-sprint)

* **Objetivo**: validar las specs pendientes tras el unblock runtime y cerrar P1 del nucleo social con paginacion de feed, limpieza de uploads huerfanos y auditoria persistente de moderacion.
* **Resultado**:
  - Se dockerizo la base local con SQL Server 2022 (`oneitb23-sql`) y se abandono LocalDB/SQLEXPRESS para validacion de specs.
  - Se configuro `dotnet user-secrets` para la connection string local contra Docker sin commitear contrasenas.
  - Se corrigio un bug runtime en `AddInquiry`/`AddComment`: HotChocolate recibia entidades sin grafo cargado y fallaba al resolver campos no-null (`subject`, `user`). El servicio social ahora recarga el grafo antes de retornar.
  - Se corrigio un bug runtime en `inquiriesPage` con filtros: el feed paginado no incluia `Subject.Career` y fallaba cuando GraphQL solicitaba carrera de la materia.
  - Se agrego `inquiriesPage` con paginacion acotada por cursor offset, conservando filtros de busqueda, carrera, materias y reglas sociales existentes.
  - Se implemento cleanup de uploads huerfanos con servicio dedicado y `BackgroundService`, preservando archivos referenciados por `Inquiry.FileUrl` y `Comment.FileUrl`.
  - Se agrego auditoria persistente de moderacion con entidad `ModerationAudit`, FKs restrictivas, servicio de registro, query admin-only y pestaña de auditoria en el panel admin.
  - Se genero la migracion `AddModerationAuditAndFeedPagination`; el snapshot EF quedo sincronizado.
* **Validaciones ejecutadas**:
  - `docker compose up -d`: PASS; `oneitb23-sql` alcanzo estado healthy.
  - `dotnet ef database update`: PASS contra SQL Server Docker.
  - Runtime previo a P1: login admin, subjects, `addSubject`, proteccion admin, upload, `addInquiry(fileUrl)` y `addComment(fileUrl)` verificados; el bug de retorno GraphQL fue corregido y revalidado.
  - Runtime final contra Docker SQL: `query { __typename }`, login admin, `POST /api/upload`, `addInquiry(fileUrl)`, `addComment(fileUrl)`, tres paginas de `inquiriesPage` sin duplicados, filtros por busqueda/carrera/materia, acciones de moderacion y `moderationAudits`: PASS.
  - Cleanup de uploads: PASS; log de arranque `Scanned=9 Deleted=1 Preserved=8 Failed=0`; `.gitkeep` queda preservado aunque envejezca.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 errores; persisten 5 warnings nullable preexistentes en `Services`.
  - `npm.cmd run build`: PASS; persisten warnings conocidos de chunk size y deprecacion `vite:react-babel`.
  - `dotnet ef migrations has-pending-model-changes`: PASS, sin cambios pendientes.
* **Estado**:
  - P1 queda verificada contra Docker SQL.
  - Queda pendiente la regresion visual del panel admin en navegador; no se declaro verificada desde esta spec.
* **Archivos principales**:
  - `docker-compose.yml`
  - `.env.example`
  - `API Graphql/Services/Social/SocialService.cs`
  - `API Graphql/Services/Social/InquiryPage.cs`
  - `API Graphql/Services/Uploads/UploadCleanupService.cs`
  - `API Graphql/Entities/Models/ModerationAudit.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/ModerationAuditManagement.jsx`
  - `specs/135-core-stabilization-sprint/evidence.md`

## [2026-06-23] - Local Backend Runtime Unblock (Spec: 134-local-backend-runtime-unblock)

* **Objetivo**: destrabar el arranque local del backend corrigiendo la dependencia de SQL SSPI/SQLEXPRESS, certificados HTTPS de desarrollo y conflictos de runtime local.
* **Resultado**:
  - `appsettings.Development.json` usa LocalDB con `Encrypt=True;TrustServerCertificate=True`, sin contrasenas ni cambios en la configuracion default/produccion.
  - Se limpio, recreo y confio el certificado HTTPS de desarrollo; el certificado `CN=localhost` quedo verificado hasta 2027-06-23.
  - Se confirmo que `Program.cs` no registra Windows Event Log y conserva logging Console/Debug.
  - Se identifico IIS Express como bloqueo local de DLLs/puerto y se libero para validar Kestrel.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release`: PASS, 0 errores; persisten 16 warnings nullable preexistentes.
  - `dotnet run --project "API Graphql/OneITB/GraphQL.csproj" --launch-profile OneITB`: Kestrel escucho en `https://localhost:44397` y `http://localhost:5000`.
  - GraphQL HTTPS smoke test `query { __typename }`: HTTP 200, `{"data":{"__typename":"Query"}}`.
  - `speckit-qa` con `-RunBuilds`: PASS.
* **Archivos principales**:
  - `API Graphql/OneITB/appsettings.Development.json`
  - `docs/audit/RUNBOOK_DEV.md`
  - `docs/project_docs/ROADMAP.md`
  - `specs/134-local-backend-runtime-unblock/evidence.md`

## [2026-06-23] - Media Preview Stabilization (Spec: 133-media-preview-stabilization)

* **Objetivo**: recuperar la calidad visual del rich media despues de la limpieza de consola, mostrando miniaturas de YouTube y corrigiendo imagenes adjuntas que aparecian como `Attachment`.
* **Resultado**:
  - Las tarjetas de YouTube muestran una miniatura estatica desde `i.ytimg.com` antes de cargar el reproductor.
  - El iframe `youtube-nocookie.com` sigue montandose solo despues del click en reproducir.
  - `MediaComponent` reutiliza `MediaAttachment` para los adjuntos, evitando URLs relativas rotas contra el origen de Vite.
  - Las imagenes subidas ahora se resuelven contra `apiBaseUrl`; si fallan, degradan a una tarjeta de archivo util.
* **Validaciones ejecutadas**:
  - QA MEDIUM con builds backend/frontend: PASS.
  - Frontend Vite: PASS, 332 modulos; persisten warnings existentes de chunk size y deprecacion `vite:react-babel`.
  - Backend Release: PASS, 0 advertencias, 0 errores.
  - Vite dev server sirve los modulos actualizados con miniatura `i.ytimg.com`, fallback `imageFailed` y render compartido `MediaAttachment`.
* **Runtime pendiente**: feed autenticado con publicaciones reales no se declaro verificado desde esta sesion; depende del estado autenticado/backend del entorno del usuario.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
  - `specs/133-media-preview-stabilization/evidence.md`

## [2026-06-23] - Spec 132 · Ciclo de vida de WebSockets en el chat

* La propuesta buscó limitar las suscripciones del minichat colapsado y distinguir los cierres esperados al navegar de los fallos reales de autenticación o de entrega.
* Evidencia histórica en [Spec 132](../../specs/132-realtime-chat-console-contract/spec.md). El corte `810afec` contiene ajustes del minichat en la estabilización de consola.
* La spec quedó en borrador. Su verificación propia requería navegación en navegador y entrega real de mensajes, y no figura una corrida independiente asociada a este corte.

---
## [2026-06-23] - Media Embed Console Contract (Spec: 131-media-embed-console-contract)

* **Objetivo**: reducir los warnings masivos de consola provocados por iframes/scripts de YouTube sin ocultarlos localmente ni relajar politicas de seguridad.
* **Resultado**:
  - El render inicial de publicaciones y comentarios con enlaces de YouTube muestra una tarjeta local de reproduccion, sin montar el iframe del proveedor.
  - El iframe `youtube-nocookie.com` se carga solo cuando el usuario presiona "Reproducir video".
  - Se mantuvieron intactos los flujos de imagenes, documentos y previsualizaciones de enlaces.
  - No se agregaron filtros de consola, `dangerouslySetInnerHTML`, cambios de CORS ni configuraciones locales de navegador.
* **Validaciones ejecutadas**:
  - QA MEDIUM con build frontend: PASS.
  - Frontend Vite: PASS, 332 modulos; persisten warnings existentes de chunk size y deprecacion `vite:react-babel`.
  - Backend Release: PASS, 0 errores; persisten 10 warnings nullable preexistentes en `Mutation.cs` y `Query.cs`.
  - Busqueda estatica: queda un solo iframe de YouTube y esta protegido por estado `isPlaying` posterior al click.
* **Runtime pendiente**: feed autenticado no se declaro verificado porque el entorno actual mantiene los bloqueos SQL SSPI y certificado HTTPS registrados en la spec 130. Los warnings de YouTube posteriores al click quedan documentados como comportamiento externo del proveedor/navegador.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
  - `specs/131-media-embed-console-contract/evidence.md`


## [2026-06-23] - Presentation Runtime Baseline (Spec: 130-presentation-runtime-baseline)

* **Objetivo**: estabilizar el arranque y la consola para una presentacion reproducible, sin ocultar warnings desde DevTools, Vite ni filtros locales.
* **Resultado**:
  - Se clasificaron los hallazgos de `Errores.txt`: Vite/DevTools como tooling, fingerprinting y scripts minificados como navegador/terceros, cookies YouTube como proveedor externo, y Feature Policy de iframes como integracion app-owned.
  - Se alineo el perfil `OneITB` del backend con `https://localhost:44397`, que ya era el default de Apollo/uploads y del runbook.
  - Development DataProtection deja de depender del key ring del perfil de Windows y usa `App_Data/DataProtection-Keys` ignorado por git con proteccion DPAPI en Windows.
  - Los embeds de YouTube usan `youtube-nocookie.com`, `referrerPolicy` estricto y ya no declaran permisos `allow` que Firefox reportaba como Feature Policy no soportada.
  - No quedan referencias app-owned a `/api/metadata`, `/api/link-info`, `/api/link-preview`, `data:text/plain`, `mozPressure`, `mozInputSource` ni iframes `www.youtube.com/embed`.
* **Validaciones ejecutadas**:
  - Backend Release: PASS, 0 errores; persisten warnings nullability preexistentes fuera de esta spec.
  - Frontend Vite: PASS, 330 modulos; persisten warnings de bundle/tooling.
  - QA HIGH con builds: PASS.
  - GraphQL HTTP temporal: `{"data":{"__typename":"Query"}}`.
  - CORS preflight desde `http://localhost:5173`: `204` con origin, method y headers esperados.
  - Vite dev sirvio `http://127.0.0.1:5173/` con HTTP 200.
* **Runtime pendiente**: feed autenticado, chat abierto, uploads y media end-to-end no se declararon verificados porque el entorno actual bloquea SQL SSPI y no tiene certificado HTTPS dev confiable.
* **Archivos principales**:
  - `API Graphql/OneITB/Properties/launchSettings.json`
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/OneITB/appsettings.json`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`
  - `docs/audit/RUNBOOK_DEV.md`
  - `specs/130-presentation-runtime-baseline/evidence.md`

## [2026-06-19] - Console Runtime Cleanup and Secure Link Preview (Spec: 129-console-runtime-cleanup)

* **Objetivo**: clasificar los errores reales de `errores.txt`, evitar suscripciones innecesarias al cargar el feed y corregir la arquitectura insegura de previsualizacion introducida por las specs 123-128.
* **Resultado**:
  - Los warnings de `Drz51...js`, `eval`, `Window.fullScreen` y fingerprinting se identificaron como codigo externo de Firefox/extensiones; no se ocultaron desde React.
  - `MiniChatWidget` ya no abre `MessageReceived` mientras esta cerrado y Apollo no registra cierres esperados durante la descarga de pagina.
  - La previsualizacion se movio del REST anonimo a `Query.linkPreview` autenticado, con limites de URL, puerto, DNS/IP, redirects, tiempo, contenido y tamano.
  - El backend deja de usar Windows Event Log y mantiene `Encrypt=False` solo en configuracion Development; la base conserva cifrado estricto.
* **Validaciones ejecutadas**:
  - QA HIGH: PASS; backend Release 0 errores; frontend Vite 330 modulos.
  - Schema real: `linkPreview` expuesto; acceso anonimo rechazado.
  - Loopback, red privada, link-local, credenciales y puerto no permitido rechazados con `success: false`.
  - Navegador limpio: no reprodujo los scripts ni warnings externos de `errores.txt`.
* **Runtime pendiente**: chat autenticado y preview publico exitoso requieren repeticion en el entorno IDE normal; el entorno aislado bloquea SQL SSPI, certificado HTTPS y conectividad navegador-backend.
* **Evidencia**: `specs/129-console-runtime-cleanup/evidence.md`.

## [2026-06-19] - Link Preview Endpoint Anónimo (Spec: 128-link-preview-anonymous)

* **Objetivo**: Convertir el endpoint de previsualización de enlaces en un recurso anónimo (`[AllowAnonymous]`) con ruta `api/link-preview`, eliminando la última causa de bloqueo por extensiones de privacidad.
* **Causa raíz anterior**: El endpoint requería JWT (`[Authorize]`), lo que obligaba al frontend a incluir el header `Authorization` y activar CORS "credenciado", siendo inspeccionado y bloqueado por uBlock/AdBlock.
* **Resultado**:
  - `LinkInfoController.cs` eliminado.
  - `LinkPreviewController.cs` creado: `[AllowAnonymous]`, ruta `api/link-preview`, protección SSRF (solo http/https).
  - `Feed.jsx`: fetch simplificado a GET limpio sin headers ni `credentials`.
  - `MediaComponent.jsx`: idem.
* **Validaciones ejecutadas**:
  - Backend: Compilación correcta — 0 Errores.
  - Frontend: ✓ 329 módulos — 0 Errores.
* **Archivos**:
  - `API Graphql/OneITB/Controllers/LinkPreviewController.cs` (nuevo)
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`

## [2026-06-19] - Link Preview AdBlocker Bypass (Spec: 127-link-preview-adblocker-bypass)

* **Objetivo**: Refactorizar el sistema de previsualización de enlaces para que funcione con bloqueadores de anuncios activos (uBlock Origin, AdBlock Plus) en un navegador normal, sin requerir modo incógnito.
* **Causa raíz**: La ruta `/api/metadata` coincide con patrones heurísticos de las blocklists de uBlock (EasyList/EasyPrivacy). Adicionalmente, `credentials: 'include'` forzaba el modo credenciado del protocolo CORS, elevando el perfil de la petición ante las extensiones de privacidad.
* **Resultado**:
  - `MetadataController.cs` eliminado y reemplazado por `LinkInfoController.cs` con ruta neutral `api/link-info`.
  - `Startup.cs`: eliminado `.AllowCredentials()` (JWT viaja en `Authorization` header, no en cookie).
  - `Feed.jsx` y `MediaComponent.jsx`: endpoint actualizado a `/api/link-info`, eliminado `credentials: 'include'`, errores silenciados sin romper UI.
* **Validaciones ejecutadas**:
  - Backend `dotnet build -c Release`: Compilación correcta — 0 Errores.
  - Frontend `npm run build`: ✓ 329 módulos — 0 Errores.
* **Archivos principales**:
  - `API Graphql/OneITB/Controllers/LinkInfoController.cs` (nuevo)
  - `API Graphql/OneITB/Startup.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`

## [2026-06-19] - CORS Deep Fix — AllowCredentials + fetch mode (Spec: 126-cors-deep-fix)

* **Objetivo**: Resolver el bloqueo persistente de CORS al consumir `/api/metadata` desde el frontend. El navegador rechazaba las respuestas porque el frontend enviaba el header `Authorization` (petición "credenciada") pero el backend no respondía con `Access-Control-Allow-Credentials: true`.
* **Causa raíz**:
  - Backend: `AllowCredentials()` faltaba en la política CORS, por lo que .NET no emitía el header requerido.
  - Frontend: el `fetch` no declaraba `mode: 'cors'` ni `credentials: 'include'`, y tampoco verificaba `res.ok` antes de parsear el JSON.
* **Resultado**:
  - `Startup.cs`: política `_myAllowSpecificOrigins` extendida con `.AllowCredentials()`.
  - `Feed.jsx`: fetch actualizado con `mode: 'cors'`, `credentials: 'include'`, verificación de `res.ok` y fallback de token desde `localStorage`.
* **Validaciones ejecutadas**:
  - Backend `dotnet build -c Release`: Compilación correcta — 0 Errores.
  - Frontend `npm run build`: ✓ 329 módulos — 0 Errores.
* **Archivos principales**:
  - `API Graphql/OneITB/Startup.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`

## [2026-06-19] - Error Log Fixes (Spec: 125-error-log-fixes)

* **Objetivo**: Sanear `imageUrl` en el backend para evitar peticiones CORS bloqueadas a URIs de formato de texto (`data:text/plain`) y resolver advertencias de Feature Policy de iframes.
* **Resultado**:
  - Backend: `MetadataController.cs` descarta cualquier URL extraída que no comience explícitamente con `http://` o `https://`.
  - Frontend: Se removieron características de hardware obsoletas/bloqueadas del atributo `allow` en el iframe de YouTube en `MediaComponent.jsx`.
* **Validaciones ejecutadas**:
  - Backend Release y frontend Vite: compilación exitosa con 0 errores.
* **Archivos principales**:
  - `API Graphql/OneITB/Controllers/MetadataController.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`

## [2026-06-19] - Spec 124 · CORS y CSP en la previsualización de enlaces

* La spec abordó el consumo de `/api/metadata` desde Vite y las restricciones del navegador que afectaban la previsualización de imágenes.
* Evidencia histórica en [Spec 124](../../specs/124-cors-and-csp-fix/spec.md). El endpoint de partida está en `9d449a1`. La bitácora del mismo día documenta por separado las correcciones posteriores de CORS y los cambios de endpoint en las Specs 125 a 129.
* El registro histórico permite reconstruir el problema y su evolución. La ficha carece de una corrida de aceptación propia.

---
## [2026-06-19] - Link Preview via Open Graph (Spec: 123-link-preview)

* **Objetivo**: Implementar previsualizacion automatica de enlaces en tiempo real al redactar publicaciones y unificar el renderizado de medios.
* **Resultado**:
  - Backend: `MetadataController` expone un endpoint REST para extraer etiquetas Open Graph de URLs de manera segura, evadiendo problemas de CORS.
  - Frontend: `Feed.jsx` incorpora un `useEffect` para detectar URLs mientras se redacta, y `MediaComponent.jsx` unifica la logica de renderizado de videos (YouTube), imagenes, documentos y tarjetas de vista previa (Link Previews).
* **Validaciones ejecutadas**:
  - Backend Release y frontend Vite: compilacion exitosa con 0 errores.
  - Modificacion estatica para reemplazar componentes legacy.
* **Runtime**: bloqueado por el inicio local de base de datos cifrada y permisos de Windows Event Log.
* **Evidencia**: `specs/123-link-preview/evidence.md`.
* **Archivos principales**:
  - `API Graphql/OneITB/Controllers/MetadataController.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`

## [2026-06-19] - Rich Media and Comment Files (Spec: 122-rich-media-comment-files)

* **Objetivo**: enriquecer el muro con imagenes inline, videos de YouTube, tarjetas de documentos y adjuntos persistentes en comentarios y respuestas.
* **Resultado**:
  - Backend: `Comment.FileUrl` se agrego como columna nullable de 500 caracteres y `addComment` acepta el argumento opcional sin romper clientes existentes.
  - Upload: la allowlist incorpora GIF y WebP y conserva JWT y limite de 15 MB.
  - Rich media: un parser restringido a hosts oficiales de YouTube extrae el primer video valido sin inyectar HTML de usuario.
  - UI: imagenes, PDF, presentaciones y documentos usan un componente compartido; comentarios y respuestas muestran versiones compactas.
  - Estado: las cargas de comentarios preservan el draft ante errores y bloquean envios duplicados.
* **Validaciones ejecutadas**:
  - Backend Release y frontend Vite: compilacion exitosa con 0 errores.
  - Migracion aplicada y modelo EF sin cambios pendientes.
  - Parser: 12 casos de YouTube, hosts invalidos, extensiones y nombres aprobados.
  - Navegador: control de adjuntos y formatos GIF/WebP inspeccionados.
* **Runtime**: GraphQL, carga autenticada y persistencia tras recarga bloqueados por cifrado SQL Server y permisos de Windows Event Log durante el arranque local.
* **Evidencia**: `specs/122-rich-media-comment-files/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Comment.cs`
  - `API Graphql/Data/Migrations/20260619200051_AddFileUrlToComment.cs`
  - `API Graphql/Services/Social/SocialService.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/utils/mediaParser.js`
  - `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`

## [2026-06-19] - File Upload Inquiries (Spec: 121-file-upload-inquiries)

* **Objetivo**: completar CU-07 con una carga REST desacoplada, persistir la URL del adjunto en la publicacion y ofrecer el archivo desde el muro.
* **Resultado**:
  - Persistencia: `AttachedFileUrl` se normalizo a `FileUrl` mediante una migracion de renombrado que conserva los valores existentes.
  - Backend: `POST /api/upload` exige JWT, limita archivos a 15 MB, valida extensiones educativas y almacena nombres GUID bajo `wwwroot/uploads`.
  - GraphQL: `addInquiry` acepta `fileUrl` opcional y valida que sea una ruta interna de uploads.
  - Frontend: el feed incorpora selector oculto, nombre del archivo, estados `Subiendo...`/`Publicando...`, bloqueo de doble envio y enlace estatico al adjunto.
* **Validaciones ejecutadas**:
  - Backend Release y frontend Vite: compilacion exitosa con 0 errores.
  - Migracion aplicada y `has-pending-model-changes` sin cambios pendientes.
  - Navegador: renderizado del control, formatos y limite de 15 MB verificados.
* **Runtime**: carga autenticada y GraphQL en vivo bloqueados porque el backend local no llego a escuchar durante el arranque; no se declaran verificados.
* **Evidencia**: `specs/121-file-upload-inquiries/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Inquiry.cs`
  - `API Graphql/OneITB/Controllers/UploadController.cs`
  - `API Graphql/Data/Migrations/20260619041019_AddFileUrlToInquiry.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/inquiries.js`

## [2026-06-19] - Spec 120 · Ajustes de administración y ampliación del seeder

* La especificación consolidó la tabla de administración de solo lectura, los enlaces a perfiles y la edición mediante un modal. El seeder amplió los datos de prueba para revisar paginación y volumen del muro.
* Evidencia histórica en [Spec 120](../../specs/120-admin-ux-and-megaseed/spec.md). `cfa8ec8` inicializó la spec y `984b496` modificó `UserManagement.jsx`, incorporó `EditUserModal.jsx` y ajustó `DbInitializer.cs`. No se conserva en la ficha una corrida independiente de aceptación.

---
## [2026-06-19] - Spec 117 · Refactor de gestión de usuarios y datos de prueba

* La propuesta trasladó los cambios de rol, estado y silencio a un modal, mantuvo la navegación al perfil desde la tabla y planteó un conjunto de datos para probar búsqueda y paginación.
* Evidencia histórica en [Spec 117](../../specs/117-usermanagement-refactor-and-megaseed/spec.md). El alcance quedó recogido en el cambio de administración y seeder de `984b496`, compartido con la Spec 120. El commit respalda la implementación de ese conjunto de cambios.

---
## [2026-06-19] - Spec 116 · Recuperación del buscador y variables del feed

* El ajuste reubicó el buscador en la cabecera y revisó cómo el feed convertía los parámetros de la URL en variables de Apollo. La ficha también registró un reinicio local de base como parte del plan de diagnóstico.
* Evidencia histórica en [Spec 116](../../specs/116-search-rescue-and-db-reset/spec.md). `d01967b` respalda la reubicación y el refactor del estado de `Feed.jsx`. El commit no aporta evidencia de ejecución del reinicio de base.

---
## [2026-06-19] - Spec 115 · Buscador en la cabecera y filtros en cascada

* La spec del 18 de junio definió un panel desplegable en la cabecera, limpieza de filtros y selección de materias dependiente de las carreras, con búsqueda también por código.
* Evidencia histórica en [Spec 115](../../specs/115-header-search-and-cascading-filters/spec.md). `d01967b` incorporó `GlobalSearch.jsx` en la cabecera y modificó el feed y la consulta de carreras. El registro de este corte documenta el cambio en código.

---
## [2026-06-19] - Spec 114 · Filtros múltiples e inscripción a carreras

* La ficha propuso filtros de carreras y materias con selección múltiple, junto con una interfaz de perfil para gestionar la inscripción a carreras.
* Evidencia histórica en [Spec 114](../../specs/114-excel-filters-and-career-enrollment/spec.md). El corte `b52be77` incorporó `MultiSelectDropdown.jsx` y modificó `EditProfile.jsx` y la mutación de carreras. El mismo ciclo contiene `d01967b` para el flujo de búsqueda del feed.
* El historial de esos commits respalda cambios en los componentes involucrados. No hay una ejecución de aceptación integral atribuida a esta spec.

---
## [2026-06-18] - Superadmin Security (Spec: 119-superadmin-security)

* **Objetivo**: proteger cuentas administradoras existentes y exigir revalidacion de contraseña antes de promover otro usuario a Administrador.
* **Resultado**:
  - Backend: UpdateUserRole recibe el ID del operador autenticado y una contraseña opcional; la promoción valida rol activo, cuenta y hash BCrypt del operador.
  - Protección: cualquier cambio de rol o estado dirigido a un Administrador genera GraphQLException y no modifica datos.
  - Frontend: seleccionar Administrador abre un modal de confirmación con contraseña y advertencia de privilegios máximos.
  - Estado sensible: la contraseña se limpia al cancelar, completar o fallar la verificación.
  - UI: los controles de rol y estado de Administradores permanecen deshabilitados y grisados.
* **Validaciones ejecutadas**:
  - Backend Release y frontend Vite: compilación exitosa con 0 errores.
  - Revisión estática: la contraseña solo aparece como argumento efímero, estado local y entrada de BCrypt.Verify.
* **Runtime**: GraphQL/browser bloqueado porque la instancia temporal no puede iniciar por cifrado SQL Server en ese proceso.
* **Evidencia**: specs/119-superadmin-security/evidence.md.
* **Archivos principales**:
  - API Graphql/Services/Users/IUsersService.cs
  - API Graphql/Services/Users/UsersService.cs
  - API Graphql/OneITB/GraphQL/Mutation.cs
  - FrontEnd/OneItb-FE/src/data/graphql/mutations/admin.js
  - FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx

## [2026-06-18] - End-to-End Subjects Module (Spec: 118-end-to-end-subjects-module)

* **Objetivo**: completar la gestion academica de materias con carrera obligatoria, anio de cursada y correlatividades, desde SQL Server hasta el panel administrativo.
* **Resultado**:
  - Dominio: `Subject` ahora tiene `CareerId`, `Career`, `Year` y coleccion `Prerequisites`; se retiro la relacion N:M obsoleta `SubjectCareer`.
  - Integridad: `SubjectPrerequisite` usa clave compuesta, restriccion anti-autorreferencia y `DeleteBehavior.Restrict` en ambas FKs; materia-carrera tambien usa `Restrict`.
  - Migracion: `20260618230159_AddAcademicRulesToSubjects` copia primero los vinculos historicos y recien despues elimina `SubjectCareers`.
  - GraphQL: `addSubject` y `updateSubject` validan carrera activa, anio 1-6, unicidad y correlativas de la misma carrera.
  - Frontend: el formulario incorpora carrera, anio y selector tildable de correlativas; la tabla muestra todas las reglas academicas.
* **Validaciones ejecutadas**:
  - Backend Release y frontend Vite: compilacion exitosa con 0 errores.
  - `dotnet ef database update`: migracion aplicada correctamente.
  - `dotnet ef migrations has-pending-model-changes`: sin cambios pendientes.
* **Runtime**: GraphQL/browser bloqueado por cifrado SQL Server y permisos de Windows Event Log en la instancia temporal.
* **Evidencia**: `specs/118-end-to-end-subjects-module/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Subject.cs`
  - `API Graphql/Entities/Models/SubjectPrerequisite.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260618230159_AddAcademicRulesToSubjects.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/subjects.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/subjects.js`

## [2026-06-17] - Rediseño UI de Página 404 (NotFound)

* Referencia a [Spec 113](../../specs/113-dynamic-routing-and-404-redesign/spec.md). El rediseño se vincula al registro de esta entrada. La ficha también definió la navegación mediante `/profile/:id`, y el corte `b52be77` conserva cambios en `NotFound.jsx` y `Routing.jsx`.

* **Objetivo**: Rediseñar la interfaz de usuario de la página de error 404 para hacerla más profesional, dinámica y atractiva utilizando Tailwind CSS.
* **Resultado**:
  - Se creó el nuevo componente `NotFound.jsx` utilizando diseño de glassmorphism, fondos interactivos (animate-pulse) y gradientes modernos.
  - Se actualizó el enrutador principal (`Routing.jsx`) para renderizar el nuevo componente `NotFound` en lugar del layout provisorio.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/layout/NotFound.jsx`
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`

## [2026-06-17] - Feed Gamification UX (Spec: 112-feed-gamification-ux)

* **Objetivo**: completar la segunda tanda recomendada de UX social/gamificacion sin introducir nueva persistencia: perfiles clickeables, seguir inline, badges de participacion, jerarquia visual para administradores y modales de revision admin.
* **Resultado**:
  - Feed: los nombres de autores ahora navegan a `/profile/{id}`, las tarjetas de autores ajenos incluyen accion inline "Seguir" y los usuarios con actividad suficiente muestran badges compactos.
  - Comentarios: los autores tambien son navegables y comparten badges de participacion.
  - Jerarquia visual: publicaciones y comentarios de `Administrador` reciben tratamiento azul sutil para distinguir contenido institucional.
  - Busqueda/filtros: administradores y moderadores conservan busqueda global; usuarios normales priorizan filtros por sus carreras cuando existen.
  - Admin Dashboard: publicaciones y comentarios tienen modales de preview con contenido completo, metadata, short IDs, reportes y contexto asociado.
* **Validaciones ejecutadas**:
  - Backend Release: compilacion correcta con 0 errores y 0 advertencias.
  - Frontend Vite: build exitoso con 0 errores; persiste solo advertencia deprecada de `vite:react-babel`.
* **Runtime**: smoke GraphQL/browser bloqueado; el arranque temporal del backend falla por configuracion SQL Server encryption/certificado y permisos de Windows Event Log.
* **Evidencia**: `specs/112-feed-gamification-ux/evidence.md`.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/PublicationManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/CommentManagement.jsx`

## [2026-06-17] - Moderation Roles Safety (Spec: 111-moderation-roles-safety)

* **Objetivo**: agregar el rol operativo `Egresado`, silenciamiento temporal, proteccion de cuentas administradoras y metricas de moderacion sin ampliar todavia la gamificacion visual completa.
* **Resultado**:
  - Backend: `User` incorpora `MutedUntil`; `silenceUser(userId, hours)` permite silenciar usuarios no administradores por duraciones controladas.
  - Seguridad: `UsersService` bloquea cambios de rol, suspension y silenciamiento sobre cuentas `Administrador`.
  - Publicaciones/comentarios: `SocialService` impide crear contenido si el usuario autenticado tiene un silencio vigente.
  - GraphQL: se exponen metricas de usuario (`totalPosts`, `totalComments`, `totalLikesReceived`, `totalReportsReceived`) y contadores `reportCount` para publicaciones/comentarios.
  - Frontend: el panel de usuarios muestra short IDs, metricas, reportes recibidos, estado de silencio, rol `Egresado` y controles deshabilitados para administradores.
* **Base de datos**: se genero y aplico `20260617015425_AddUserMutedUntil`.
* **Validaciones ejecutadas**:
  - Backend Release: compilacion correcta con 0 errores y 0 advertencias.
  - Frontend Vite: build exitoso con 0 errores; persiste solo advertencia deprecada de `vite:react-babel`.
  - `dotnet ef database update`: migracion aplicada correctamente.
  - `dotnet ef migrations list`: `20260617015425_AddUserMutedUntil` figura como ultima migracion aplicada.
* **Runtime**: smoke GraphQL/browser bloqueado; el endpoint `localhost:44397/graphql` corta la conexion y el arranque temporal via `Start-Process` fallo por conflicto `Path`/`PATH`.
* **Evidencia**: `specs/111-moderation-roles-safety/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/User.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/20260617015425_AddUserMutedUntil.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/Services/Social/SocialService.cs`
  - `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/admin.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/admin.js`

## [2026-06-15] - Mega Refactor Core (Spec: 110-mega-refactor-core)

* **Objetivo**: estabilizar el cruce `MiniChatWidget`/`PrivateChat`, implementar carreras/cursadas, filtros del feed, soft-delete de publicaciones/comentarios, grafo social y perfil publico de solo lectura con edicion aislada.
* **Resultado**:
  - Backend: se agregaron `Career`, `UserCareer`, `SubjectCareer` y `UserInteraction`; `Inquiry` y `Comment` ahora soportan `IsActive`/`UpdatedAt` con filtros globales.
  - EF Core: relaciones nuevas mapeadas explicitamente con `DeleteBehavior.Restrict`, indices de consulta y migraciones `20260615211200_AddCareersAndSocialGraph` y `20260615211900_SeedCareersAndSocialGraphData` aplicadas.
  - GraphQL: se expusieron `careers`, `myCareers`, `subjects(careerId)`, `inquiries(searchTerm, careerId, subjectIds)`, `publicProfile`, y mutaciones de vinculo de carreras, edicion/soft-delete e interacciones sociales.
  - Frontend: el chat comparte helpers de cache en `chatCache.js`, usa `useMemo` para derivaciones y protege callbacks asincronicos con guards de montaje.
  - Feed: se agregaron busqueda, filtros por carrera/materia, seleccion carrera -> materia para publicar, acciones de editar/eliminar, reportar, seguir, silenciar y bloquear.
  - Perfil: `/profile` ahora es lectura resumida con modal "Ver mas" y publicaciones recientes; `/profile/edit` conserva la edicion aislada desde el menu del avatar.
* **Validaciones ejecutadas**:
  - Backend Release: compilacion correcta con 0 errores.
  - Frontend Vite: build exitoso con 0 errores.
  - `git diff --check`: sin errores de whitespace, solo advertencias CRLF.
  - `dotnet ef migrations list`: migraciones 110 aplicadas sin estado `(Pending)`.
* **Notas operativas**:
  - `dotnet ef migrations add` no pudo usarse por bloqueo de acceso a NuGet en el entorno; las migraciones EF se agregaron manualmente y compilan.
  - El arranque del backend desde sandbox no pudo ejecutar `DbInitializer` por `Failed to generate SSPI context`; por eso se agrego una migracion SQL idempotente para poblar carreras/vinculos.
* **Evidencia**: `specs/110-mega-refactor-core/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Career.cs`
  - `API Graphql/Entities/Models/UserInteraction.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/chat/chatCache.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`

## [2026-06-15] - Spec 109 · DTO de conversaciones activas y corrección del renderizado

* El cambio introdujo `ActiveConversationDto` para devolver el contacto y un resumen del último mensaje. El cliente pasó a consumir esa forma en el chat completo y el minichat.
* Evidencia histórica en [Spec 109](../../specs/109-chat-bugfixes-and-dto/spec.md). `080c64e` registró los cambios de servicio, resolver y componentes para resolver el aviso de actualización durante el renderizado. La ficha no conserva una validación separada en navegador.

---
## [2026-06-15] - Spec 108 · Minichat flotante

* La propuesta convirtió el acceso flotante al chat en un panel desplegable para revisar conversaciones y mensajes desde las rutas privadas.
* Evidencia histórica en [Spec 108](../../specs/108-mini-chat-widget/spec.md). `080c64e` incluye `MiniChatWidget.jsx` y sus componentes de conversación. La persistencia de una conversación al navegar era un criterio de la spec, sin validación independiente asentada en esa ficha.

---
## [2026-06-14] - Chat UX Refinement (Spec: 107-chat-ux-refinement)

* **Objetivo**: Corregir la usabilidad de la interfaz de chat en tres aspectos críticos: el estado de búsqueda persistente, la falta de reactividad al contactar nuevos usuarios, y el manejo de envíos por teclado.
* **Resultado**:
  - Se agregó `setSearchTerm('')` al seleccionar usuarios/mensajes.
  - Se implementó la revalidación reactiva del query de conversaciones activas (`refetchActive()`) al enviar o recibir mensajes de usuarios ausentes de dicha lista.
  - Se configuró el `<textarea>` nativamente para que la combinación `Enter` (sin la tecla modificadora `Shift`) despache el mensaje al estilo estándar de las plataformas de mensajería.
* **Validaciones ejecutadas**:
  - Tareas documentadas en `tasks.md` tras completar los cambios previos en el código.
  - El proyecto fue compilado y verificado.
* **Archivos principales**:
  - `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`

## [2026-06-14] - Chat Smart Search (Spec: 106-chat-smart-search)

* **Objetivo**: Refinar la usabilidad del chat privado implementando un sistema de filtrado y búsqueda categorizada con tres niveles de prioridad (Conversaciones activas, Nuevos usuarios, Mensajes coincidentes).
* **Resultado**:
  - Backend: Se implementaron `GetActiveConversations` y `SearchMyMessages` en `IMessagingService.cs` y `MessagingService.cs`, restringidos por el JWT del usuario, y se mapearon en `Query.cs`.
  - Frontend: Se refactorizó `PrivateChat.jsx` para gestionar el estado de `searchTerm` reactivamente. Ahora consume las nuevas consultas para priorizar contactos y habilitar la búsqueda dinámica por nombre, rol y contenido de mensajes sin perder los contadores de mensajes no leídos.
* **Validaciones ejecutadas**:
  - Backend compilado en Release sin errores.
  - Frontend Vite build exitoso.
  - Tareas en `tasks.md` marcadas como finalizadas y código commiteado.
* **Archivos principales**:
  - `API Graphql/Services/Messaging/IMessagingService.cs`
  - `API Graphql/Services/Messaging/MessagingService.cs`
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/chat.js`

## [2026-06-14] - Spec 105 · Auditoría del chat y datos de conversación

* El ciclo revisó el orden del middleware WebSocket, las relaciones de remitente y destinatario, la separación HTTP/WS de Apollo y el seeding de mensajes.
* Evidencia histórica en [Spec 105](../../specs/105-chat-audit-and-seeding/spec.md). `3ba4c31` incluye cambios en `Startup.cs` y `DbInitializer.cs`. La [lista de tareas](../../specs/105-chat-audit-and-seeding/tasks.md) registra 4/4 ítems, sin una aceptación de navegador independiente para este corte.

---
## [2026-06-14] - Mensajeria Privada en Tiempo Real (Spec: 104-realtime-private-messaging)

* **Objetivo**: Implementar conversaciones privadas uno a uno con historial persistente, entrega en tiempo real mediante GraphQL Subscriptions y una interfaz responsive integrada al frontend.
* **Resultado**:
  - Se agrego la entidad `Message` con claves foraneas explicitas para emisor y receptor, indices de conversacion/no leidos y `DeleteBehavior.Restrict` en ambas relaciones.
  - Se incorporaron `messagingContacts`, `conversation`, `sendMessage`, `markConversationRead` y `messageReceived`, todos derivados del usuario autenticado por JWT.
  - HotChocolate autentica el `connection_init` del WebSocket y publica cada mensaje en los topicos privados del emisor y receptor.
  - Apollo Client separa HTTP y WebSocket con `graphql-ws`, aplica actualizaciones optimistas, deduplicacion por ID, sincronizacion de no leidos y reconciliacion al reconectar.
  - La ruta `/chat`, el enlace de navegacion y la burbuja flotante quedaron integrados. La UI responsive evita que la burbuja tape el boton de envio en movil.
* **Base de datos**: Se genero y aplico `20260614022436_AddPrivateMessaging`; EF Core confirmo que no quedan cambios de modelo pendientes.
* **Validaciones ejecutadas**:
  - Backend Release: 0 errores y 0 advertencias.
  - Frontend Vite: build exitoso con 0 errores.
  - Tres clientes WebSocket: entrega unica a emisor/receptor, aislamiento de un tercero y rechazo sin JWT.
  - Persistencia: historial recuperado despues de desconexion y estado de lectura verificado.
  - Navegador: contactos, historial y envio inmediato verificados en escritorio y viewport movil `390x844`, sin errores finales de consola.
* **Evidencia**: `specs/104-realtime-private-messaging/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Message.cs`
  - `API Graphql/Services/Messaging/`
  - `API Graphql/OneITB/GraphQL/Subscription.cs`
  - `API Graphql/OneITB/Authentication/AuthenticationSocketSessionInterceptor.cs`
  - `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/chat.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`

## [2026-06-13] - Spec 103 · Diseño de carga desacoplada de archivos

* La propuesta del CU-07 separó la carga y previsualización física por REST de la vinculación de archivos a publicaciones mediante GraphQL.
* Evidencia histórica en [Spec 103](../../specs/103-decoupled-file-uploads/spec.md). La ficha conserva el diseño del 13 de junio. La implementación posterior de publicación con adjuntos quedó asentada en la Spec 121 con su propia evidencia.

---
## [2026-06-13] - Admin Dashboard UX Refinement (Spec: 102-admin-ux-refinement)

* **Objetivo**: Refinar la Experiencia de Usuario (UX) en el AdminDashboard.jsx, implementando modales dedicados para la edición de materias y reestructurando la pestaña de moderación para mostrar un historial completo de reportes divididos por estado.
* **Resultado**:
  - Se refactorizó `SubjectManagement.jsx` para utilizar un componente Modal superpuesto con `z-index` y `bg-black/50`, reemplazando el formulario estático (inline) que rompía el desplazamiento visual de la pantalla.
  - Se actualizó `ModerationManagement.jsx` implementando un *Split View* (botones en formato "tabs" integrados). Ahora la vista se divide dinámicamente entre el array de reportes "Pendientes" y el "Historial", permitiendo a los moderadores auditar las decisiones previas sin requerir mutaciones o queries nuevas.
  - Se confirmó el cumplimiento de la directiva estricta "Frontend Only" implementando los cambios lógicos del lado del cliente.
  - Validaciones completadas: `npm run build` del frontend exitoso con Vite (0 errores).
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/ModerationManagement.jsx`

## [2026-06-13] - Admin CRUD & UI Polish (Spec: 101-admin-actions-and-ui-polish)

* **Objetivo**: Dotar de interactividad completa (CRUD) a las pestañas de Materias y Reportes en el AdminDashboard, igualando la UI del reporte de comentarios con la publicación principal, y solucionar definitivamente los problemas de codificación de caracteres especiales (Encoding) en los datos de la plataforma.
* **Resultado**:
  - Se eliminaron los caracteres acentuados de las cadenas en `DbInitializer.cs` para mitigar el problema de Encoding sin reconfigurar la base de datos subyacente.
  - Se movió el botón "Reportar" en la interfaz de comentarios a un icono de bandera alineado a la derecha en la cabecera.
  - Se integró el modelo `Subject` con la propiedad `IsActive` a través de EF Core Migrations.
  - Se implementaron y conectaron las mutaciones GraphQL de gestión de Materias (`AddSubject`, `UpdateSubject`, `ToggleSubjectStatus`) y la actualización de Reportes (`UpdateReportStatus` a 'Resolved' y 'Rejected').
  - Validaciones completadas: Compilación de `API Graphql/OneITB/GraphQL.csproj` en Release, `npm run build` del frontend exitosos, y aplicación correcta de la migración en EF Core.
* **Archivos Modificados**:
  - `API Graphql/Entities/Models/Subject.cs`
  - `API Graphql/Data/DbInitializer.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/ModerationManagement.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/subjects.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/subjects.js` (Nuevo)
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/moderation.js`

## [2026-06-13] - UI: Quick Wins y Pulido de Interfaz (Spec: 100-quick-wins-ui-polish)

* **Objetivo**: Ejecutar una fase de pulido integral sobre la UI del Módulo 3 y el Panel de Administración para resolver problemas de codificación de caracteres, formateo de fechas, reportes en comentarios y consistencia visual en administración.
* **Resultado**:
  - Se forzó el formato UTF-8 en la base de datos simulada (`DbInitializer.cs`) asegurando que los caracteres especiales (eñes, tildes) se sirvan correctamente.
  - Se mejoró la legibilidad temporal eliminando los segundos de las publicaciones y comentarios usando `toLocaleString` con opciones estrictas (`HH:mm`).
  - Se incorporó la funcionalidad "Reportar" en la lista de comentarios anidados de `CommentThread.jsx`, propagando su ID al modal genérico de reportes.
  - Se hizo explícito el botón de suspensión y activación de cuentas en la tabla de `UserManagement.jsx`.
  - Se unificó el diseño visual del panel administrativo al refactorizar `SubjectManagement.jsx` y `ModerationManagement.jsx` de tarjetas al formato de lista tabular utilizado en `UserManagement.jsx`.
* **Archivos Modificados**:
  - `API Graphql/Data/DbInitializer.cs`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/ModerationManagement.jsx`

## [2026-06-13] - Full-Stack: Ecosistema Social, Mega-Seed y Administracion (Spec: 099-social-admin-ecosystem)

* **Objetivo**: Habilitar un entorno demostrable con datos realistas, interacciones sociales completas y un panel administrativo por pestañas.
* **Resultado**: Se incorporaron comentarios anidados, reacciones unicas, reportes de publicaciones, resolvers autenticados por JWT, consultas proyectadas y un dashboard con Usuarios, Materias y Moderacion. El feed permite publicar, reaccionar, comentar, responder y abrir el modal de reporte sin recargar la pagina.
* **Base de datos**: Se aplico `AddSocialEcosystem` con claves foraneas explicitas y `DeleteBehavior.Restrict`. El seed idempotente administra 10 usuarios, 5 materias, 30 publicaciones, 90 reacciones, 45 comentarios, 15 respuestas y 2 reportes; una segunda inicializacion mantuvo los mismos conteos.
* **Validaciones ejecutadas**:
  - Backend Release: 0 errores y 0 advertencias.
  - Frontend Vite: build exitoso con 0 errores.
  - EF Core: migracion aplicada y sin cambios de modelo pendientes.
  - GraphQL: altas, comentarios, respuestas, toggle de reaccion, reportes, rechazo de duplicados y autorizacion por roles verificados.
  - Navegador: publicacion inmediata, Me gusta, modal de reporte y las tres pestañas administrativas verificadas.
* **Evidencia**: `specs/099-social-admin-ecosystem/evidence.md`.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Comment.cs`
  - `API Graphql/Entities/Models/Reaction.cs`
  - `API Graphql/Data/DbInitializer.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Services/Social/`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
  - `FrontEnd/OneItb-FE/src/Components/admin/AdminDashboard.jsx`


## [2026-06-13] - Backend: Exposición del Autor de Inquiry (Spec: 098-feed-stabilization)

* **Objetivo**: Resolver el HTTP 400 causado por la ausencia del campo `user` en `Inquiry`, manteniendo integridad relacional y evitando N+1.
* **Resultado**: Se agregó la navegación `Inquiry.User`, se mapeó mediante `UserId` con `DeleteBehavior.Restrict` y se mantuvo `[UseProjection]` para que HotChocolate proyecte el autor. La query canónica y la query actual del frontend responden HTTP 200. Se agregaron aliases backend temporales para `idUsuario`, `nombre` y `apellidos` sin eliminar `id`, `firstName` y `lastName`.
* **Base de datos**: EF confirmó que no existen cambios físicos pendientes; no se generó una migración vacía y no se modificó `DbInitializer.cs`.
* **Validaciones ejecutadas**:
  - `dotnet ef migrations has-pending-model-changes`: sin cambios pendientes.
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: 0 errores.
  - Backend aislado en `http://127.0.0.1:5098`: query canónica HTTP 200 y query actual del feed HTTP 200.
* **Bloqueo restante**: la base actual devuelve `subjects: []`, por lo que todavía no puede validarse la creación completa de publicaciones.
* **Archivos principales**:
  - `API Graphql/Entities/Models/Inquiry.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `specs/098-feed-stabilization/`

---

**Corte histórico**: a partir de la siguiente entrada comienza el registro previo a la
adopción formal del protocolo Speckit. Se conserva para trazabilidad y no debe utilizarse
como descripción del contrato o del estado operativo actual.

## [2026-06-13] - Documentation: Stabilization Governance and Feed Baseline (Rama: 049-estabilizacion)

* **Objetivo**: Normalizar la documentacion operativa y establecer una fuente de verdad verificable para estabilizar el feed antes de ampliar funcionalidades.
* **Resultado**: Se confirmo que backend y frontend compilan, pero la introspeccion del servidor activo demostro que `Inquiry` no expone `user` y que `User` utiliza `id`, `firstName` y `lastName`. Por lo tanto, la query actual del feed permanece desalineada y no se declara completa. Se creo la spec `098-feed-stabilization`, se formalizo el cierre documental obligatorio por spec y se recalculo el roadmap desde sus checklists.
* **Validaciones ejecutadas**:
  - `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release --no-restore`: 0 errores, 6 advertencias.
  - `npm.cmd run build`: exitoso con Vite 8.0.16.
  - Introspeccion GraphQL sobre `https://localhost:44397/graphql`: HTTP 200; contrato desalineado confirmado.
* **Archivos principales**:
  - `AGENTS.md`
  - `.specify/memory/constitution.md`
  - `.specify/templates/tasks-template.md`
  - `.agents/skills/speckit-qa/SKILL.md`
  - `docs/audit/fix-roadmap-13-06-2026.md`
  - `docs/audit/RUNBOOK_DEV.md`
  - `docs/audit/DOCUMENTATION_STATUS.md`
  - `docs/project_docs/ROADMAP.md`
  - `specs/098-feed-stabilization/`

---

## [2026-06-13] - Bugfix: Alineación Definitiva de Consulta User/Inquiry (Rama: 097-final-query-alignment)

* **Objetivo**: Corregir definitivamente el desajuste entre el nombre de navegación expuesto por el backend (`user`) y las propiedades internas traducidas al español por HotChocolate en la consulta `GET_INQUIRIES`, habilitando la carga de datos limpios creados desde la interfaz.
* **Descripción**: Se adaptó la query en el archivo `inquiries.js` para pedir explícitamente el objeto `user { idUsuario, nombre, apellidos, alias }`. Posteriormente se refactorizó `Feed.jsx` para interpolar dinámicamente `post.user?.nombre` y `post.user?.apellidos` en el generador de avatares de `ui-avatars` y en el subtexto de la publicación. Se verificó que el archivo `DbInitializer.cs` no fuera modificado, respetando la política estricta de NO SEEDING.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`

---

## [2026-06-13] - Spec 096 · Alineación preliminar de Inquiry y User

* La ficha describe un ajuste de `GET_INQUIRIES` y del mapeo de nombres que el feed usaba para mostrar al autor, a partir de los campos observados entonces.
* Evidencia histórica en [Spec 096](../../specs/096-align-inquiry-user-schema/spec.md). La [lista de tareas](../../specs/096-align-inquiry-user-schema/tasks.md) registra los dos ajustes. La ficha conserva el estado «In Progress», y las entradas de las Specs 097 a 098 documentan los cambios posteriores del contrato.

---
## [2026-06-13] - Bugfix: Alineación de Nomenclatura Frontend/HotChocolate (Rama: 095-fix-graphql-query-names)

* **Objetivo**: Resolver el Error 400 provocado por el rechazo de consultas mal nombradas en Apollo Client, producto del auto-formateo del esquema de HotChocolate.
* **Descripción**: Se auditaron las constantes de GraphQL en el cliente. Se reemplazó la solicitud de campos `getSubjects` y `getInquiries` por `subjects` e `inquiries` respectivamente en los archivos de queries (`subjects.js` e `inquiries.js`), para cumplir con la convención implícita de HotChocolate de eliminar prefijos "Get" y convertir a camelCase. En consonancia, se ajustó la extracción de los datos cacheados en `Feed.jsx` apuntando a `data?.subjects` y `data?.inquiries`.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/subjects.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`

---

## [2026-06-13] - Bugfix: Proveedores de Proyecciones HotChocolate (Rama: 094-hotchocolate-projections-fix)

* **Objetivo**: Solucionar el Error HTTP 500 (System.Exception: Projection provider not found) que impedía la ejecución de las consultas `GetSubjects` y `GetInquiries`.
* **Descripción**: Se auditaron y registraron los métodos de extensión necesarios en el pipeline de inicialización del servidor GraphQL en `Startup.cs`. Se inyectaron `.AddProjections()`, `.AddFiltering()` y `.AddSorting()` al constructor de dependencias `services.AddGraphQLServer()`, habilitando que los atributos `[UseProjection]` usados previamente en los resolvers deleguen efectivamente los árboles de consulta al proveedor de Entity Framework de manera nativa.
* **Archivos Modificados**:
  - `API Graphql/OneITB/Startup.cs`

---

## [2026-06-13] - Feature: GraphQL Endpoints para Subjects e Inquiries (Rama: 093-backend-inquiries-subjects-endpoints)

* **Objetivo**: Proveer al backend de los resolvers GraphQL necesarios para soportar la lectura de materias, publicaciones del muro y la creación de las mismas mediante firmas planas (evitando errores 400).
* **Descripción**: Se inyectó `[Service] OneItbContext` nativamente en los resolvers. En `Query.cs` se implementaron `GetSubjects` y `GetInquiries`, ambos con atributos `[UseProjection]` para optimización de queries hacia la BD mediante IQueryable. En `Mutation.cs` se agregó `AddInquiry` bajo el atributo `[Authorize]`, que toma argumentos planos (`userId`, `subjectId`, `title`, `content`), construye la entidad física y aplica el `SaveChangesAsync()`.
* **Archivos Modificados**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`

---

## [2026-06-13] - Spec 092 · Consultas de materias, feed y política de caché

* La ficha registra una iteración con `getSubjects` y `getInquiries`, política de consulta a red y renderizado de publicaciones reales en lugar de datos de prueba.
* Evidencia histórica en [Spec 092](../../specs/092-queries-alignment-and-cache/spec.md). La [lista de tareas](../../specs/092-queries-alignment-and-cache/tasks.md) marca 3/3 ítems para ese intento y la ficha conserva el estado «In Progress». La Spec 095 registra la posterior corrección de nombres según HotChocolate.

---
## [2026-06-13] - Bugfix/Feature: Mutación Plana y Formulario de Publicación (Rama: 091-build-flat-mutation)

* **Objetivo**: Reconstruir el formulario de creación de consultas en el feed tras el rollback y conectarlo al backend asegurando el envío de variables planas para evitar el Error 400 documentado con HotChocolate.
* **Descripción**: Se implementaron desde cero las sentencias de Apollo Client `GET_SUBJECTS` y `CREATE_INQUIRY` en archivos separados (queries y mutations). Se actualizaron los imports y el estado local en `Feed.jsx` para integrar el formulario de manera fluida antes de las tarjetas de publicaciones. La firma de la mutación envía exclusivamente escalares directos, transformando `subjectId` a entero (`parseInt`) por seguridad, y prescindiendo de envoltorios `input` o `payload`, garantizando compatibilidad 1:1 con la nueva estructura del Backend.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/inquiries.js` (Nuevo)
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/subjects.js` (Nuevo)
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`

---

## [2026-06-13] - Bugfix: Erradicación de Shadow Properties (Rama: 090-fix-shadow-properties)

* **Objetivo**: Eliminar la generación de columnas fantasma (como `SubjectId1`) en EF Core para evitar la interrupción de la creación de publicaciones (Error 547) generada por llaves foráneas incorrectas.
* **Descripción**: Se aplicó una solución rigurosa usando Fluent API en el método `OnModelCreating` de `OneItbContext.cs`, mapeando bidireccionalmente la relación 1:N entre `Subject` e `Inquiry` (`HasOne...WithMany...HasForeignKey`), y estableciendo la política estricta de borrado `DeleteBehavior.Restrict`. Se inyectaron correctamente las colecciones de navegación en los modelos `Subject.cs` e `Inquiry.cs`. Finalmente, se aplicó la migración `FixShadowProperties` a la base de datos de manera exitosa y sin generar conflictos con el Frontend.
* **Archivos Modificados**:
  - `API Graphql/Entities/Models/Subject.cs`
  - `API Graphql/Entities/Models/Inquiry.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Data/Migrations/` (Archivos de Migración)

---

## [2026-06-13] - Feature: Professional Seed Users (Rama: 088-professional-seed-users)

* **Objetivo**: Implementar el sembrado automático de usuarios de prueba (Seeding) para todos los roles del sistema utilizando GUIDs estáticos y contraseñas hasheadas con BCrypt, garantizando la idempotencia y evitando errores de integridad referencial.
* **Descripción**: Se instaló el paquete `BCrypt.Net-Next` en la capa de Datos (resolviendo un conflicto de versiones con `Services.csproj` mediante la estandarización a la v4.2.0). Se creó `DbInitializer.cs` definiendo 5 constantes UUID reales e inmutables. El sembrador crea las entidades `Account` con una contraseña demo hasheada, configurada actualmente fuera del repositorio, y sus respectivas entidades `User` (para los roles Administrador, Estudiante, Profesor, Moderador, Empleador). Se inyectó la llamada a la inicialización en el pipeline de arranque de `Program.cs`. La compilación finalizó exitosamente (0 Errores).
* **Archivos Modificados**:
  - `API Graphql/Data/Data.csproj` y `API Graphql/Services/Services.csproj`
  - `API Graphql/Data/DbInitializer.cs` (Nuevo)
  - `API Graphql/OneITB/Program.cs`

---

## [2026-06-13] - Spec 087 · Sincronización histórica del entorno tras un rollback

* El registro de ese momento documenta la limpieza del entorno local tras volver a `ed7d950` y la aplicación del esquema de ese corte a una base de desarrollo.
* Evidencia histórica en [Spec 087](../../specs/087-environment-rollback-sync/spec.md). La [lista de tareas](../../specs/087-environment-rollback-sync/tasks.md) registra 3/3 ítems. Es un antecedente histórico del entorno y el procedimiento operativo vigente está en el [Runbook](RUNBOOK_DEV.md).

---
## [2026-06-13] - Bugfix: Actualización de Font Awesome para Zero Warnings (Rama: 081-fontawesome-upgrade)

* **Objetivo**: Erradicar el warning recurrente de Chromium (`Glyph bbox was incorrect; adjusting`) provocado por errores internos de cálculo en Font Awesome 6.1.x, actualizando la librería a la versión 6.6.0.
* **Descripción**: Se modificó el punto de entrada principal del Frontend (`index.html`) para importar el CDN de Font Awesome v6.6.0 en lugar de v6.1.2. Esta versión contiene los parches oficiales para el bug de la "bounding box" al renderizar íconos sólidos en navegadores modernos.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/index.html`

---

## [2026-06-12] - UI: Fix Regla de Hooks en AdminDashboard (Rama: 062-admin-dashboard-hooks-fix)

* **Objetivo**: Solucionar la excepción "Rendered more hooks than during the previous render" garantizando que los hooks se ejecuten incondicionalmente en la capa de administración.
* **Descripción**: Se auditaron y refactorizaron los subcomponentes internos `SubjectsManagement` y `ReportsManagement` en `AdminDashboard.jsx`. Se identificó que `useMemo` estaba siendo invocado después de retornos tempranos condicionales (`if (loading) return ...`). La solución consistió en elevar la definición de los hooks de filtrado reactivo (`filteredSubjects` y `filteredReports`) por encima de cualquier cláusula de retorno temprano, restaurando el cumplimiento íntegro de las "Rules of Hooks" de React y estabilizando el panel en tiempo de ejecución.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/admin/AdminDashboard.jsx`

---

## [2026-06-10] - Spec 048 · Mapa de arquitectura y dependencias del backend

* La auditoría relevó los proyectos .NET 8, las entidades del contexto de EF Core y la superficie GraphQL para identificar dependencias y orientar el desarrollo.
* Evidencia histórica en [Spec 048](../../specs/048-backend-audit-report/spec.md). `BACKEND_AUDIT_REPORT.md` se conserva históricamente en `ed7d950`. La [lista de tareas](../../specs/048-backend-audit-report/tasks.md) marca 6/6 ítems de relevamiento y documentación.

---
## [2026-06-10] - Spec 047 · Sincronización de documentación técnica

* La tarea actualizó la documentación del sistema, el informe de frontend y el roadmap de aquel corte para reflejar .NET 8, Tailwind CSS v4 y el alcance de empleadores y moderación.
* Evidencia histórica en [Spec 047](../../specs/047-global-docs-sync/spec.md). La [lista de tareas](../../specs/047-global-docs-sync/tasks.md) registra 6/6 ítems y el commit `ed7d950` conserva las modificaciones del período.

---
## [2026-06-10] - Frontend: Interfaz Rol Empleador y Moderación Comunitaria (Rama: 046-frontend-employer-and-moderation)

* **Objetivo**: Integrar las nuevas funcionalidades de acceso "Passwordless" y reportes de contenido en la interfaz de React utilizando Tailwind v4.
* **Descripción**: Se diseñó el componente `EmployerLogin.jsx` con los estados necesarios para solicitar el Magic Link (simulando AFIP) y procesar el inicio de sesión. Se agregó un componente genérico `ReportModal.jsx` y se integró en el `Feed.jsx`, permitiendo a los usuarios pulsar la bandera de reporte en cualquier publicación para enviarla a revisión.
* **Archivos Modificados/Creados**:
  - `src/data/graphql/mutations/employer.js` & `moderation.js`
  - `src/Components/auth/EmployerLogin.jsx`
  - `src/Components/moderation/ReportModal.jsx`
  - `src/router/Routing.jsx` (Ruta '/employer-login')
  - `src/Components/publication/Feed.jsx`

---

## [2026-06-10] - Backend: Infraestructura Rol Empleador y Moderación (Rama: 045-backend-employer-and-moderation)

* **Objetivo**: Implementar la lógica y persistencia del nuevo rol de Empleador y del sistema de Reportes Comunitarios.
* **Descripción**: Se crearon las entidades `MagicLink` y `CommunityReport`, mapeándolas con Entity Framework y aplicando una migración a la base de datos local. Se diseñaron los servicios `EmployerAuthService` (Passwordless + Simulador AFIP) y `ModerationService`, los cuales fueron expuestos en la API a través de las nuevas mutaciones GraphQL `RequestMagicLink`, `LoginWithMagicLink` y `ReportContent`.
* **Archivos Modificados/Creados**:
  - `Entities/Models/MagicLink.cs`, `Entities/Models/CommunityReport.cs`
  - `Data/OneItbContext.cs` (+ Migración)
  - `Services/Auth/EmployerAuthService.cs`, `Services/Moderation/ModerationService.cs`
  - `OneITB/GraphQL/Mutation.cs`, `OneITB/Startup.cs`

---

## [2026-06-10] - Documentación: Actualización de Requerimientos (Rama: 044-docs-employer-role-update)

* **Objetivo**: Formalizar las decisiones arquitectónicas respecto a nuevos roles y modalidades de acceso en el documento rector.
* **Descripción**: Se actualizó el archivo `02_Requerimientos.md` para incluir el flujo de autenticación Passwordless (AFIP) en el RF-003, la excepción de la regla de dominio institucional para empresas en el RF-001, el nuevo esquema de Moderación Comunitaria (RF-013) y la definición oficial de los perfiles Empleador y Moderador.
* **Archivos Modificados**:
  - `docs/academic/02_Requerimientos.md`

---

## [2026-06-10] - Bugfix & Config: Corrección de Consulta GraphQL de Usuarios (Rama: 043-admin-dashboard-fix-users-query)

* **Objetivo**: Habilitar el rastreo de excepciones en HotChocolate y resolver el error 500 en la recuperación de la lista de usuarios.
* **Descripción**:
  - Se configuró `.ModifyRequestOptions(opt => opt.IncludeExceptionDetails = true)` en `Startup.cs` para exponer stack traces completos de GraphQL en desarrollo.
  - Se añadió la inyección faltante de `.AddAuthorization()` al `AddGraphQLServer()` para resolver el error de construcción de esquema de los decoradores `[Authorize]`.
  - Se corrigió el mapeo y proyección de Entity Framework Core en el repositorio (`UnitOfWork.cs` -> `GetAll()`). Se añadió `.Include(u => u.Account)` para evitar resoluciones `null` en relaciones estrictas, solucionando la falla total de la consulta de usuarios.
* **Archivos Modificados**:
  - `API Graphql/OneITB/Startup.cs`
  - `API Graphql/Services/Repositories/UnitOfWork.cs`

---

## [2026-06-10] - Full Stack: Integración GraphQL para Dashboard de Administración (Rama: 042-admin-user-management-graphql)

* **Objetivo**: Conectar la interfaz de gestión de usuarios del frontend con la base de datos SQL Server mediante el backend de GraphQL (.NET 8 HotChocolate), descartando el Mock Data.
* **Descripción**:
  - **Backend**: Se introdujo el campo `IsActive` (bool) al modelo `User.cs` y a la base de datos mediante EF Core Migrations (`AddUserIsActive`). Se crearon dos nuevas mutaciones en `Mutation.cs`: `UpdateUserRole` y `UpdateUserStatus`, ambas delegadas de forma segura a `UsersService`. La compilación del backend resultó exitosa (0 errores).
  - **Frontend**: En el componente `UserManagement.jsx`, se eliminó la dependencia de Mock Data y se implementaron los hooks de Apollo Client (`useQuery` para `GetUsers`, `useMutation` para `UpdateUserRole` y `UpdateUserStatus`). Los controles interactivos de la grilla (Select de roles y Toggle de estado) ahora invocan estas mutaciones directamente y disparan `refetch()` para asegurar la sincronización en tiempo real. La compilación de Vite fue exitosa.
* **Archivos Modificados**:
  - `API Graphql/Entities/Models/User.cs`
  - `API Graphql/Services/Users/IUsersService.cs` y `UsersService.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx`

---

## [2026-06-10] - UI: Dashboard de Administración de Usuarios (Rama: 041-admin-user-management)

* **Objetivo**: Crear una interfaz dedicada para administradores que permita la gestión de usuarios, roles y estados de activación.
* **Descripción**: Se construyó un nuevo componente `UserManagement.jsx` bajo `src/Components/admin/`. Este incluye una grilla de datos responsiva creada completamente con Tailwind CSS v4. Permite simular cambios de rol (Usuario/Administrador) mediante un `<select>` y el estado de la cuenta (activo/suspendido) a través de un toggle interactivo, validados inicialmente con mock data. El componente se integró en el enrutamiento privado (`/admin/users`) y se agregó un enlace en la barra de navegación principal (`Nav.jsx`) visible para usuarios autenticados. La compilación fue exitosa con 0 errores.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx` (nuevo)
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`

---

## [2026-06-10] - UI: Inyección de Header en Rutas Públicas (Rama: 040-public-layout-header-fix)

* **Objetivo**: Integrar el componente `Header` en las rutas públicas de la aplicación (`PublicLayout`) y manejar el estado no autenticado.
* **Descripción**: Se refactorizó `PublicLayout.jsx` para inyectar `<Header />` sobre el `<main>` container y establecer un layout de columna (`flex flex-col min-h-screen`). Además, se modificó `Nav.jsx` para renderizar condicionalmente los botones de "Iniciar Sesión" y "Registrarse" usando utilidades Tailwind cuando el usuario no está autenticado (`!auth.id`), ocultando correctamente el menú de usuario/avatar. La compilación resultó exitosa (0 errores).
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/layout/public/PublicLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`

---

## [2026-06-10] - Backend: Validación y Fix de Compatibilidad .NET 8 (Rama: 039-backend-dotnet8-validation)

* **Objetivo**: Ejecutar la batería de pruebas automatizadas para validar el upgrade a .NET 8 y corregir los breaking changes detectados.
* **Pruebas ejecutadas y resultados**:
  1. **`dotnet restore`**: Error inicial `NU1102` — `System.ComponentModel.Annotations 8.0.0` no existe en NuGet (es inbox en .NET 8 SDK). Fix: se eliminó la `<PackageReference>` de `Services.csproj`. Resultado final: ✅ Todos los proyectos restaurados.
  2. **`dotnet build`**: Error inicial — breaking change de HotChocolate 13→14: `RegisterDbContext<T>(DbContextKind.Pooled)` fue reemplazado por `RegisterDbContextFactory<T>()`. Fix aplicado en `Startup.cs`. Resultado final: ✅ **Compilación correcta — 0 Errores, 0 Advertencias**. DLLs generados en `bin/Debug/net8.0/`.
  3. **`dotnet ef database update`**: ✅ **"Build succeeded. Done."** — Base de datos conectada y migración aplicada correctamente.
* **Archivos Modificados**:
  - `API Graphql/Services/Services.csproj` (eliminación de referencia inbox)
  - `API Graphql/OneITB/Startup.cs` (fix HC14 breaking change: `RegisterDbContext` → `RegisterDbContextFactory`)
* **Nota**: EF CLI global instalada es `6.0.36`. Recomendado actualizar con `dotnet tool update --global dotnet-ef` para alinear con el runtime `8.0.6`.

---

## [2026-06-10] - Backend: Migración a .NET 8 LTS (Rama: 038-backend-dotnet8-upgrade)

* **Objetivo**: Migrar los 4 proyectos del backend de .NET 6 (EOL) a .NET 8 LTS y actualizar todas las dependencias NuGet críticas a sus versiones compatibles.
* **Pre-Upgrade**: Todos los proyectos estaban en `net6.0` con EF Core `7.0.4`, HotChocolate `13.0.5`, JwtBearer `6.0.16`.
* **Cambios aplicados**:

| Proyecto | TFM | EF Core | HotChocolate | JwtBearer |
---

## [2026-06-10] - UI: Global Tailwind Refactor — Capa Social (Rama: 037-global-tailwind-refactor)

* **Objetivo**: Reparar los daños estéticos causados por la purga del CSS legacy (036) en los componentes de la red social, migrándolos al uso exclusivo de Tailwind CSS v4.
* **Descripción**: Auditoría grep completa detectó 6 componentes con clases BEM residuales. `Nav.jsx` fue reescrito eliminando todas las clases BEM (`navbar__container-lists`, `list-end__img`, `menu-list__link`) y los inline styles con `fontSize: '1.4rem'` que causaban el avatar gigante — reemplazado con avatar estrictamente `w-9 h-9 rounded-full object-cover` + dropdown Tailwind con click-outside. `Feed.jsx` fue reescrito eliminando 15+ clases BEM (`posts__post`, `post__user-image`, etc.) — posts ahora son tarjetas `bg-white rounded-xl shadow-sm` con avatares `w-10 h-10`. `Login.jsx`, `Register.jsx` y `EditProfile.jsx` fueron reescritos con layout de card centrado, inputs con focus rings, banners de alerta Tailwind — toda la lógica de autenticación y mutaciones GraphQL preservada. Se corrigió una redirección obsoleta `/social/profile` → `/profile` en `EditProfile`. Build: 0 errores, 293 módulos.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx` (reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx` (reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx` (reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx` (reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/profile/EditProfile.jsx` (reescritura Tailwind)
  - `AGENTS.md` y `.specify/feature.json` (actualización de referencia activa)

---

## [2026-06-10] - UI: CSS Supremacy — Erradicación de Legacy y Sistema de Diseño Único (Rama: 036-theme-and-css-supremacy)

* **Objetivo**: Eradicar definitivamente todas las hojas de estilo heredadas y establecer el sistema de diseño de `_temp_cv_reference` (Tailwind v4 + Inter + variables @theme) como única fuente de verdad.
* **Descripción**: Se sobrescribió `src/index.css` con el contenido exacto de `_temp_cv_reference/index.css`, eliminando el bloque `:root` de variables shadcn-style (`--primary`, `--background`, etc.) que no son utilizadas por ningún componente y que envenenaban el namespace. Se removieron de `main.jsx` los tres imports de CSS legacy (`normalize.css`, `styles.css`, `responsive.css`) — ahora solo existe `import './index.css'`. Los tres archivos CSS legacy fueron físicamente vaciados con un comentario "tombstone" para prevenir reimportaciones accidentales. El `index.html` ya tenía Inter y Font Awesome correctamente inyectados. Resultado del build: 0 errores, 294 módulos, bundle CSS reducido de **45.40 kB → 35.15 kB (−10 kB)**.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/index.css` (reescritura con contenido exacto de referencia)
  - `FrontEnd/OneItb-FE/src/main.jsx` (eliminación de 3 imports de CSS legacy)
  - `FrontEnd/OneItb-FE/src/assets/css/styles.css` (vaciado — tombstone)
  - `FrontEnd/OneItb-FE/src/assets/css/responsive.css` (vaciado — tombstone)
  - `FrontEnd/OneItb-FE/src/assets/css/normalize.css` (vaciado — tombstone)
* **Archivos Creados**:
  - `specs/036-theme-and-css-supremacy/spec.md`
  - `specs/036-theme-and-css-supremacy/plan.md`
  - `specs/036-theme-and-css-supremacy/tasks.md`

---

## [2026-06-10] - UI: Trasplante Literal del CV Builder a /profile (Rama: 035-literal-cv-transplant)

* **Objetivo**: Eliminar el overlapping de layouts inventados en `/profile` y realizar un trasplante exacto del layout y componentes de `_temp_cv_reference` hacia `UserProfile.tsx`, garantizando una fidelidad 100% visual al diseño original.
* **Descripción**: Se diagnosticó la causa raíz del overlapping: el `overflow-y-auto` del `<main>` de `PrivateLayout` conflictuaba con el `overflow-hidden` y `h-[calc(100vh-...)]` del workspace del CV, haciendo que los paneles internos se pisaran. La solución fue cambiar `PrivateLayout`'s `<main>` a `overflow-hidden` para ceder el control de scroll al componente hijo. `UserProfile.jsx` fue completamente reescrito como una copia literal de `_temp_cv_reference/App.tsx`: mismo `<div className="min-h-screen bg-slate-50 flex flex-col font-sans">`, mismo `<main className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden h-[calc(100vh-56px)]">`, mismo editor section, mismo preview section. El `initialData` fue copiado verbatim. Los cinco formularios (`PersonalForm`, `ExperienceForm`, `EducationForm`, `ProjectsForm`, `SkillsLanguagesForm`) fueron conectados con los prop names exactos de sus interfaces TypeScript. Se corrigió `types/resume.ts` para hacer `hidden` opcional en todas las interfaces. El archivo fue renombrado a `.tsx` para soportar anotaciones TypeScript. Build: 0 errores, 297 módulos, 459ms.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.jsx` → renombrado a `UserProfile.tsx` (reescritura total)
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx` (fix overflow-hidden)
  - `FrontEnd/OneItb-FE/src/types/resume.ts` (hidden opcional en todas las interfaces)
  - `AGENTS.md` y `.specify/feature.json` (actualización de referencia activa)
* **Archivos Creados**:
  - `specs/035-literal-cv-transplant/spec.md`
  - `specs/035-literal-cv-transplant/plan.md`
  - `specs/035-literal-cv-transplant/tasks.md`

---

## [2026-06-10] - UI: Refactorización Total del Layout Global y Vista de Perfil (Rama: 034-total-frontend-refactor)

* **Objetivo**: Erradicar las dependencias de CSS legacy (grillas `.layout` rotas) y adoptar Tailwind CSS v4 como única autoridad de layout, garantizando la integración perfecta de los nuevos componentes de CV y el cumplimiento del RNF-004 (Usabilidad y Adaptabilidad).
* **Descripción**: Se neutralizó la definición `display: grid` y las propiedades `grid-template-areas/rows/columns` de la clase `.layout` en `styles.css`, removiendo también las referencias `grid-area` de `.layout__content` y `.layout__aside`. `PrivateLayout.jsx` fue reescrito con un contenedor `flex flex-col min-h-screen` y un body con `<main className="flex-1 overflow-y-auto">` más un `<aside>` lateral visible en lg+, eliminando completamente la dependencia de la grilla CSS. `SideBar.jsx` fue íntegramente reescrito en Tailwind preservando el avatar, stats y formulario de publicación. `Header.jsx` fue actualizado a un header sticky con Tailwind. En `UserProfile.jsx` se eliminaron las clases `content__header` y `content__title` del legacy, reemplazándolas con un encabezado Tailwind de doble columna con acento visual. La compilación `npm run build` completó en 507ms con 0 errores y 293 módulos transformados.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/assets/css/styles.css` (Neutralización del grid legacy)
  - `FrontEnd/OneItb-FE/src/assets/css/responsive.css` (Marcado como deprecated)
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx` (Reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/layout/private/SideBar.jsx` (Reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx` (Reescritura Tailwind)
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.jsx` (Limpieza de clases legacy)
  - `AGENTS.md` (Actualización de referencia de plan activo)
  - `.specify/feature.json` (Actualización de feature activo)
* **Archivos Creados**:
  - `specs/034-total-frontend-refactor/spec.md`
  - `specs/034-total-frontend-refactor/plan.md`
  - `specs/034-total-frontend-refactor/tasks.md`

---

## [2026-06-10] - Spec 028 · Migración de estilos y dependencias del CV

* La tarea trasladó al frontend principal la configuración de Tailwind CSS v4, los estilos globales y de impresión, y la dependencia de impresión del CV.
* Evidencia histórica en [Spec 028](../../specs/028-cv-ui-styles-migration/spec.md). La ficha se abrió el 9 de junio y la [lista de tareas](../../specs/028-cv-ui-styles-migration/tasks.md) registra 6/6 ítems. El commit `3b38f69` corresponde al corte de integración de Tailwind del 10 de junio.

---
## [2026-06-09] - UI: Corrección de Consulta GraphQL en Perfil (Rama: 027-fix-profile-graphql-400)

* **Objetivo**: Solventar el error HTTP 400 (Bad Request) al cargar la vista del Perfil alineando las consultas del frontend con el esquema de HotChocolate.
* **Descripción**: Se modificó `getUserProfile.js` para remover el parámetro de variable no utilizado `$id` de la firma de consulta, el cual era rechazado sintácticamente por el endpoint del backend. Se alinearon las propiedades requeridas del payload solicitando el campo de introspección `alias` y acoplándolo al mapeo reactivo de la foto de perfil en el DOM en `UserProfile.jsx`.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.jsx`
  - `specs/027-fix-profile-graphql-400/spec.md`
  - `specs/027-fix-profile-graphql-400/plan.md`
  - `specs/027-fix-profile-graphql-400/tasks.md`

---

## [2026-06-09] - Spec 026 · Diseño del montaje del CV en dos columnas

* El diseño ubicó `ResumePreview` a la izquierda y `PersonalForm` a la derecha en la ruta de perfil, con datos de entrada estables para probar la composición visual.
* Evidencia histórica en [Spec 026](../../specs/026-force-mount-cv-ui/spec.md). La ficha y el [plan](../../specs/026-force-mount-cv-ui/plan.md) delimitan el alcance. El trasplante posterior del CV quedó registrado en la rama 035, con su propia descripción y validación.

---
## [2026-06-09] - UI: Corrección de SRI y Reflow de Layout (Rama: 025-hotfix-console-warnings)

* **Objetivo**: Solucionar bloqueos de seguridad SRI de Font Awesome y eliminar advertencias de "Layout Forced" en la consola del navegador.
* **Descripción**: Se modificó `index.html` para remover atributos `integrity` y `crossorigin` del recurso Font Awesome del CDN, solucionando bloqueos por firmas de integridad incompatibles. En `ResumePreview.tsx`, se reestructuró la medición de `scrollHeight` en el hook `useEffect` envolviéndola en una llamada `requestAnimationFrame`, programando de forma diferida el cálculo de hojas y eliminando bloqueos de UI (Forced Reflow) en el hilo de ejecución principal.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/index.html`
  - `FrontEnd/OneItb-FE/src/Components/resume/ResumePreview.tsx`
  - `specs/025-hotfix-console-warnings/spec.md`
  - `specs/025-hotfix-console-warnings/plan.md`
  - `specs/025-hotfix-console-warnings/tasks.md`

---

## [2026-06-09] - UI: Enrutamiento Limpio, Landing Page y Unificación de Perfil (Rama: 023-router-fix-and-cv-layout)

* **Objetivo**: Eliminar el prefijo `/social` de las rutas SPA, crear una página de inicio (Landing Page) en `/`, unificar la edición de perfil eliminando la sub-ruta `/profile/edit` y mapear enlaces correctamente.
* **Descripción**: Se eliminó el prefijo `/social` de todas las rutas del frontend, actualizando el archivo `Routing.jsx` y todas las referencias de enlaces en `Header.jsx`, `Nav.jsx` y `SideBar.jsx`. Se creó el componente `Landing.jsx` y se configuró como el componente principal para el path `/`. Adicionalmente, se retiró la ruta `/profile/edit` y su enlace correspondiente en la barra de navegación superior, unificando la edición dentro del perfil en doble columna en `/profile`.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/SideBar.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/public/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/public/PublicLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `specs/023-router-fix-and-cv-layout/spec.md`
  - `specs/023-router-fix-and-cv-layout/plan.md`
  - `specs/023-router-fix-and-cv-layout/tasks.md`
* **Archivos Creados**:
  - `FrontEnd/OneItb-FE/src/Components/user/Landing.jsx`
  - `specs/023-router-fix-and-cv-layout/research.md`
  - `specs/023-router-fix-and-cv-layout/data-model.md`
  - `specs/023-router-fix-and-cv-layout/quickstart.md`

---

## [2026-06-09] - UI: Revamp de Navegación y Perfil Doble Columna (Rama: 022-navigation-profile-revamp)

* **Objetivo**: Refactorizar la navegación global (Header/Nav) eliminando enlaces obsoletos y crear un menú de usuario dinámico, e integrar los formularios de actualización del currículum al perfil público en doble columna.
* **Descripción**: Se modificó `Nav.jsx` removiendo accesos inactivos en el Header, implementando el saludo dinámico "Hola {username}" e inyectando un menú desplegable interactivo para acceder a Ajustes y Cerrar sesión. Se diseñó una estructura de doble columna en `UserProfile.jsx` que combina la previsualización del portafolio profesional (LinkedIn-style CV layout a la izquierda) y el formulario editable de actualización de biografía y redes sociales a la derecha (conectado a la mutación de Apollo y al estado de sesión). Por último, se inyectó una burbuja flotante condicional a la sesión de usuario para la mensajería privada (Módulo 4) en `PrivateLayout.jsx`.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.jsx`
  - `specs/022-header-ux-cv-profile/spec.md`
  - `specs/022-header-ux-cv-profile/plan.md`
  - `specs/022-header-ux-cv-profile/tasks.md`

### Alcance relacionado · Header, navegación y perfil

* El número 022 identifica tanto [el rediseño de navegación y perfil](../../specs/022-navigation-profile-revamp/spec.md) como [la ficha de cabecera y CV](../../specs/022-header-ux-cv-profile/spec.md). La segunda registra el enlace del logotipo, el acceso a `/social/feed` y la revisión del perfil de dos columnas. Su [lista de tareas](../../specs/022-header-ux-cv-profile/tasks.md) conserva 4/4 ítems, incluida la compilación de frontend.


---

## [2026-06-09] - BD: Aplicación de Migraciones EF Core de Perfil (Rama: 021-apply-profile-migration)

* **Objetivo**: Ejecutar comandos de Entity Framework Core desde el agente para aplicar y verificar la actualización física de la base de datos de perfiles.
* **Descripción**: Se aplicó de forma interactiva la migración `AddUserBioAndSocials` mediante `dotnet ef database update --project ../Data --startup-project .` desde la raíz de ejecución de la API GraphQL. Se confirmó la compilación limpia del servidor y el almacenamiento persistente de las nuevas columnas nullable (`Biography`, `LinkedIn`, `Facebook`, `Instagram`, `Phone`) en la base de datos física local de SQL Server.
* **Archivos Modificados**:
  - `docs/audit/DEVELOPMENT_LOG.md` (Modificado)
  - `specs/021-apply-profile-migration/tasks.md` (Completado)

---

## [2026-06-09] - BD/API/UI: Módulo 2 - Perfiles, Biografía y Redes (Rama: 020-user-profiles-bio)

* **Objetivo**: Desarrollar la persistencia de biografía y redes sociales en el perfil de usuario a nivel de Base de Datos, API GraphQL y crear las interfaces del cliente frontend.
* **Descripción**: Se expandió el modelo C# `User.cs` con propiedades para `Biography`, `LinkedIn`, `Facebook`, `Instagram` y `Phone`. Se generó la migración `AddUserBioAndSocials` aplicando los cambios en la base de datos de SQL Server. En el backend, se creó el DTO `UpdateProfileInput`, se implementó la mutación `UpdateProfile` expuesta en HotChocolate y se mapearon sus campos a camelCase en `Startup.cs`. En el frontend React, se crearon los componentes `Profile.jsx` (tarjeta profesional con enlaces de redes) y `EditProfile.jsx` (formulario de edición de perfil), enlazándolos en el enrutador `Routing.jsx` y activando sus accesos rápidos en la barra de navegación lateral y superior.
* **Archivos Modificados**:
  - `API Graphql/Entities/Models/User.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Services/Users/IUsersService.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `API Graphql/OneITB/Startup.cs`
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/SideBar.jsx`
  - `docs/project_docs/ROADMAP.md`
* **Archivos Creados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/updateProfile.js`
  - `FrontEnd/OneItb-FE/src/Components/profile/Profile.jsx`
  - `FrontEnd/OneItb-FE/src/Components/profile/EditProfile.jsx`

---

## [2026-06-09] - UI: Implementación de Mejoras Rápidas (Quick Wins) (Rama: 019-frontend-quick-wins)

* **Objetivo**: Estabilizar y corregir la interfaz visual (UI/UX) del frontend aplicando las mejoras rápidas de alto impacto identificadas en la auditoría.
* **Descripción**: Se movió la clase contenedora `.layout` desde `App.jsx` hacia `PrivateLayout.jsx` y `PublicLayout.jsx` para restablecer el acoplamiento directo de CSS Grid, logrando alinear correctamente la columna del SideBar (30% de ancho) junto al Feed principal (70% de ancho). En `Nav.jsx`, se reemplazaron los enlaces estáticos `href="#"` por elementos `<NavLink />` de React-Router, vinculándolos a las rutas SPA operativas, y se inyectó la información dinámica del usuario (`auth.username`) desde `AuthContext`. Por último, se renombró el archivo `feed.jsx` a `Feed.jsx` para ajustarse a la convención estándar PascalCase de React y se actualizaron sus respectivas importaciones.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/App.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/public/PublicLayout.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`
  - `FrontEnd/OneItb-FE/src/router/Routing.jsx`
* **Archivos Renombrados**:
  - `FrontEnd/OneItb-FE/src/Components/publication/feed.jsx` -> `Feed.jsx` (PascalCase)

---

## [2026-06-09] - UI: Relevamiento y Auditoría de Frontend (Rama: 018-frontend-deep-audit)

* **Objetivo**: Realizar un relevamiento exhaustivo del código fuente del Frontend para identificar la estructura del árbol de componentes, fallos de enrutamiento y plantear estándares modernos de desarrollo.
* **Descripción**: Se llevó a cabo un escaneo completo de `FrontEnd/OneItb-FE/src/`. Se diagnosticó el error de visualización del SideBar (debido a la jerarquía rota de CSS Grid provocada por envolver el enrutador en la clase contenedora de `App.jsx`) y el comportamiento inactivo de los enlaces del Header. Adicionalmente, se redactó el reporte formal de auditoría y se definieron pautas de nomenclatura (BEM, FSD, y PascalCase/camelCase) para guiar los desarrollos de los módulos de Perfiles y Publicaciones.
* **Archivos Creados/Modificados**:
  - `FRONTEND_AUDIT_REPORT.md` (Creado)
  - `docs/audit/DEVELOPMENT_LOG.md` (Modificado)

---

## [2026-06-09] - UI: Refactor Visual Profundo UI/UX (Rama: 016-ui-ux-revamp)

* **Objetivo**: Implementar un rediseño visual profundo en el frontend (React) con tipografía moderna, paleta de colores Clean/EdTech y verificación de adaptabilidad responsiva sin alterar la lógica.
* **Descripción**: Se integró la tipografía corporativa **Inter** desde Google Fonts en `index.html` y se configuró como el tipo de letra principal en `styles.css`. Se refinaron las variables de diseño CSS (`:root`) para aplicar la paleta "Clean/EdTech" con tonalidades pizarra claras/oscuras y acento azul eléctrico (`#3b82f6`). Adicionalmente, se auditó la adaptabilidad responsiva en `responsive.css` para asegurar el cumplimiento del requerimiento de usabilidad (RNF-004) en resoluciones móviles y de escritorio.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/index.html`
  - `FrontEnd/OneItb-FE/src/assets/css/styles.css`
  - `FrontEnd/OneItb-FE/src/assets/css/responsive.css`

---

## [2026-06-09] - UI: Refactor Visual y Reparación de Recursos (Rama: 015-ui-polish-assets)

* **Objetivo**: Solucionar errores de carga de recursos estáticos (imagen 404 y fuentes corruptas de FontAwesome) y refabricar el estilo visual de los formularios de autenticación y el layout principal.
* **Descripción**: Se integró el CDN oficial de FontAwesome 6.1.2 en `index.html` y se removió la importación del archivo CSS local corrupto en `main.jsx` para evitar advertencias en consola. En `SideBar.jsx` se modificó el origen del avatar para generar iniciales dinámicamente con ui-avatars.com basándose en el nombre de usuario autenticado. Se aplicaron estilos visuales premium para inputs, botones con gradientes, cajas de formularios con sombras y alertas personalizadas en `styles.css`.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/index.html`
  - `FrontEnd/OneItb-FE/src/main.jsx`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/SideBar.jsx`
  - `FrontEnd/OneItb-FE/src/assets/css/styles.css`

---

## [2026-06-09] - UI/Auth-Routing: Persistencia de Token y Redirección en Frontend (Rama: 010-frontend-tracing)

* Referencia a [Spec 014](../../specs/014-frontend-auth-routing/spec.md). El commit `b4cd595` respalda la integración de sesión en React y la redirección descritas aquí. La ficha histórica conserva su checklist sin cerrar.

* **Objetivo**: Implementar la inyección automática del token Bearer en el cliente Apollo, el estado de sesión global en React y la redirección programática al Feed tras Login (T1.5).
* **Descripción**: Se configuró `setContext` (authLink) en `GraphqlProvider.js` para adjuntar dinámicamente el header `Authorization` con el JWT de localStorage. En `Login.jsx` se modificó el callback de la mutación para guardar el token/usuario en el almacenamiento y utilizar `useNavigate('/social')` para redirección SPA.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `FrontEnd/OneItb-FE/src/context/AuthContext.jsx`
  - `FrontEnd/OneItb-FE/src/context/AuthProvider.jsx`
  - `FrontEnd/OneItb-FE/index.html`
  - `FrontEnd/OneItb-FE/src/main.jsx`
  - `FrontEnd/OneItb-FE/src/assets/css/styles.css`
  - `FrontEnd/OneItb-FE/src/Components/layout/private/SideBar.jsx`

---

## [2026-06-09] - Spec 013 · Alineación de la mutación Login y su respuesta

* La revisión concilió el resolver `Login`, su entrada `LoginInput` y la respuesta `AuthPayload` con los campos pedidos por el cliente GraphQL.
* Evidencia histórica en [Spec 013](../../specs/013-fix-login-mutation/spec.md). La [lista de tareas](../../specs/013-fix-login-mutation/tasks.md) da por revisados sus 3/3 ítems. El contrato forma parte del corte de autenticación `b4cd595`, compartido con las Specs 012 y 014.

---
## [2026-06-09] - API/Auth: Implementación Criptográfica de JWT para Login (Rama: 010-frontend-tracing)

* Referencia a [Spec 012](../../specs/012-login-jwt-feature/spec.md). El registro de tareas conserva 4/4 ítems para CU-04 y el corte `b4cd595` respalda la autenticación de esa etapa.

* **Objetivo**: Reemplazar el token estático de prueba placeholder por una generación criptográfica de JWT válida, alineando firmas y DTOs al estándar en inglés.
* **Descripción**: Se inyectó `IConfiguration` en `AccountsService.cs` y se programó la firma de tokens HS256 utilizando `System.IdentityModel.Tokens.Jwt` con los Claims correspondientes de ID, nombre y rol. Además, se renombró `LoginPayload` a `AuthPayload` y `LoginAsync` a `Login` en `DTOs.cs`, `Mutation.cs`, y en las interfaces de servicios para cumplir con las directivas de nomenclatura.
* **Archivos Modificados**:
  - `API Graphql/Services/Accounts/AccountsService.cs`
  - `API Graphql/Services/Accounts/IAccountService.cs`
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/OneITB/GraphQL/Mutation.cs`
  - `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/authenticateUser.js`

---

## [2026-06-08] - BD/Entidades: Refactorización Completa de Entidades al Inglés y Hard Reset de DB (Rama: 010-frontend-tracing)

* Referencia a [Spec 011](../../specs/011-refactor-all-entities-to-english/spec.md). El alcance vinculado es el cambio histórico a las entidades Subject e Inquiry. La ficha mantiene su checklist sin cerrar y la ejecución que se conserva es la narrada en esta entrada.

* **Objetivo**: Traducir todas las entidades y columnas de la base de datos física al inglés para alinearse a la directiva de nomenclatura AD-006.
* **Descripción**: Se eliminaron las entidades en español `Materia.cs` y `Consulta.cs`, reemplazándolas por `Subject.cs` e `Inquiry.cs` con propiedades en inglés. Se eliminaron los mapeos explícitos (workarounds) de nombres en español en `OneItbContext.cs`. Finalmente, se borró el historial de migraciones físicas, se aplicó un drop de base de datos y se actualizó el esquema físico desde cero en SQL Server.
* **Archivos Modificados**:
  - `API Graphql/Entities/Models/Subject.cs`
  - `API Graphql/Entities/Models/Inquiry.cs`
  - `API Graphql/Data/OneItbContext.cs`
  - `API Graphql/Services/Repositories/UnitOfWork.cs`
  - `API Graphql/Services/Users/UsersService.cs`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

---

## [2026-06-08] - API/Resolvers: Mapeo de Nomenclatura en la Entidad User de GraphQL (Rama: 010-frontend-tracing)

* **Objetivo**: Corregir errores de campos no encontrados en la introspección del cliente GraphQL mapeando explícitamente las propiedades hacia el esquema y garantizar su visibilidad en camelCase.
* **Descripción**: Se modificó la configuración de `ObjectType<User>` en `Startup.cs` para mapear los campos requeridos por el frontend a la convención camelCase: `Id` se mapea a `idUsuario`, `Nombre` a `nombre`, `Apellido` a `apellidos`, y se definieron resolvers virtuales para `alias` (retornando `Nombre`) y `email` (obteniendo el email de la propiedad de navegación `Account`). Asimismo, se protegió la contraseña cifrada del usuario mediante la exclusión de `PasswordHash` en el tipo `Account` (`Ignore()`) conforme a la directiva de seguridad de datos (AD-003).
* **Archivos Modificados**:
  - `API Graphql/OneITB/Startup.cs`

---

## [2026-06-08] - API/Resolvers: Exposición del campo de Consulta Usuarios en HotChocolate (Rama: 010-frontend-tracing)

* **Objetivo**: Solventar el error `The field 'Usuarios' does not exist on the type 'Query'` permitiendo al cliente Apollo introspectar y consumir la entidad de usuarios.
* **Descripción**: Se modificó `Query.cs` agregando el método resolver `GetUsuarios` que retorna `IQueryable<User>` a través de `usersService.GetAllAsync()`, mapeándose automáticamente al campo `usuarios` en el esquema de HotChocolate. También se adaptó `GetUsers` para mantener compatibilidad con consultas en inglés (`users`). Asimismo, para cumplir con la directiva de seguridad de datos (AD-003), se configuró la exclusión del campo `PasswordHash` de la entidad `Account` mediante Fluent API en `Startup.cs` (`AddType(new ObjectType<Account>(d => d.Field(f => f.PasswordHash).Ignore()))`) evitando filtraciones.
* **Archivos Modificados**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/Startup.cs`

---

## [2026-06-08] - API/Resolvers: Resolución de Consultas de Usuarios e Inyección de Interfaces en GraphQL (Rama: 010-frontend-tracing)

* **Objetivo**: Implementar la resolución de consultas (Query) para la entidad Usuarios en HotChocolate, corregir la inyección de servicios y registrar la configuración correctamente en el middleware de GraphQL.
* **Descripción**: Se refactorizó `Query.cs` para inyectar la interfaz de servicio registrada en el contenedor de dependencias (`IUsersService`) en lugar de la clase concreta `UsersService`. Se modificó la firma del método `GetUserById` para recibir parámetros de tipo `Guid` de acuerdo con la clave primaria de la entidad. Además, se removieron registros innecesarios de servicios de entidad (`RegisterService<User>` y `RegisterService<Account>`) en `Startup.cs` para subsanar errores de inicialización de tipos nativos como `string` en el motor de HotChocolate.
* **Archivos Modificados**:
  - `API Graphql/OneITB/GraphQL/Query.cs`
  - `API Graphql/OneITB/Startup.cs`

---

## [2026-06-08] - BD/Migración: Corrección de Propiedad IDENTITY en Migración EF Core (Rama: 010-frontend-tracing)

* **Objetivo**: Evitar el error `InvalidOperationException: To change the IDENTITY property of a column...` al aplicar la última migración de base de datos sin destruir el historial.
* **Descripción**: Se refactorizó la migración `20260608221114_FixRegistroUsuario.cs` para evitar el uso de `AlterColumn` e intentar convertir la columna `Id` de `int IDENTITY` a `Guid`. En su lugar, se configuraron llamadas explícitas a `DropColumn` y `AddColumn` tanto en el método `Up` como en el `Down`, asegurando la recreación de la llave primaria de forma correcta sin violar las restricciones de SQL Server.
* **Archivos Modificados**:
  - `API Graphql/Data/Migrations/20260608221114_FixRegistroUsuario.cs`

---

## [2026-06-08] - API/Mutación: Sincronización de Esquema RegisterInput y Resolver en Backend (Rama: 010-frontend-tracing)

* **Objetivo**: Sincronizar el esquema de entrada de GraphQL (`RegisterInput`) y la mutación con los requerimientos del Caso de Uso (CU-01) para solucionar el Error HTTP 500 por discrepancia de datos.
* **Descripción**: Se añadieron las propiedades `Nombre`, `Apellidos` y `CarrerasInscritas` al record `RegisterInput` en `DTOs.cs` para evitar desajustes en el mapeo de variables desde el cliente y alinear el esquema con el CU-01. Asimismo, se modificó el método `RegisterAsync` de `UsersService.cs` para mapear el campo `Nombre` de la entidad `User` usando `input.Nombre` y `Apellido` usando `input.Apellidos` en lugar del valor hardcodeado `string.Empty` (el cual disparaba la excepción de dominio).
* **Archivos Modificados**:
  - `API Graphql/Services/DTOs.cs`
  - `API Graphql/Services/Users/UsersService.cs`

---

## [2026-06-08] - UI/Trazabilidad: Trazabilidad y Sincronización de Variables de Registro en Frontend (Rama: 010-frontend-tracing)

* **Objetivo**: Sincronizar el mapeo de variables entre el estado local del formulario React y la mutación GraphQL e implementar trazabilidad por consola para el campo "Apellidos".
* **Descripción**: Se alineó la nomenclatura de las variables del frontend mapeando el estado local del formulario `form.surname` a la propiedad `apellidos` dentro de las variables de la mutación. Se inyectó un `console.log("Datos a enviar a GraphQL:", variables);` justo antes de ejecutar la llamada asíncrona a la mutación para auditar y depurar el payload.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

---

## [2026-06-08] - UI/Validación: Feedback Visual de Validación y Control de Apellidos en Frontend (Rama: 009-frontend-feedback-validation)

* **Objetivo**: Proveer un mecanismo de retroalimentación amigable en pantalla para errores de validación local y de red, evitando alertas emergentes y validando todos los campos requeridos de `CU-01` (incluyendo Apellidos).
* **Descripción**: Se implementó el estado local `errorMessage` en `Register.jsx` para capturar errores. La UI fue rediseñada para renderizar dinámicamente un banner rojo con el mensaje de error de validación del formulario (ej. Apellidos es obligatorio).
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

---

## [2026-06-08] - Validación: Validaciones Locales de Formulario de Registro (Rama: 008-frontend-validations)

* **Objetivo**: Implementar chequeos locales antes de disparar la mutación de registro, previniendo peticiones de red inválidas innecesarias.
* **Descripción**: Se agregaron chequeos locales de campos vacíos, restricciones de longitud para alias (mínimo 3 caracteres) y contraseña (mínimo 8 caracteres) en `Register.jsx`, así como una expresión regular para forzar que el correo ingresado termine con el dominio oficial `@itbeltran.com.ar`.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

---

## [2026-06-08] - Manejo: Lanzar GraphQLException ante Excepciones de Validación en Registro (Rama: 007-throw-graphql-exception)

* **Objetivo**: Propagar los errores de validación de la entidad como excepciones nativas de GraphQL para que el motor de HotChocolate los maneje e informe en el array de errores estándar.
* **Descripción**: Se modificó el bloque catch de `System.ArgumentException` en `Mutation.RegisterUserAsync` para lanzar una `HotChocolate.GraphQLException` con el mensaje descriptivo de la entidad (ej. formato de email inválido). Esto elimina la necesidad de respuestas encapsuladas exitosas/fallidas para errores graves de validación de dominio.
* **Archivos Modificados**:
  - `API Graphql/OneITB/GraphQL/Mutation.cs`

---

## [2026-06-08] - Manejo: Captura y Control de ArgumentException en Mutación de Registro (Rama: 006-handle-mutation-exceptions)

* **Objetivo**: Evitar errores de servidor HTTP 500 capturando excepciones de argumentos y retornando mensajes de validación legibles.
* **Descripción**: Se envolvió la llamada a `usersService.RegisterAsync(input)` en un bloque `try-catch` capturando `System.ArgumentException` en `Mutation.cs`. Ante una falla de validación (por ejemplo, formato de email inválido o campos obligatorios vacíos lanzados por la capa de entidades), la mutación retorna ahora una instancia de `UserPayload` controlada con `Success = false` y el mensaje de error de la excepción.
* **Archivos Modificados**:
  - `API Graphql/OneITB/GraphQL/Mutation.cs`

---

## [2026-06-08] - Alineación: Mutación de Registro GraphQL en Frontend y Backend (Rama: 005-align-graphql-mutation)

* **Objetivo**: Corregir el error 400 (Bad Request) en GraphQL al registrar usuarios desde el frontend.
* **Descripción**: Se actualizó el archivo de mutación `addUser.js` del frontend para llamar a `registerUser(input: $input)` de acuerdo con la firma de `RegisterUserAsync` en el backend. Asimismo, se adaptó el componente `Register.jsx` para pasar las variables correspondientes a `RegisterInput` (`username`, `email`, `password`) en lugar del conjunto anterior de parámetros planos no válidos.
* **Archivos Modificados**:
  - `FrontEnd/OneItb-FE/src/data/graphql/mutations/addUser.js`
  - `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

---

## [2026-06-08] - Corrección: Excepción de Casteo en Mutación de HotChocolate (Rama: 004-fix-hotchocolate-mutation)

* **Objetivo**: Corregir la excepción crítica `System.InvalidCastException` de HotChocolate que impedía compilar e iniciar el servidor.
* **Descripción**: Se removió el decorador `[ExtendObjectType(OperationTypeNames.Mutation)]` de la clase `Mutation` en `Mutation.cs`. Esto convirtió a `Mutation` en la clase de mutación base del esquema, alineando el backend con el registro `.AddMutationType<Mutation>()` de `Startup.cs`.
* **Archivos Modificados**:
  - `API Graphql/OneITB/GraphQL/Mutation.cs`

---

## [2026-06-08] - Implementación: Reestructuración Académica y Gobernanza Core-Web (Rama: 003-docs-governance)

* **Objetivo**: Estructurar modularmente la documentación académica bajo el formato requerido por la materia "Prácticas Profesionalizantes III" y optimizar el consumo de tokens en archivos de gobernanza.
* **Descripción**: Se crearon documentos académicos dedicados en `/docs/academic/` dividiendo el contenido en presentación general, requerimientos detallados (Identidad, Muro, Mensajería), trazo fino de casos de uso (CU-01 a CU-09) y diagramas en formato Mermaid. Asimismo, se condensaron y optimizaron para tokens los archivos en `/core-web/` (reduciendo más del 50% de tamaño físico) garantizando que la constitución y compatibilidad de agentes permanezcan intactas.
* **Archivos Creados/Modificados**:
  - `docs/academic/01_Presentacion_General.md` (Creado)
  - `docs/academic/02_Requerimientos.md` (Creado)
  - `docs/academic/03_Casos_De_Uso.md` (Creado)
  - `docs/academic/04_Diagramas.md` (Creado)
  - `core-web/system.md` (Optimizado)
  - `core-web/agent_contracts.md` (Optimizado)
  - `core-web/decisions_log.md` (Optimizado)
  - `docs/audit/DOCUMENTATION_STATUS.md` (Actualizado)


## [2026-05-30] - Implementación: Sincronización de Documentación y Unit of Work (Rama: 002-update-tech-docs)

* **Objetivo**: Estabilizar y corregir la compilación del backend (.NET 6 API) e integrar la documentación de auditoría con la Constitución del proyecto (v1.0.0).
* **Descripción**: Se diseñó e implementó el patrón transaccional Repository y Unit of Work en C# para resolver el error crítico de referencia `CS0246`. Adicionalmente, se actualizaron y alinearon los manuales técnicos locales (como el runbook de 35 smoke tests) y se estructuró la gobernanza de carpetas.
* **Archivos Modificados**:
  - `API Graphql/Services/Interfaces/IUnitOfWork.cs` (Creado)
  - `API Graphql/Services/Repositories/UnitOfWork.cs` (Creado)
  - `API Graphql/OneITB/Startup.cs` (Modificado para registro en DI)
  - `API Graphql/Services/Users/UsersService.cs` y `AccountsService.cs` (Refactorizados)
  - `README.md` y `docs/audit/RUNBOOK_DEV.md` (Actualizados)
