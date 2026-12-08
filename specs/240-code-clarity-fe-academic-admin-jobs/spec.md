# Feature Specification: Spec 240 — Frontend F4 — Componentes de Académico, Admin, Certificados, Empleos, Moderación y Onboarding

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Planificada bajo Single-Spec Execution Invariant; sin cambios de código hasta activación secuencial)*
**Module ID**: `F4` · **Stack**: `Frontend` · **Archivos exactos**: **25** · **Modo**: `T` · **Auditor `R2`**: `gpt-6.2-astra`
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Lectura clara de flujo sin alterar comportamiento (Priority: P1)
Como desarrollador y estudiante presentando OneITB23, quiero que cada función/método con lógica no trivial dentro del módulo **F4** cuente con un comentario breve de una línea (`origen -> acción -> destino`, `<= 110` caracteres) y ordenamiento *top-down* seguro de helpers independientes, manteniendo 100 % idéntico el comportamiento en runtime.

**Why this priority**: Permite recorrer el dominio **F4** de punta a punta sin adivinar orígenes, responsabilidades ni efectos, con cero sobrecarga en compilado/bundle.
**Independent Test**: Ejecutar compilación de producción + suite focalizada del módulo + ``oxlint@1.94.0`` + `git diff --check` + auditoría `R2` en Codex `gpt-6.2-astra` + `speckit-stabilize`.

**Acceptance Scenarios**:
1. **Given** los 25 archivos del módulo **F4**, **When** Codex `gpt-6.2-sol` aplica el estándar en micro-lotes de 1–3 archivos, **Then** cada símbolo elegible posee un comentario de 1 línea claro (`<= 110` chars) sin comentar getters/DTOs/POCOs triviales.
2. **Given** el módulo completado, **When** se ejecuta el gate local del stack, **Then** la compilación y las pruebas focalizadas pasan al 100 % sin advertencias ni regresiones.
3. **Given** el cierre del módulo, **When** Codex `gpt-6.2-astra` audita el diff en `read-only`, **Then** se ratifica `0` cambios funcionales, se registra la minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` y pasa `speckit-stabilize`.

### Edge Cases & Restricciones del Módulo
- Modo T seguro: comentarios de 1 línea + reordenamiento top-down solo de helpers `function` independientes. Preservar guards de roles, modales WCAG AA (foco/Escape) y orden de Hooks.
- Preservar intactos firmas, contratos GraphQL/REST, atributos, directivas de compilador/lint, orden de middleware/DI y orden de React Hooks.
- Prohibido introducir `TDZ` (no mover `const`/`let` ni convertir arrow functions en `function` para forzar orden visual).
- Prohibido editar archivos fuera del inventario de esta spec.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Aplicar Modo **T** (comentarios de 1 línea `// <origen> -> <acción> -> <destino>` + reordenamiento *top-down* seguro de helpers independientes dentro del mismo archivo) exclusivamente sobre los **25 archivos** listados en el inventario de esta spec.
- **FR-002**: Respetar el formato `// <origen> -> <verbo + decisión> -> <destino>` (`<= 110` caracteres, español con identificadores técnicos en inglés) y omitir declaraciones puramente triviales.
- **FR-003**: Dividir la ejecución en micro-lotes de **1 a 3 archivos** para evitar deriva de contexto y errores de edición.
- **FR-004**: Aprobar el gate técnico del módulo (build + tests focalizados + ``oxlint@1.94.0`` + `git diff --check`) antes del cierre.
- **FR-005**: Obtener auditoría breve `read-only` (módulo crítico de seguridad/contratos/realtime — auditoría `R2` en `Pool A · Canal 1 (gpt-6.2-astra, high)`), registrar la **minuta obligatoria** en `docs/audit/DEVELOPMENT_LOG.md` y aprobar `speckit-stabilize` antes de activar la siguiente spec.

## Inventario Exacto de Archivos del Módulo (25 archivos)

- `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`
- `FrontEnd/OneItb-FE/src/Components/academic/AcademicStudentSelector.jsx`
- `FrontEnd/OneItb-FE/src/Components/academic/CertificateExport.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/AdminDashboard.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/CommentManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/EditUserModal.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/EmployerRequestManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/ModerationAuditManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/ModerationManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/PublicationManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx`
- `FrontEnd/OneItb-FE/src/Components/certificates/PublicCertificate.jsx`
- `FrontEnd/OneItb-FE/src/Components/jobs/ApplicationCvDialog.jsx`
- `FrontEnd/OneItb-FE/src/Components/jobs/EmployerJobOffers.jsx`
- `FrontEnd/OneItb-FE/src/Components/jobs/employerNavigation.js`
- `FrontEnd/OneItb-FE/src/Components/jobs/EmployerRequestForm.jsx`
- `FrontEnd/OneItb-FE/src/Components/jobs/JobBoard.jsx`
- `FrontEnd/OneItb-FE/src/Components/moderation/ModerationDashboard.jsx`
- `FrontEnd/OneItb-FE/src/Components/moderation/ReportModal.jsx`
- `FrontEnd/OneItb-FE/src/Components/onboarding/academicEnrollmentCache.js`
- `FrontEnd/OneItb-FE/src/Components/onboarding/AcademicOnboarding.jsx`
- `FrontEnd/OneItb-FE/src/Components/onboarding/AcademicOnboardingFrame.jsx`
- `FrontEnd/OneItb-FE/src/Components/onboarding/academicOnboardingState.js`
- `FrontEnd/OneItb-FE/src/Components/onboarding/RequireAcademicOnboarding.jsx`

## Success Criteria *(mandatory)*
- **SC-001**: 100 % de los símbolos elegibles en los 25 archivos cumplen el estándar de 1 línea (`0` cambios de lógica).
- **SC-002**: Gate técnico del módulo en `PASS`, auditoría `R2` (`gpt-6.2-astra`) en `RATIFICADO` y `speckit-stabilize` aprobado sobre `feature/2026-12-08-code-clarity-final-polish`.
- **SC-003**: Minuta de **Spec 240** registrada en el tope de `docs/audit/DEVELOPMENT_LOG.md` y `/compact` ejecutado antes de la siguiente spec.