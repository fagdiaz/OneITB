# Tasks: Spec 240 — Frontend F4 — Componentes de Académico, Admin, Certificados, Empleos, Moderación y Onboarding

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `T` · **Archivos exactos**: **25** · **Micro-lotes (1–3 archivos)**: **9** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/240-code-clarity-fe-academic-admin-jobs` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `T`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/academic/AcademicDashboard.jsx`, `FrontEnd/OneItb-FE/src/Components/academic/AcademicStudentSelector.jsx`, `FrontEnd/OneItb-FE/src/Components/academic/CertificateExport.jsx`
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/admin/AdminDashboard.jsx`, `FrontEnd/OneItb-FE/src/Components/admin/CommentManagement.jsx`, `FrontEnd/OneItb-FE/src/Components/admin/EditUserModal.jsx`
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/admin/EmployerRequestManagement.jsx`, `FrontEnd/OneItb-FE/src/Components/admin/ModerationAuditManagement.jsx`, `FrontEnd/OneItb-FE/src/Components/admin/ModerationManagement.jsx`
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/admin/PublicationManagement.jsx`, `FrontEnd/OneItb-FE/src/Components/admin/SubjectManagement.jsx`, `FrontEnd/OneItb-FE/src/Components/admin/UserManagement.jsx`
- [x] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/certificates/PublicCertificate.jsx`, `FrontEnd/OneItb-FE/src/Components/jobs/ApplicationCvDialog.jsx`, `FrontEnd/OneItb-FE/src/Components/jobs/EmployerJobOffers.jsx`
- [x] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/jobs/employerNavigation.js`, `FrontEnd/OneItb-FE/src/Components/jobs/EmployerRequestForm.jsx`, `FrontEnd/OneItb-FE/src/Components/jobs/JobBoard.jsx`
- [x] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/moderation/ModerationDashboard.jsx`, `FrontEnd/OneItb-FE/src/Components/moderation/ReportModal.jsx`, `FrontEnd/OneItb-FE/src/Components/onboarding/academicEnrollmentCache.js`
- [x] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/onboarding/AcademicOnboarding.jsx`, `FrontEnd/OneItb-FE/src/Components/onboarding/AcademicOnboardingFrame.jsx`, `FrontEnd/OneItb-FE/src/Components/onboarding/academicOnboardingState.js`
- [x] T010 [US1] Micro-lote 09 (1 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/onboarding/RequireAcademicOnboarding.jsx`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T011 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [x] T012 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación *(fallback cross-family autorizado por Constitución §X.2 ante cooldown de Pool A hasta 21:34: `Pool C · Claude Sonnet 5.5 High` vía `agy` CLI → `RATIFICADO`, `0` bloqueantes)*
- [x] T013 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 240 (F4)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `T`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T014 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 25 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas, ``oxlint@1.94.0`` y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO` *(fallback cross-family `Pool C · Claude Sonnet 5.5 High`)*
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec