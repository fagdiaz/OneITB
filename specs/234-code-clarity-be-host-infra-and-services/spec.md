# Feature Specification: Spec 234 — Backend B4 — Infraestructura del Host, Email, Seguridad y Storage

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Planificada bajo Single-Spec Execution Invariant; sin cambios de código hasta activación secuencial)*
**Module ID**: `B4` · **Stack**: `Backend` · **Archivos exactos**: **32** · **Modo**: `L` · **Auditor `R2`**: `gpt-6.2-astra`
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Lectura clara de flujo sin alterar comportamiento (Priority: P1)
Como desarrollador y estudiante presentando OneITB23, quiero que cada función/método con lógica no trivial dentro del módulo **B4** cuente con un comentario breve de una línea (`origen -> acción -> destino`, `<= 110` caracteres), manteniendo 100 % idéntico el comportamiento en runtime.

**Why this priority**: Permite recorrer el dominio **B4** de punta a punta sin adivinar orígenes, responsabilidades ni efectos, con cero sobrecarga en compilado/bundle.
**Independent Test**: Ejecutar compilación de producción + suite focalizada del módulo + `git diff --check` + auditoría `R2` en Codex `gpt-6.2-astra` + `speckit-stabilize`.

**Acceptance Scenarios**:
1. **Given** los 32 archivos del módulo **B4**, **When** Codex `gpt-6.2-sol` aplica el estándar en micro-lotes de 1–3 archivos, **Then** cada símbolo elegible posee un comentario de 1 línea claro (`<= 110` chars) sin comentar getters/DTOs/POCOs triviales.
2. **Given** el módulo completado, **When** se ejecuta el gate local del stack, **Then** la compilación y las pruebas focalizadas pasan al 100 % sin advertencias ni regresiones.
3. **Given** el cierre del módulo, **When** Codex `gpt-6.2-astra` audita el diff en `read-only`, **Then** se ratifica `0` cambios funcionales, se registra la minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` y pasa `speckit-stabilize`.

### Edge Cases & Restricciones del Módulo
- Modo L estricto: archivos críticos de seguridad, rate limiting, storage Local/Cloudinary fail-closed, correo y health checks. No mover declaraciones ni tocar registros DI.
- Preservar intactos firmas, contratos GraphQL/REST, atributos, directivas de compilador/lint, orden de middleware/DI y orden de React Hooks.
- Prohibido introducir `TDZ` (no mover `const`/`let` ni convertir arrow functions en `function` para forzar orden visual).
- Prohibido editar archivos fuera del inventario de esta spec.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Aplicar Modo **L** (estrictamente comentarios de 1 línea `// <origen> -> <acción> -> <destino>`; **0** reordenamientos de declaraciones) exclusivamente sobre los **32 archivos** listados en el inventario de esta spec.
- **FR-002**: Respetar el formato `// <origen> -> <verbo + decisión> -> <destino>` (`<= 110` caracteres, español con identificadores técnicos en inglés) y omitir declaraciones puramente triviales.
- **FR-003**: Dividir la ejecución en micro-lotes de **1 a 3 archivos** para evitar deriva de contexto y errores de edición.
- **FR-004**: Aprobar el gate técnico del módulo (build + tests focalizados + `git diff --check`) antes del cierre.
- **FR-005**: Obtener auditoría breve `read-only` (módulo crítico de seguridad/contratos/realtime — auditoría `R2` en `Pool A · Canal 1 (gpt-6.2-astra, high)`), registrar la **minuta obligatoria** en `docs/audit/DEVELOPMENT_LOG.md` y aprobar `speckit-stabilize` antes de activar la siguiente spec.

## Inventario Exacto de Archivos del Módulo (32 archivos)

- `API Graphql/OneITB/Infrastructure/AuditSaveChangesInterceptor.cs`
- `API Graphql/OneITB/Infrastructure/CorrelationIdMiddleware.cs`
- `API Graphql/OneITB/Infrastructure/DatabaseReadinessHealthCheck.cs`
- `API Graphql/OneITB/Infrastructure/EmployerOnboardingDeliveryProcessor.cs`
- `API Graphql/OneITB/Infrastructure/EmployerOnboardingHostedService.cs`
- `API Graphql/OneITB/Infrastructure/EmployerOnboardingOptions.cs`
- `API Graphql/OneITB/Infrastructure/GraphQLErrorFilter.cs`
- `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs`
- `API Graphql/OneITB/Infrastructure/SecurityHeadersMiddleware.cs`
- `API Graphql/OneITB/Infrastructure/UnreadMessageReminderHostedService.cs`
- `API Graphql/OneITB/Services/Email/EmailDeliveryConfiguration.cs`
- `API Graphql/OneITB/Services/Email/PickupDirectoryEmailService.cs`
- `API Graphql/OneITB/Services/Email/SmtpEmailService.cs`
- `API Graphql/OneITB/Services/Email/SmtpEmailSettings.cs`
- `API Graphql/OneITB/Services/Security/EmployerRequestRateLimiter.cs`
- `API Graphql/OneITB/Services/Security/IMagicLinkRateLimiter.cs`
- `API Graphql/OneITB/Services/Security/InMemoryMagicLinkRateLimiter.cs`
- `API Graphql/OneITB/Services/Security/MagicLinkRateLimitKeyFactory.cs`
- `API Graphql/OneITB/Services/Security/MagicLinkRateLimitOptions.cs`
- `API Graphql/OneITB/Services/Security/MicrosoftEntraRateLimiting.cs`
- `API Graphql/OneITB/Services/Security/PublicRegistrationRateLimiter.cs`
- `API Graphql/OneITB/Services/Security/RedisMagicLinkRateLimiter.cs`
- `API Graphql/OneITB/Services/Storage/CloudinarySettings.cs`
- `API Graphql/OneITB/Services/Storage/CloudinaryStorageService.cs`
- `API Graphql/OneITB/Services/Storage/FileContentInspector.cs`
- `API Graphql/OneITB/Services/Storage/FileStorageOptions.cs`
- `API Graphql/OneITB/Services/Storage/FileStorageRegistration.cs`
- `API Graphql/OneITB/Services/Storage/FileStorageUnavailableException.cs`
- `API Graphql/OneITB/Services/Storage/IFileContentInspector.cs`
- `API Graphql/OneITB/Services/Storage/IFileStorageService.cs`
- `API Graphql/OneITB/Services/Storage/LocalFileStorageService.cs`
- `API Graphql/OneITB/Services/UploadCleanupHostedService.cs`

## Success Criteria *(mandatory)*
- **SC-001**: 100 % de los símbolos elegibles en los 32 archivos cumplen el estándar de 1 línea (`0` cambios de lógica).
- **SC-002**: Gate técnico del módulo en `PASS`, auditoría `R2` (`gpt-6.2-astra`) en `RATIFICADO` y `speckit-stabilize` aprobado sobre `feature/2026-12-08-code-clarity-final-polish`.
- **SC-003**: Minuta de **Spec 234** registrada en el tope de `docs/audit/DEVELOPMENT_LOG.md` y `/compact` ejecutado antes de la siguiente spec.