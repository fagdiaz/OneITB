# Implementation Plan: Spec 243 — Estabilización Final y Recertificación Same-SHA

**Feature directory:** `specs/243-code-clarity-final-stabilization-and-audit`
**Branch:** `feature/2026-12-08-code-clarity-final-polish`
**Date:** 2026-12-08
**Specification:** [spec.md](./spec.md)
**Risk:** MEDIUM
**Code Freeze impact:** Explicitly approved closeout gate

## 1. Summary
Cierra integralmente el programa de claridad de código (Specs 230–242) aplicando Constitución §IX y §X: reconcilia citas de línea y documentación canónica, registra la minuta final en `docs/audit/DEVELOPMENT_LOG.md`, cierra todas las tareas en `tasks.md` (requisito estricto de Gate 9 en `preflight_stabilize.ps1:315`), ejecuta la corrida oficial `speckit-stabilize -Certify` sobre árbol limpio (`WorkingTreeClean: true`) + `GOB12SqlConcurrency` por separado sobre el mismo SHA, y archiva la ratificación final `Pool A · 6.2 Astra`.

## 2. Comandos Oficiales de Recertificación (PowerShell 5.1)

### A. Preflight oficial certificador (ejecutar exclusivamente sobre el **SHA limpio** tras completar y marcar `[x]` `T001`–`T006` y crear el commit autorizado)
```powershell
powershell -ExecutionPolicy Bypass -File ".agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1" -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"
```

### B. Suite opt-in de concurrencia SQL Server 2022 (por separado, `RUNBOOK_DEV.md §3.3`)
```powershell
if ([string]::IsNullOrWhiteSpace($env:ONEITB_GOB12_SQL_ADMIN)) {
    throw 'Inyectar ONEITB_GOB12_SQL_ADMIN desde el almacén de secretos sin imprimir su valor.'
}
$project = "API Graphql/Tests/Services.Tests/Services.Tests.csproj"
try {
    $env:ONEITB_RUN_GOB12_SQL = 'true'
    dotnet test $project -c Release --no-restore --filter "Category=GOB12SqlConcurrency"
    if ($LASTEXITCODE -ne 0) { throw "Falló la suite SQL (salida $LASTEXITCODE)." }
} finally {
    Remove-Item Env:ONEITB_RUN_GOB12_SQL, Env:ONEITB_GOB12_SQL_ADMIN -ErrorAction SilentlyContinue
}
```