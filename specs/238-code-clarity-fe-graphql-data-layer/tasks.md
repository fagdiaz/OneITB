# Tasks: Spec 238 — Frontend F2 — Capa de Datos Apollo Client, Queries y Mutations GraphQL

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **29** · **Micro-lotes (1–3 archivos)**: **10** · **Auditor `R2`**: `gpt-6.2-sol`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/238-code-clarity-fe-graphql-data-layer` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/GeneralDataProvider.js`, `FrontEnd/OneItb-FE/src/data/graphql/chat.js`, `FrontEnd/OneItb-FE/src/data/graphql/employerRequests.js`
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`, `FrontEnd/OneItb-FE/src/data/graphql/jobs.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/academic.js`
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/mutations/addUser.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/admin.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/authenticateUser.js`
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/mutations/careers.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/employer.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/inquiries.js`
- [x] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/mutations/moderation.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/subjects.js`, `FrontEnd/OneItb-FE/src/data/graphql/mutations/updateProfile.js`
- [x] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/notifications.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/academic.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/admin.js`
- [x] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/queries/careers.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/certificates.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
- [x] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/queries/getUsers.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/linkPreview.js`
- [x] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/searchPublicProfiles.js`, `FrontEnd/OneItb-FE/src/data/graphql/queries/subjects.js` *(cerrado localmente tras cooldown 5h de Pool A)*
- [x] T011 [US1] Micro-lote 10 (2 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/data/graphql/social.js` *(cerrado localmente tras cooldown 5h de Pool A)*, `FrontEnd/OneItb-FE/src/data/mockData.js` *(excluido `+0/-0` como objeto declarativo puro)*

## Phase 3: Validación Local, Auditoría `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T012 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [x] T013 Ejecutar auditoría breve `read-only` cross-family (**Pool C · `Claude Sonnet 5.5`, `high` vía `agy` CLI**, fallback §X por cooldown 5h de Pool A) sobre el diff del módulo -> `RATIFICADO` (`0` hallazgos bloqueantes)
- [x] T014 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 238 (F2)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de auditoría; sin alterar historial previo)
- [x] T015 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"`), recomendar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 29 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas, ``oxlint@1.94.0`` y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` cross-family (**Pool C · `Claude Sonnet 5.5`, `high`**) en `RATIFICADO`
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` recomendado antes de activar la siguiente spec