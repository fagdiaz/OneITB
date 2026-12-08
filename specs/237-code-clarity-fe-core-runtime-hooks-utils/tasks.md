# Tasks: Spec 237 — Frontend F1 — Núcleo de Arranque, Auth, Contextos, Hooks, Router y Utilidades

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **21** · **Micro-lotes (1–3 archivos)**: **7** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/237-code-clarity-fe-core-runtime-hooks-utils` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/App.jsx`, `FrontEnd/OneItb-FE/src/ApplicationRoot.jsx`, `FrontEnd/OneItb-FE/src/auth/microsoftEntra.js`
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/auth/microsoftEntraConfig.js`, `FrontEnd/OneItb-FE/src/auth/MicrosoftIdentityProvider.jsx`, `FrontEnd/OneItb-FE/src/auth/microsoftRedirectFlow.js`
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/bootstrap.jsx`, `FrontEnd/OneItb-FE/src/context/AuthContext.jsx`, `FrontEnd/OneItb-FE/src/context/AuthProvider.jsx`
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/context/ThemeContext.jsx`, `FrontEnd/OneItb-FE/src/hooks/useAuth.jsx`, `FrontEnd/OneItb-FE/src/hooks/useCvAtsPrint.ts`
- [x] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/hooks/useForm.jsx`, `FrontEnd/OneItb-FE/src/hooks/useInquiryPage.js`, `FrontEnd/OneItb-FE/src/hooks/usePointerSpotlight.js`
- [x] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/main.jsx`, `FrontEnd/OneItb-FE/src/router/Routing.jsx`, `FrontEnd/OneItb-FE/src/types/resume.ts`
- [x] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/utils/mediaParser.js`, `FrontEnd/OneItb-FE/src/utils/safeInternalPath.js`, `FrontEnd/OneItb-FE/src/utils/uploadFile.js`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T009 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [x] T010 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación
- [x] T011 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 237 (F1)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T012 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 21 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas, ``oxlint@1.94.0`` y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO`
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec