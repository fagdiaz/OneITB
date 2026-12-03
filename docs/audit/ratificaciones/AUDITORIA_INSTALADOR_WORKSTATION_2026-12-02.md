# Auditoría y Ratificación del Instalador Modular de Workstation (Windows)

- **Fecha:** 2026-12-02
- **Auditor independiente (solo lectura):** Pool A · Canal 1 · `6.2 Astra` (`codex exec -s read-only`)
- **Integrador y verificación local:** Local AGY (Pool B) en Windows PowerShell 5.1 (.NET Framework 4.8)
- **Alcance auditado (6 archivos nuevos, 0 cambios a código de producción ni pruebas):**
  1. `scripts/Instalar-OneITB23.cmd`
  2. `scripts/setup-workstation.ps1`
  3. `scripts/workstation-setup/HardwareProfile.psm1`
  4. `scripts/workstation-setup/ToolChecks.psm1`
  5. `scripts/workstation-setup/RebootResume.psm1`
  6. `scripts/workstation-setup/StackProvisioner.psm1`
- **Veredicto consolidado:** **APROBADO (13/13 hallazgos cerrados + 0 referencias a IA/agentes/Speckit + 0 advertencias de verbos PowerShell)**

---

## 1. Matriz Consolidada de Hallazgos y Cierre (Rondas 1 a 4)

| ID | Severidad inicial | Descripción | Ronda de cierre | Evidencia de remediación |
|---|---|---|---|---|
| `SEC-01` | Crítica | Posible inyección por interpolación de rutas en `-Command` al abrir procesos | R2 (`CERRADO`) | `Start-Process -WorkingDirectory` con comandos constantes sin interpolar rutas de usuario (`StackProvisioner.psm1:498,512`). |
| `SEC-02` | Alta | Secretos pasados como argumentos de línea de comandos en `dotnet user-secrets set` | R2 (`CERRADO`) | Envío de mapa JSON por `stdin` UTF-8 sin BOM (`Set-DotnetUserSecretsFromMap`, `StackProvisioner.psm1:64-103`). |
| `SEC-03` | Alta | Interpolación `$` en `.env` (Docker Compose) y concatenación manual de cadena SQL | R2 (`CERRADO`) | `Format-DotEnvValue` / `ConvertFrom-DotEnvValue` (`$` -> `$$`) + `System.Data.SqlClient.SqlConnectionStringBuilder` (`StackProvisioner.psm1:42-62,155+`). |
| `PS-01` | Alta | `HttpClientHandler.ServerCertificateCustomValidationCallback` incompatible con PowerShell 5.1 | R2 (`CERRADO`) | Sonda HTTP 2xx nativa basada en `System.Net.HttpWebRequest` con `ServerCertificateValidationCallback` (`Wait-LocalHttpReady`). |
| `PS-02` | Media | Operador `&&` incompatible con Windows PowerShell 5.1 en instrucciones de cierre | R2 (`CERRADO`) | Reemplazado por `;` en mensajes de guía manual (`setup-workstation.ps1:375`). |
| `RES-01` | Alta | Chequeo de WSL2 ejecutado solo si faltaba Docker | R2 (`CERRADO`) | Chequeo independiente de WSL2 con captura explícita de errores (`ToolChecks.psm1`). |
| `RES-02` | Media | Pérdida de banderas CLI (`-SkipDocker`, `-SkipBuild`, `-OfflineMode`, `-StartApp`, `RepositoryRoot`) tras reinicio | R2 (`CERRADO`) | Persistencia y restauración de opciones en `%LOCALAPPDATA%\OneITB23\setup-state.json` con tope `ResumeAttempts <= 2` (`RebootResume.psm1`). |
| `RES-03` | Alta | Reinicio automático implícito en `-NonInteractive` y `shutdown /r /t 5` forzado | R2 (`CERRADO`) | Bandera explícita `-AllowAutoReboot` + `Restart-Computer` controlado con `try/catch`. |
| `RES-04` | Alta | Validación incompleta de `setup-state.json` (`{}`, `"false"`, arrays unitarios `[false]`/`[0]` desempaquetados por pipeline, `PSCustomObject` en guard de secretos, escritura no atómica) | R4 (`CERRADO`) | Escritura atómica vía archivo temporal + `Move-Item`; guard recursivo en `IDictionary`, `PSCustomObject` e `IEnumerable` con regex `(?i)(password|secret|token|jwt|connectionstring|apikey|credential)`; inspección directa de `$Obj.PSObject.Properties[$Name]` rechazando arrays unitarios, strings booleanos, negativos, overflow int32 y elementos no-string (`RebootResume.psm1:21-47,71-148`). |
| `RES-05` | Media | `endlocal` borraba `%EXIT_CODE%` antes de `exit /b` en el `.cmd` | R2 (`CERRADO`) | `endlocal & exit /b %EXIT_CODE%` en una misma línea (`Instalar-OneITB23.cmd:18`). |
| `OFF-01` | Media | `dotnet run` / EF podía disparar restore/compilación implícita sin conexión | R3 (`CERRADO`) | Verificación de binario precompilado (`Release`/`Debug`), compilación previa con `--no-restore` y arranque con `--no-build` (`StackProvisioner.psm1:479-495`). |
| `HW-01` | Media | Compilación implícita al iniciar backend sin acotar núcleos de CPU | R3 (`CERRADO`) | Compilación previa acotada con `-c Release --no-restore -m:$($HardwareProfile.DotnetMaxCpuCount)` (`StackProvisioner.psm1:491`). |
| `QA-01` | Media | Banner de éxito incondicional y fuga de `stdout` de `dotnet build` al pipeline rompiendo `$launchResult.AllReady` bajo `StrictMode` | R4 (`CERRADO`) | Redirección `2>&1 | ForEach-Object { Write-Host ... }` en línea 491; objeto único `{ BackendReady; FrontendReady; AllReady }`; banner honesto y `exit 3` cuando `!AllReady` (`StackProvisioner.psm1:491-548`, `setup-workstation.ps1:367-368`). |
| `HIGIENE` | N/A | Verbos aprobados PowerShell y cero rastros de IA/agentes en archivos de producto | R3 (`CERRADO`) | `ConvertFrom-DotEnvValue` / `Initialize-LocalSecretsConfigured` (`0` warnings de importación); `0` referencias a IA/agentes/Speckit en los 6 archivos. |

---

## 2. Evidencia de Verificación Local y en Memoria

- **Windows PowerShell 5.1 (`-CheckOnly`):** `EXIT=0`, `0` advertencias de verbos no aprobados (`HAS_VERB_WARNING=False`), `IMPORT_WARNINGS=0`.
- **Lanzador 1-clic (`Instalar-OneITB23.cmd -CheckOnly`):** `EXIT=0` verificado (`PASS_CMD_LAUNCHER_CHECKONLY=OK`).
- **Pruebas unitarias locales (PowerShell 5.1):**
  - Roundtrip `.env` con `$`, espacios, comillas y backslashes (`PASS_DOTENV_ROUNDTRIP=OK`).
  - Rechazo estricto de 8 payloads inválidos en `setup-state.json` (`{}`, `[false]`, `[0]`, `["path"]`, `"false"`, `-1`, `9999999999`, `[123]`) + rechazo de secreto anidado en `[PSCustomObject]` + roundtrip válido (`PASS_RES04_ALL_8_EDGE_CASES=OK`, `PASS_RES04_PSCUSTOMOBJECT_SECRET=OK`, `PASS_RES04_VALID_ROUNDTRIP=OK`).
  - `Wait-LocalHttpReady` sobre puerto cerrado en loopback devuelve `$false` limpio (`PASS_PS01_HTTP_PROBE=OK`).
  - Matriz de versiones Node.js (`20.19+`, `22.12+`, `24+`), guard de ruta `RunOnce`, perfil offline (`PASS_NODE_MATRIX=OK`, `PASS_RUNONCE_PATH_GUARD=OK`, `PASS_HW_PROFILE=OK`).
  - Limpieza posterior verificada: `0` residuos en `%LOCALAPPDATA%\OneITB23\setup-state.json` ni en `HKCU:\Software\Microsoft\Windows\CurrentVersion\RunOnce`.
- **Verificación independiente en memoria (`Pool A · 6.2 Astra`, Ronda 4):**
  - 11 casos negativos de `RES-04` validados en memoria sin escrituras a disco.
  - Simulación bajo `Set-StrictMode -Version Latest` de `Start-FullApplicationStack`: retorna exactamente 1 `[pscustomobject]` con `AllReady=False -> exit 3` y `AllReady=True -> exit 0`.

---

## 3. Ampliación Offline-First, Kit Portable y Política de Actualizaciones (Rondas R1–R2)

- **Auditor independiente (solo lectura — Fallback Constitución §X):** Subagente `research` en sesión aislada (`Pool B · Gemini 4 Pro · Razonamiento Alto`, activado por agotamiento temporal de ventana 5h de `Pool A · Codex` hasta 19:07 ART).
- **Archivos agregados/actualizados en la ampliación (0 referencias a IA/agentes en los 10 archivos de `scripts/`):**
  - `scripts/workstation-setup/baseline-versions.json`
  - `scripts/workstation-setup/OfflineKit.psm1`
  - `scripts/prepare-offline-kit.ps1`
  - `scripts/Preparar-Kit-Offline.cmd`
  - Actualizaciones modulares en `ToolChecks.psm1`, `RebootResume.psm1`, `StackProvisioner.psm1`, `setup-workstation.ps1` y `.gitignore` (`offline-kit/`).
- **Veredicto R2:** **APROBADO (8/8 hallazgos `AUD-01`–`AUD-08` cerrados, 0 errores AST, 0 verbos no aprobados, 0 fugas de pipeline, `AI_HITS=0`)**.

| ID | Severidad | Estado R2 | Cierre verificado |
|---|---|---|---|
| `AUD-01` | Crítica | **CERRADO** | `winget download --download-directory --source winget`, validación de `$LASTEXITCODE` y binarios generados en `OfflineKit.psm1`, y `exit 1` en `prepare-offline-kit.ps1` ante errores. |
| `AUD-02` | Alta | **CERRADO** | `OfflineFilePatterns` multi-patrón en `baseline-versions.json`, búsqueda recursiva filtrando `.exe`/`.msi` (ignorando `.yaml`) y rutas relativas reales en `SHA256SUMS.txt`. |
| `AUD-03` | Alta | **CERRADO** | Bloqueo de symlinks/junctions NTFS (`ReparsePoint`) desde el archivo hasta `KitRoot` y sobre `SHA256SUMS.txt`; rechazo de rutas absolutas/`..` (normalización estricta `^\./`). |
| `AUD-04` | Alta | **CERRADO** | Versión real de `Docker Desktop.exe` (`FileVersionInfo`), lista explícita `UpgradeToolKeys` y fallback seguro a `winget install` ante `-1978335212` al saltar de rama (`OpenJS.NodeJS.22` -> `OpenJS.NodeJS.LTS`). |
| `AUD-05` | Media | **CERRADO** | Bandera `$efRejected` impide fallback online si se rechaza integridad de `dotnet-ef.8.0.6.nupkg`; aislamiento con `--source ... --no-http-cache`. |
| `AUD-06` | Media | **CERRADO** | Allowlist `^[A-Za-z0-9._-]+$` y `--source winget` en `Get-WingetOnlineLatestVersion`. |
| `AUD-07` | Menor | **CERRADO** | `System32\msiexec.exe`, `try/catch` sobre `Start-Process` y `Format-ProcessArgToken`. |
| `AUD-08` | Menor | **CERRADO** | `-TimeoutSec 60` + limpieza parcial en descarga de `.nupkg` y excepción inmediata si `docker load -i` falla. |
