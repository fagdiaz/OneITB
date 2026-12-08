# Tasks: Spec 235 — Backend B5 — Capa GraphQL (Query, Mutation, Subscription, DataLoaders y Tipos)

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **8** · **Micro-lotes (1–3 archivos)**: **3** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/235-code-clarity-be-graphql-layer` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs` (`+18`), `API Graphql/OneITB/GraphQL/JobOfferFilters.cs` (`+2`), `API Graphql/OneITB/GraphQL/MessagingTypes.cs` (excluido: DTO puro)
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/GraphQL/Mutation.cs` (`+67`), `API Graphql/OneITB/GraphQL/Mutations/UserInput.cs` (excluido: record puro), `API Graphql/OneITB/GraphQL/Mutations/UserPayload.cs` (excluido: record puro)
- [x] T004 [US1] Micro-lote 03 (2 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/GraphQL/Query.cs` (`+47`), `API Graphql/OneITB/GraphQL/Subscription.cs` (`+4`)

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T005 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario (`dotnet build -c Release` 0/0, `41/41` focales GraphQL excl. `VendorAdvisoryGHSA`, `+138/-0`, máx. `106` chars)
- [x] T006 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación (`R2` 30 hallazgos `R2-235-01..30` remediados -> `R3 RATIFICADO` contra `HEAD` `0ce07f2c`)
- [x] T007 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 235 (B5)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T008 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 8 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO`
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec