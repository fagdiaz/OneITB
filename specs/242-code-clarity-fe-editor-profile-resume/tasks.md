# Tasks: Spec 242 — Frontend F6 — Componentes de Editor Enriquecido, Perfil y CV ATS Imprimible

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `T` · **Archivos exactos**: **13** · **Micro-lotes (1–3 archivos)**: **5** · **Auditor `R2`**: `gpt-6.2-sol`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/242-code-clarity-fe-editor-profile-resume` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `T`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/editor/EducationForm.tsx`, `FrontEnd/OneItb-FE/src/Components/editor/ExperienceForm.tsx`, `FrontEnd/OneItb-FE/src/Components/editor/PersonalForm.tsx`
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/editor/ProjectsForm.tsx`, `FrontEnd/OneItb-FE/src/Components/editor/SkillsLanguagesForm.tsx`, `FrontEnd/OneItb-FE/src/Components/profile/AvatarEditorModal.jsx`
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/profile/CvEditorProfile.tsx`, `FrontEnd/OneItb-FE/src/Components/profile/profileCareerSelection.ts`, `FrontEnd/OneItb-FE/src/Components/profile/ProfileEditorSkeleton.tsx`
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/profile/profileEditorState.ts`, `FrontEnd/OneItb-FE/src/Components/profile/UserProfile.tsx`, `FrontEnd/OneItb-FE/src/Components/resume/cvAtsFixtures.ts`
- [x] T006 [US1] Micro-lote 05 (1 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/resume/CVATSPrintTemplate.tsx`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T007 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [x] T008 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-sol`, `high`)** sobre el diff del módulo y resolver cualquier observación *(fallback cross-family no bloqueante §X ejecutado en `Pool C · Claude Sonnet 5.5 High` vía `agy` CLI → `RATIFICADO`)*
- [x] T009 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 242 (F6)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `T`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T010 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 13 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas, ``oxlint@1.94.0`` y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-sol`, `high`)** en `RATIFICADO` *(fallback cross-family §X `Pool C · Claude Sonnet 5.5 High` → `RATIFICADO`)*
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec