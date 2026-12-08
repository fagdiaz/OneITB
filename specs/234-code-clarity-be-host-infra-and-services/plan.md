# Implementation Plan: Spec 234 — Backend B4 — Infraestructura del Host, Email, Seguridad y Storage

**Feature directory:** `specs/234-code-clarity-be-host-infra-and-services`
**Branch:** `feature/2026-12-08-code-clarity-final-polish`
**Date:** 2026-12-08
**Specification:** [spec.md](./spec.md)
**Risk:** MEDIUM
**Code Freeze impact:** Explicitly approved final polish scope on dedicated branch `feature/2026-12-08-code-clarity-final-polish`

## 1. Summary
Aplica Modo **L** (estrictamente comentarios de 1 línea `// <origen> -> <acción> -> <destino>`; **0** reordenamientos de declaraciones) sobre los **32 archivos** de `API Graphql/OneITB/Infrastructure/`, `API Graphql/OneITB/Services/` (incl. `Email/`, `Security/`, `Storage/`, `UploadCleanupHostedService.cs`), ejecutando en micro-lotes atómicos de 1–3 archivos con **Codex (`gpt-6.2-sol`, `high`, `workspace-write`)**, validando localmente en PowerShell 5.1, cerrando con breve auditoría `read-only` (módulo crítico de seguridad/contratos/realtime — auditoría `R2` en `Pool A · Canal 1 (gpt-6.2-astra, high)`), minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md`, `speckit-stabilize` y `/compact`.

## 2. Technical Context
| Concern | Decision for this feature |
|---|---|
| Stack afectado | Backend — `API Graphql/OneITB/Infrastructure/`, `API Graphql/OneITB/Services/` (incl. `Email/`, `Security/`, `Storage/`, `UploadCleanupHostedService.cs`) (32 archivos) |
| Modo permitido | `L` (Solo comentarios 1-línea) |
| Enrutamiento Codex | Ejecutor: `gpt-6.2-sol` (`high`, `workspace-write`) · Auditor `R2`: `gpt-6.2-astra` (`high`, `read-only`) |
| Persistencia / Schema / Contratos | **0 cambios** (sin migraciones, sin cambios GraphQL/REST, sin cambios de firma) |
| Rendimiento | **0 overhead en runtime** (comentarios descartados en compilación IL / bundle Vite) |
| Notas de seguridad | Modo L estricto: archivos críticos de seguridad, rate limiting, storage Local/Cloudinary fail-closed, correo y health checks. No mover declaraciones ni tocar registros DI. |

## 3. Constitution Check
| Principle | Pre-design | Post-design | Plan evidence / decision |
|---|---|---|---|
| I–VI. Contratos, seguridad, datos, sesión, rendimiento | PASS | PASS | Cero alteración funcional verificada por diff estructural y tests |
| VII. Evidence and release truth | PASS | PASS | Build + tests focalizados + `git diff --check` + `speckit-stabilize` |
| IX. Single-spec execution | PASS | PASS | Única spec activa en `.specify/feature.json`; cierre completo antes de la siguiente |
| X. 3-pool routing & preventive context | PASS | PASS | `gpt-6.2-sol` (micro-lotes) → Local AGY (gate) → `gpt-6.2-astra` (`R2`) → minuta → `speckit-stabilize` → `/compact` |
| XI (propuesta `v2.2.0`). Claridad del flujo | PASS | PASS | Estándar `// <origen> -> <acción> -> <destino>` (`<= 110` chars) |

## 4. Comando Exacto de Verificación Local (PowerShell 5.1)

```powershell
dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore --filter "FullyQualifiedName~EmailDeliveryTests|FullyQualifiedName~FileStorageRegistrationTests|FullyQualifiedName~MagicLinkRateLimiterTests|FullyQualifiedName~LocalFileStorageServiceTests"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
```

### Compuerta de cierre de spec (`AGENTS.md §7.11`)
```powershell
powershell -ExecutionPolicy Bypass -File ".agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1" -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"
```

## 5. Criterio de Aceptación "0 Cambios Funcionales"
- En modo `L`: toda línea agregada debe ser únicamente comentario `//` (o línea en blanco de separación mínima), sin alterar expresiones ni orden de instrucciones.
- En modo `T`: primero revisar el diff de comentarios; luego, cualquier movimiento de método/`function` auxiliar debe listar explícitamente llamador y helper y preservar 100 % firma, atributos y cuerpo.