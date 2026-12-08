# Tasks: Spec 230 — Gobernanza de Claridad de Código, Higiene M0 y Pilotos

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [MASTER_INDEX.md](./MASTER_INDEX.md)
**Modo**: `L` (solo comentarios 1-línea en pilotos; gobernanza constitucional) · **Auditor `R2`**: `gpt-6.2-astra` (enmienda constitucional)

## Phase 1: Preparación y Aislamiento
- [x] T001 Crear/cambiar a la rama dedicada `feature/2026-12-08-code-clarity-final-polish` desde `847f36c` (preservando `release/2026-11-19-etapa-final-code-freeze`) y activar `specs/230-code-clarity-governance-and-hygiene` en `.specify/feature.json`
- [x] T002 Confirmar limpieza M0 (0 carpetas vacías accidentales salvo `App_Data/Acceptance`, 0 locks `~$*.docx`) y registrar decisión del titular sobre `scripts/scratch/` y `API Graphql/OneITB/.github/copilot-instructions.md` *(política conservadora por defecto bajo Code Freeze: ambos preservados salvo orden explícita)*

## Phase 2: Pilotos de Validación (Modo `L` con Codex `gpt-6.2-sol`, `high`)
- [x] T003 [US1] Piloto Frontend — agregar comentario 1-línea (`<= 110` chars) en `FrontEnd/OneItb-FE/src/utils/safeInternalPath.js`
- [x] T004 [US1] Validar Piloto Frontend en PowerShell 5.1: `Push-Location FrontEnd/OneItb-FE; try { npm.cmd run build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npm.cmd run test -- --run src/utils/safeInternalPath.test.js; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npx.cmd --yes oxlint@1.94.0 src/utils/safeInternalPath.js; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } } finally { Pop-Location }`
- [x] T005 [US1] Piloto Backend — agregar comentario 1-línea (`<= 110` chars) en `API Graphql/OneITB/Controllers/MessageAttachmentsController.cs` (verificar ausencia de `CallerLineNumber` y cotejar citas en `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`)
- [x] T006 [US1] Validar Piloto Backend en PowerShell 5.1: `dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore --filter "FullyQualifiedName~PrivateMessageAttachmentTests"; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }`

## Phase 3: Enmienda Constitucional `v2.2.0` y Propagación
- [x] T007 [US2] Incorporar **Principio XI (Claridad del flujo)** en `.specify/memory/constitution.md` (`v2.1.0 -> v2.2.0` con Sync Impact Report)
- [x] T008 [US2] Propagar referencia al Principio XI y regla de minuta automática en `AGENTS.md`, `GUIA_SPECKIT.md` y `docs/audit/DOCUMENTATION_STATUS.md`

## Phase 4: Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T009 Ejecutar `git diff --check` y verificar `0` cambios funcionales en ambos pilotos
- [x] T010 Ejecutar auditoría `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre pilotos y Constitución `v2.2.0` y resolver observaciones si existieran *(R2 `OBSERVADO` -> R3 `RATIFICADO` en `GOB-20261208-04-R3`)*
- [x] T011 **MINUTA OBLIGATORIA:** agregar entrada de cierre de **Spec 230** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (preservando todo el historial previo)
- [x] T012 Ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"`) tras marcar T001–T011 en `[x]`, ejecutar `/compact` preventivo y solicitar autorización explícita del titular para commit antes de activar **Spec 231**