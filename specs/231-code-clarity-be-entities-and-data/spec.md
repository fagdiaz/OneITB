# Feature Specification: Spec 231 — Backend B1 — Entidades de Dominio y Capa de Datos (EF Core / Seeder)

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Planificada bajo Single-Spec Execution Invariant; sin cambios de código hasta activación secuencial)*
**Module ID**: `B1` · **Stack**: `Backend` · **Archivos exactos**: **53** · **Modo**: `L` · **Auditor `R2`**: `gpt-6.2-sol`
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Lectura clara de flujo sin alterar comportamiento (Priority: P1)
Como desarrollador y estudiante presentando OneITB23, quiero que cada función/método con lógica no trivial dentro del módulo **B1** cuente con un comentario breve de una línea (`origen -> acción -> destino`, `<= 110` caracteres), manteniendo 100 % idéntico el comportamiento en runtime.

**Why this priority**: Permite recorrer el dominio **B1** de punta a punta sin adivinar orígenes, responsabilidades ni efectos, con cero sobrecarga en compilado/bundle.
**Independent Test**: Ejecutar compilación de producción + suite focalizada del módulo + `git diff --check` + auditoría `R2` en Codex `gpt-6.2-sol` + `speckit-stabilize`.

**Acceptance Scenarios**:
1. **Given** los 53 archivos del módulo **B1**, **When** Codex `gpt-6.2-sol` aplica el estándar en micro-lotes de 1–3 archivos, **Then** cada símbolo elegible posee un comentario de 1 línea claro (`<= 110` chars) sin comentar getters/DTOs/POCOs triviales.
2. **Given** el módulo completado, **When** se ejecuta el gate local del stack, **Then** la compilación y las pruebas focalizadas pasan al 100 % sin advertencias ni regresiones.
3. **Given** el cierre del módulo, **When** Codex `gpt-6.2-sol` audita el diff en `read-only`, **Then** se ratifica `0` cambios funcionales, se registra la minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` y pasa `speckit-stabilize`.

### Edge Cases & Restricciones del Módulo
- Modo L estricto: NO comentar propiedades POCO/getters triviales; documentar solo métodos con lógica real en `OneItbContext.cs`, `DbInitializer.cs` y `EnterpriseDemoSeeder.cs`. Cero cambios en configuración EF Core, claves foráneas `DeleteBehavior.Restrict` o migraciones.
- Preservar intactos firmas, contratos GraphQL/REST, atributos, directivas de compilador/lint, orden de middleware/DI y orden de React Hooks.
- Prohibido introducir `TDZ` (no mover `const`/`let` ni convertir arrow functions en `function` para forzar orden visual).
- Prohibido editar archivos fuera del inventario de esta spec.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Aplicar Modo **L** (estrictamente comentarios de 1 línea `// <origen> -> <acción> -> <destino>`; **0** reordenamientos de declaraciones) exclusivamente sobre los **53 archivos** listados en el inventario de esta spec.
- **FR-002**: Respetar el formato `// <origen> -> <verbo + decisión> -> <destino>` (`<= 110` caracteres, español con identificadores técnicos en inglés) y omitir declaraciones puramente triviales.
- **FR-003**: Dividir la ejecución en micro-lotes de **1 a 3 archivos** para evitar deriva de contexto y errores de edición.
- **FR-004**: Aprobar el gate técnico del módulo (build + tests focalizados + `git diff --check`) antes del cierre.
- **FR-005**: Obtener auditoría breve `read-only` (módulo rutinario de bajo riesgo — auditoría `R2` dosificada en `Pool A · Canal 2 (gpt-6.2-sol, high)`), registrar la **minuta obligatoria** en `docs/audit/DEVELOPMENT_LOG.md` y aprobar `speckit-stabilize` antes de activar la siguiente spec.

## Inventario Exacto de Archivos del Módulo (53 archivos)

- `API Graphql/Data/DbInitializer.cs`
- `API Graphql/Data/EnterpriseDemoSeeder.cs`
- `API Graphql/Data/OneItbContext.cs`
- `API Graphql/Data/Properties/AssemblyInfo.cs`
- `API Graphql/Entities/Abstracts/EntityModel.cs`
- `API Graphql/Entities/Enums/Countries.cs`
- `API Graphql/Entities/Enums/States.cs`
- `API Graphql/Entities/Models/AcademicProgress.cs`
- `API Graphql/Entities/Models/AcademicProgressStatus.cs`
- `API Graphql/Entities/Models/AcademicResource.cs`
- `API Graphql/Entities/Models/AcademicResourceCategory.cs`
- `API Graphql/Entities/Models/Account.cs`
- `API Graphql/Entities/Models/AuditLog.cs`
- `API Graphql/Entities/Models/Career.cs`
- `API Graphql/Entities/Models/Comment.cs`
- `API Graphql/Entities/Models/CommentReaction.cs`
- `API Graphql/Entities/Models/CommunityReport.cs`
- `API Graphql/Entities/Models/CourseSection.cs`
- `API Graphql/Entities/Models/EmployerEmailDeliveryStatus.cs`
- `API Graphql/Entities/Models/EmployerOnboardingOutboxMessage.cs`
- `API Graphql/Entities/Models/EmployerOutboxStatus.cs`
- `API Graphql/Entities/Models/EmployerRequest.cs`
- `API Graphql/Entities/Models/EmployerRequestStatus.cs`
- `API Graphql/Entities/Models/EnrollmentStanding.cs`
- `API Graphql/Entities/Models/Inquiry.cs`
- `API Graphql/Entities/Models/JobApplication.cs`
- `API Graphql/Entities/Models/JobApplicationCv.cs`
- `API Graphql/Entities/Models/JobApplicationStatus.cs`
- `API Graphql/Entities/Models/JobOffer.cs`
- `API Graphql/Entities/Models/MagicLink.cs`
- `API Graphql/Entities/Models/Message.cs`
- `API Graphql/Entities/Models/MessageAttachment.cs`
- `API Graphql/Entities/Models/ModerationAudit.cs`
- `API Graphql/Entities/Models/Notification.cs`
- `API Graphql/Entities/Models/NotificationPreference.cs`
- `API Graphql/Entities/Models/NotificationType.cs`
- `API Graphql/Entities/Models/PrivateUpload.cs`
- `API Graphql/Entities/Models/Reaction.cs`
- `API Graphql/Entities/Models/RegularStudentCertificate.cs`
- `API Graphql/Entities/Models/SectionEnrollment.cs`
- `API Graphql/Entities/Models/SectionGrade.cs`
- `API Graphql/Entities/Models/SectionInstructor.cs`
- `API Graphql/Entities/Models/SocialAttachment.cs`
- `API Graphql/Entities/Models/Subject.cs`
- `API Graphql/Entities/Models/SubjectPrerequisite.cs`
- `API Graphql/Entities/Models/User.cs`
- `API Graphql/Entities/Models/UserCareer.cs`
- `API Graphql/Entities/Models/UserCvEducation.cs`
- `API Graphql/Entities/Models/UserCvExperience.cs`
- `API Graphql/Entities/Models/UserCvLanguage.cs`
- `API Graphql/Entities/Models/UserCvProject.cs`
- `API Graphql/Entities/Models/UserCvSkill.cs`
- `API Graphql/Entities/Models/UserInteraction.cs`

## Success Criteria *(mandatory)*
- **SC-001**: 100 % de los símbolos elegibles en los 53 archivos cumplen el estándar de 1 línea (`0` cambios de lógica).
- **SC-002**: Gate técnico del módulo en `PASS`, auditoría `R2` (`gpt-6.2-sol`) en `RATIFICADO` y `speckit-stabilize` aprobado sobre `feature/2026-12-08-code-clarity-final-polish`.
- **SC-003**: Minuta de **Spec 231** registrada en el tope de `docs/audit/DEVELOPMENT_LOG.md` y `/compact` ejecutado antes de la siguiente spec.