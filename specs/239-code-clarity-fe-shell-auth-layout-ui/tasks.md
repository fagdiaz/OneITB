# Tasks: Spec 239 — Frontend F3 — Componentes de Shell, Auth, Branding, Layout, UI y Usuario

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `T` · **Archivos exactos**: **32** · **Micro-lotes (1–3 archivos)**: **11** · **Auditor `R2`**: `gpt-6.2-sol`

## Phase 1: Activación y Baseline
- [ ] T001 Confirmar cierre de la spec anterior, activar `specs/239-code-clarity-fe-shell-auth-layout-ui` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `T`)
- [ ] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/auth/EmployerLogin.jsx`, `FrontEnd/OneItb-FE/src/Components/auth/MicrosoftInstitutionalLogin.jsx`, `FrontEnd/OneItb-FE/src/Components/auth/MicrosoftRedirectBoundary.jsx`
- [ ] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/auth/MicrosoftRedirectCallback.jsx`, `FrontEnd/OneItb-FE/src/Components/branding/BrandLockup.jsx`, `FrontEnd/OneItb-FE/src/Components/branding/BrandLogo.jsx`
- [ ] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/common/RevealOnScroll.jsx`, `FrontEnd/OneItb-FE/src/Components/institutional/ExternalInstitutionalLink.jsx`, `FrontEnd/OneItb-FE/src/Components/institutional/institutionalLinks.js`
- [ ] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/layout/Footer.jsx`, `FrontEnd/OneItb-FE/src/Components/layout/GlobalErrorBoundary.tsx`, `FrontEnd/OneItb-FE/src/Components/layout/InterfaceFailureView.tsx`
- [ ] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/layout/NotFound.jsx`, `FrontEnd/OneItb-FE/src/Components/layout/private/GlobalSearch.jsx`, `FrontEnd/OneItb-FE/src/Components/layout/private/Header.jsx`
- [ ] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/layout/private/Nav.jsx`, `FrontEnd/OneItb-FE/src/Components/layout/private/navigationItems.js`, `FrontEnd/OneItb-FE/src/Components/layout/private/PrivateLayout.jsx`
- [ ] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/layout/private/SideBar.jsx`, `FrontEnd/OneItb-FE/src/Components/layout/private/useProgressiveNavigation.js`, `FrontEnd/OneItb-FE/src/Components/layout/public/Header.jsx`
- [ ] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/layout/public/Nav.jsx`, `FrontEnd/OneItb-FE/src/Components/layout/public/PublicLayout.jsx`, `FrontEnd/OneItb-FE/src/Components/ui/Button.tsx`
- [ ] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/ui/Input.tsx`, `FrontEnd/OneItb-FE/src/Components/ui/MultiSelectDropdown.jsx`, `FrontEnd/OneItb-FE/src/Components/ui/SectionTitle.tsx`
- [ ] T011 [US1] Micro-lote 10 (3 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/ui/Textarea.tsx`, `FrontEnd/OneItb-FE/src/Components/user/Landing.jsx`, `FrontEnd/OneItb-FE/src/Components/user/Login.jsx`
- [ ] T012 [US1] Micro-lote 11 (2 arch.) — aplicar estándar Modo `T` en: `FrontEnd/OneItb-FE/src/Components/user/Logout.jsx`, `FrontEnd/OneItb-FE/src/Components/user/Register.jsx`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [ ] T013 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [ ] T014 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-sol`, `high`)** sobre el diff del módulo y resolver cualquier observación
- [ ] T015 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 239 (F3)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `T`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [ ] T016 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [ ] Todos los micro-lotes cubren exactamente los 32 archivos del inventario (`0` cambios fuera de alcance)
- [ ] Compilación, pruebas focalizadas, ``oxlint@1.94.0`` y `git diff --check` en `PASS`
- [ ] Breve auditoría `read-only` de **Codex (`gpt-6.2-sol`, `high`)** en `RATIFICADO`
- [ ] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [ ] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec