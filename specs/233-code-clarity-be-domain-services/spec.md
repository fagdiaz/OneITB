# Feature Specification: Spec 233 — Backend B3 — Servicios de Dominio (Académico, Empleo, Social, Chat y Moderación)

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Planificada bajo Single-Spec Execution Invariant; sin cambios de código hasta activación secuencial)*
**Module ID**: `B3` · **Stack**: `Backend` · **Archivos exactos**: **38** · **Modo**: `T` · **Auditor `R2`**: `gpt-6.2-astra`
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Lectura clara de flujo sin alterar comportamiento (Priority: P1)
Como desarrollador y estudiante presentando OneITB23, quiero que cada función/método con lógica no trivial dentro del módulo **B3** cuente con un comentario breve de una línea (`origen -> acción -> destino`, `<= 110` caracteres) y ordenamiento *top-down* seguro de helpers independientes, manteniendo 100 % idéntico el comportamiento en runtime.

**Why this priority**: Permite recorrer el dominio **B3** de punta a punta sin adivinar orígenes, responsabilidades ni efectos, con cero sobrecarga en compilado/bundle.
**Independent Test**: Ejecutar compilación de producción + suite focalizada del módulo + `git diff --check` + auditoría `R2` en Codex `gpt-6.2-astra` + `speckit-stabilize`.

**Acceptance Scenarios**:
1. **Given** los 38 archivos del módulo **B3**, **When** Codex `gpt-6.2-sol` aplica el estándar en micro-lotes de 1–3 archivos, **Then** cada símbolo elegible posee un comentario de 1 línea claro (`<= 110` chars) sin comentar getters/DTOs/POCOs triviales.
2. **Given** el módulo completado, **When** se ejecuta el gate local del stack, **Then** la compilación y las pruebas focalizadas pasan al 100 % sin advertencias ni regresiones.
3. **Given** el cierre del módulo, **When** Codex `gpt-6.2-astra` audita el diff en `read-only`, **Then** se ratifica `0` cambios funcionales, se registra la minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` y pasa `speckit-stabilize`.

### Edge Cases & Restricciones del Módulo
- Modo T habilitado: comentarios de 1 línea + reordenamiento top-down seguro (operaciones públicas de servicio arriba, helpers privados debajo en orden de uso). Preservar transacciones, `IsolationLevel`, `CancellationToken`, `AsNoTracking()` y citas de línea del simulacro.
- Preservar intactos firmas, contratos GraphQL/REST, atributos, directivas de compilador/lint, orden de middleware/DI y orden de React Hooks.
- Prohibido introducir `TDZ` (no mover `const`/`let` ni convertir arrow functions en `function` para forzar orden visual).
- Prohibido editar archivos fuera del inventario de esta spec.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Aplicar Modo **T** (comentarios de 1 línea `// <origen> -> <acción> -> <destino>` + reordenamiento *top-down* seguro de helpers independientes dentro del mismo archivo) exclusivamente sobre los **38 archivos** listados en el inventario de esta spec.
- **FR-002**: Respetar el formato `// <origen> -> <verbo + decisión> -> <destino>` (`<= 110` caracteres, español con identificadores técnicos en inglés) y omitir declaraciones puramente triviales.
- **FR-003**: Dividir la ejecución en micro-lotes de **1 a 3 archivos** para evitar deriva de contexto y errores de edición.
- **FR-004**: Aprobar el gate técnico del módulo (build + tests focalizados + `git diff --check`) antes del cierre.
- **FR-005**: Obtener auditoría breve `read-only` (módulo crítico de seguridad/contratos/realtime — auditoría `R2` en `Pool A · Canal 1 (gpt-6.2-astra, high)`), registrar la **minuta obligatoria** en `docs/audit/DEVELOPMENT_LOG.md` y aprobar `speckit-stabilize` antes de activar la siguiente spec.

## Inventario Exacto de Archivos del Módulo (38 archivos)

- `API Graphql/Services/Academic/AcademicSectionTypes.cs`
- `API Graphql/Services/Academic/AcademicService.cs`
- `API Graphql/Services/Academic/AcademicStudentPage.cs`
- `API Graphql/Services/Academic/IAcademicService.cs`
- `API Graphql/Services/Academic/InstitutionalEnrollmentModels.cs`
- `API Graphql/Services/Academic/IStudentEnrollmentService.cs`
- `API Graphql/Services/Academic/SelfDeclaredInstitutionalEnrollmentProvider.cs`
- `API Graphql/Services/Academic/StudentEnrollmentService.cs`
- `API Graphql/Services/Academic/UserCareerAssignmentService.cs`
- `API Graphql/Services/Jobs/ApplicationCv.cs`
- `API Graphql/Services/Jobs/CapturedApplicationCv.cs`
- `API Graphql/Services/Jobs/IJobService.cs`
- `API Graphql/Services/Jobs/JobOfferTopics.cs`
- `API Graphql/Services/Jobs/JobService.ApplicationCv.cs`
- `API Graphql/Services/Jobs/JobService.cs`
- `API Graphql/Services/LinkPreviews/ILinkPreviewService.cs`
- `API Graphql/Services/LinkPreviews/LinkPreviewService.cs`
- `API Graphql/Services/Messaging/IMessagingService.cs`
- `API Graphql/Services/Messaging/MessagingService.cs`
- `API Graphql/Services/Moderation/IModerationService.cs`
- `API Graphql/Services/Moderation/ModerationService.cs`
- `API Graphql/Services/Notifications/INotificationService.cs`
- `API Graphql/Services/Notifications/NotificationService.cs`
- `API Graphql/Services/Notifications/NotificationTopics.cs`
- `API Graphql/Services/Siu/ISiuIntegrationService.cs`
- `API Graphql/Services/Siu/MockSiuIntegrationService.cs`
- `API Graphql/Services/Siu/SiuGradeRecord.cs`
- `API Graphql/Services/Siu/SiuSyncResult.cs`
- `API Graphql/Services/Social/InquiryPage.cs`
- `API Graphql/Services/Social/ISocialGraphService.cs`
- `API Graphql/Services/Social/ISocialService.cs`
- `API Graphql/Services/Social/ReactionUserPage.cs`
- `API Graphql/Services/Social/SocialGraphService.cs`
- `API Graphql/Services/Social/SocialService.cs`
- `API Graphql/Services/Uploads/IUploadCleanupService.cs`
- `API Graphql/Services/Uploads/UploadCleanupOptions.cs`
- `API Graphql/Services/Uploads/UploadCleanupResult.cs`
- `API Graphql/Services/Uploads/UploadCleanupService.cs`

## Success Criteria *(mandatory)*
- **SC-001**: 100 % de los símbolos elegibles en los 38 archivos cumplen el estándar de 1 línea (`0` cambios de lógica).
- **SC-002**: Gate técnico del módulo en `PASS`, auditoría `R2` (`gpt-6.2-astra`) en `RATIFICADO` y `speckit-stabilize` aprobado sobre `feature/2026-12-08-code-clarity-final-polish`.
- **SC-003**: Minuta de **Spec 233** registrada en el tope de `docs/audit/DEVELOPMENT_LOG.md` y `/compact` ejecutado antes de la siguiente spec.