#Requires -Version 5.1
<#
.SYNOPSIS
    Instalador, verificador y lanzador modular de OneITB23 para Windows.
.DESCRIPTION
    Verifica hardware, conectividad, runtimes (.NET 8, dotnet-ef 8.0.6, Node 20/22,
    Git, Docker Desktop, WSL2), instala faltantes via winget, gestiona reinicio con
    reanudacion automatica (HKCU RunOnce + estado en %LOCALAPPDATA%\OneITB23),
    configura secretos locales fuera de Git, aplica migraciones EF Core, compila
    backend/frontend respetando la capacidad de la PC y ofrece levantar el stack completo.
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts/setup-workstation.ps1 -CheckOnly
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts/setup-workstation.ps1 -InstallMissing
#>
[CmdletBinding()]
param(
    [switch]$CheckOnly,
    [switch]$OneClick,
    [switch]$NoBrowser,
    [switch]$InstallMissing,
    [switch]$Resume,
    [switch]$StartApp,
    [switch]$SkipDocker,
    [switch]$SkipBuild,
    [switch]$OfflineMode,
    [switch]$SkipOnlineUpdateCheck,
    [switch]$NonInteractive,
    [switch]$AllowAutoReboot,
    [string]$OfflineKitPath = '',
    [string]$RepositoryRoot = ''
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$scriptFullPath = $MyInvocation.MyCommand.Path
$scriptDir = Split-Path -Parent $scriptFullPath

# Import modular components
$modulesDir = Join-Path $scriptDir 'workstation-setup'
Import-Module (Join-Path $modulesDir 'HardwareProfile.psm1') -Force
Import-Module (Join-Path $modulesDir 'OfflineKit.psm1') -Force
Import-Module (Join-Path $modulesDir 'ToolChecks.psm1') -Force
Import-Module (Join-Path $modulesDir 'RebootResume.psm1') -Force
Import-Module (Join-Path $modulesDir 'StackProvisioner.psm1') -Force

# Direct invocations without a mode keep the interactive installer.
if (-not $CheckOnly -and -not $InstallMissing -and -not $Resume) {
    $InstallMissing = $true
}

# Handle post-reboot automatic resume state BEFORE resolving RepositoryRoot (RES-02)
$resumeState = $null
$resumeAttempts = 0
$installPolicy = 'CertifiedOffline'
$upgradeToolKeys = @()
if ($Resume) {
    Unregister-OneItbResumeOnBoot
    $resumeState = Get-OneItbSetupState
    if ($null -ne $resumeState) {
        if ([string]::IsNullOrWhiteSpace($RepositoryRoot) -and (Test-Path -LiteralPath $resumeState.RepositoryRoot)) {
            $RepositoryRoot = $resumeState.RepositoryRoot
        }
        if ($resumeState.SkipDocker) { $SkipDocker = $true }
        if ($resumeState.SkipBuild) { $SkipBuild = $true }
        if ($resumeState.OfflineMode) { $OfflineMode = $true }
        if ($resumeState.StartApp) { $StartApp = $true }
        if ($resumeState.OneClick) { $OneClick = $true }
        if (-not [string]::IsNullOrWhiteSpace($resumeState.InstallPolicy)) {
            $installPolicy = $resumeState.InstallPolicy
        }
        if (-not $PSBoundParameters.ContainsKey('OfflineKitPath') -and (-not [string]::IsNullOrWhiteSpace($resumeState.OfflineKitPath))) {
            $OfflineKitPath = $resumeState.OfflineKitPath
        }
        $resumeAttempts = [int]$resumeState.ResumeAttempts + 1
    }
    $InstallMissing = $true
}

if ([string]::IsNullOrWhiteSpace($RepositoryRoot)) {
    $RepositoryRoot = Split-Path -Parent $scriptDir
}
$RepositoryRoot = (Resolve-Path -LiteralPath $RepositoryRoot).Path

if ($OneClick) {
    $NonInteractive = $true
    $StartApp = $true
    $SkipOnlineUpdateCheck = $true
}

$sqlPort = 1433
$composeProfileArgs = @()
$profilePath = Join-Path $RepositoryRoot '.oneitb-workstation.json'
if (Test-Path -LiteralPath $profilePath -PathType Leaf) {
    $profile = Get-Content -LiteralPath $profilePath -Raw | ConvertFrom-Json
    if ($profile.Directory -notmatch '^\.[A-Za-z0-9-]+$' -or
        $profile.ComposeProject -notmatch '^[a-z0-9][a-z0-9_-]*$' -or
        $profile.SqlPort -isnot [int] -or $profile.SqlPort -lt 1024 -or $profile.SqlPort -gt 65535 -or
        $profile.PreserveUploads -isnot [bool]) {
        throw 'Configuracion invalida en .oneitb-workstation.json.'
    }
    $profileDir = Join-Path $RepositoryRoot $profile.Directory
    $override = Join-Path $profileDir 'compose.yml'
    if (-not (Test-Path -LiteralPath $override -PathType Leaf)) {
        throw "Falta el archivo Compose del perfil local: $override"
    }
    $env:APPDATA = Join-Path $profileDir 'appdata'
    if ($profile.PreserveUploads) { $env:UploadCleanup__Enabled = 'false' }
    $sqlPort = $profile.SqlPort
    $composeProfileArgs = @('-p', $profile.ComposeProject, '--env-file', (Join-Path $RepositoryRoot '.env'),
        '-f', (Join-Path $RepositoryRoot 'docker-compose.yml'), '-f', $override)
}

try {
    if ($Host.UI -and $Host.UI.RawUI) {
        $Host.UI.RawUI.WindowTitle = if ($Resume) {
            'OneITB - Reanudando instalacion tras reinicio...'
        }
        elseif ($CheckOnly) {
            'OneITB - Verificacion de entorno'
        }
        else {
            'OneITB - Instalador y Puesta en Marcha'
        }
    }
}
catch {
    # Non-interactive host without RawUI
}

function Show-PrerequisitesReport {
    param([pscustomobject]$St, [switch]$SkipDockerFlag)

    Write-StatusLine -Level $(if ($St.HasGit) { 'OK' } else { 'MISS' }) -Label 'Git' -Detail $(if ($St.HasGit) { $St.GitVersion } else { 'No instalado' })
    Write-StatusLine -Level $(if ($St.HasDotnet8) { 'OK' } else { 'MISS' }) -Label '.NET 8 SDK/Runtime' -Detail $St.DotnetDetail
    Write-StatusLine -Level $(if ($St.HasDotnetEf) { 'OK' } else { 'MISS' }) -Label 'dotnet-ef CLI' -Detail $(if ($St.HasDotnetEf) { "v$($St.DotnetEfVersion)" } else { 'No instalado (requiere 8.0.6)' })
    Write-StatusLine -Level $(if ($St.HasNodeSupported -and $St.HasNpm) { 'OK' } else { 'MISS' }) -Label 'Node.js + npm' -Detail $(if ($St.NodeVersion) { "$($St.NodeVersion) / npm $($St.NpmVersion)$(if(-not $St.HasNodeSupported){' (requiere >=20.19 o >=22.12)'})" } else { 'No instalado' })

    if (-not $SkipDockerFlag) {
        Write-StatusLine -Level $(if ($St.HasWsl) { 'OK' } else { 'MISS' }) -Label 'WSL2 (Windows)' -Detail $(if ($St.HasWsl) { 'Habilitado' } else { 'No habilitado (requerido por Docker Desktop)' })
        $dockerLevel = if ($St.DockerEngineRunning) { 'OK' } elseif ($St.HasDockerInstalled) { 'WARN' } else { 'MISS' }
        $dockerDetail = if ($St.DockerEngineRunning) { "$($St.DockerVersion) (motor activo)" } elseif ($St.HasDockerInstalled) { "$($St.DockerVersion) (instalado, motor detenido)" } else { 'No instalado' }
        Write-StatusLine -Level $dockerLevel -Label 'Docker Desktop' -Detail $dockerDetail
    }
    else {
        Write-StatusLine -Level 'INFO' -Label 'Docker Desktop' -Detail 'Omitido por parametro -SkipDocker'
    }

    Write-StatusLine -Level $(if ($St.HasTrustedCert) { 'OK' } else { 'WARN' }) -Label 'Certificado HTTPS Dev' -Detail $(if ($St.HasTrustedCert) { 'Confiado en el equipo' } else { 'Pendiente (dotnet dev-certs https --trust)' })
    Write-StatusLine -Level $(if ($St.HasBackendRestore) { 'OK' } else { 'WARN' }) -Label 'Dependencias Backend' -Detail $(if ($St.HasBackendRestore) { 'Paquetes NuGet restaurados' } else { 'Pendiente (dotnet restore)' })
    Write-StatusLine -Level $(if ($St.HasNodeModules) { 'OK' } else { 'WARN' }) -Label 'Dependencias Frontend' -Detail $(if ($St.HasNodeModules) { 'node_modules presente' } else { 'Pendiente (npm ci)' })
    Write-StatusLine -Level $(if ($St.EnvConfigured) { 'OK' } else { 'WARN' }) -Label 'Archivo .env local' -Detail $(if ($St.EnvConfigured) { 'Configurado (excluido de Git)' } else { 'Pendiente o con contrasena placeholder' })

    $secOk = ($St.MissingSecretKeys.Count -eq 0)
    Write-StatusLine -Level $(if ($secOk) { 'OK' } else { 'WARN' }) -Label 'dotnet user-secrets' -Detail $(if ($secOk) { '3/3 claves locales presentes' } else { "Faltan: $($St.MissingSecretKeys -join ', ')" })
}

$totalStages = 6
Write-SetupBanner

if ($Resume) {
    if ($null -ne $resumeState) {
        Write-Host ''
        Write-Host "  >>> REANUDANDO INSTALACION AUTOMATICAMENTE TRAS REINICIO (intento $resumeAttempts/2) <<<" -ForegroundColor Green
        if ($resumeState.InstalledBeforeReboot.Count -gt 0) {
            Write-Host ("  Herramientas instaladas antes del reinicio: " + ($resumeState.InstalledBeforeReboot -join ', ')) -ForegroundColor Cyan
        }
        Write-Host '  Verificando cambios del sistema y continuando con las etapas restantes...' -ForegroundColor Gray
    }
    else {
        Write-Host '  [INFO] Modo -Resume sin estado previo valido; se ejecutara verificacion completa.' -ForegroundColor Cyan
    }
}

# ========================================================================
# STAGE 1: Hardware Profile, Connectivity & Offline Kit Discovery
# ========================================================================
Write-StageHeader -Step 1 -Total $totalStages -Title 'Diagnostico de Hardware, Conectividad y Kit Offline'
$baseline = Get-OneItbBaselineManifest
$hw = Get-WorkstationHardwareProfile -RepositoryRoot $RepositoryRoot -ForceOffline:$OfflineMode
$offlineKit = Find-OneItbOfflineKit -RepositoryRoot $RepositoryRoot -ExplicitPath $OfflineKitPath
$explicitKitRequested = $PSBoundParameters.ContainsKey('OfflineKitPath') -or (-not [string]::IsNullOrWhiteSpace($OfflineKitPath))
if ($explicitKitRequested) {
    if ([string]::IsNullOrWhiteSpace($OfflineKitPath)) {
        throw 'El parametro -OfflineKitPath no puede estar vacio.'
    }
    $resolvedExplicitKit = Resolve-Path -LiteralPath $OfflineKitPath -ErrorAction SilentlyContinue
    if (-not $offlineKit.Found -or $null -eq $resolvedExplicitKit -or
        -not $resolvedExplicitKit.Path.Equals($offlineKit.KitRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "El kit offline especificado no es valido o ya no esta disponible: $OfflineKitPath"
    }
}

Write-StatusLine -Level 'INFO' -Label 'Repositorio' -Detail $RepositoryRoot
Write-StatusLine -Level 'INFO' -Label 'Hardware detectado' -Detail "$($hw.CpuCores) nucleos logicos | $($hw.TotalRamGb) GB RAM | $($hw.FreeDiskGb) GB libres en disco"
Write-StatusLine -Level 'INFO' -Label 'Perfil adaptativo' -Detail "$($hw.Tier) - $($hw.TierLabel)"
Write-StatusLine -Level 'INFO' -Label 'Limites de carga' -Detail "dotnet -m:$($hw.DotnetMaxCpuCount) | npm maxsockets=$($hw.NpmMaxSockets) | arranque escalonado $($hw.StartupStaggerMs) ms"
Write-StatusLine -Level $(if ($hw.IsOnline) { 'OK' } else { 'WARN' }) -Label 'Conectividad Internet' -Detail $(if ($hw.IsOnline) { 'Online (modo offline-first con deteccion de actualizaciones)' } else { 'OFFLINE (usando kit/caches locales)' })
if ($offlineKit.Found) {
    $kitParts = @()
    if (-not [string]::IsNullOrWhiteSpace($offlineKit.InstallersDir)) { $kitParts += 'instaladores' }
    if (-not [string]::IsNullOrWhiteSpace($offlineKit.NugetCacheDir)) { $kitParts += 'NuGet' }
    if (-not [string]::IsNullOrWhiteSpace($offlineKit.NpmCacheDir)) { $kitParts += 'npm' }
    if (-not [string]::IsNullOrWhiteSpace($offlineKit.DockerSqlTarPath)) { $kitParts += 'SQL-Docker' }
    Write-StatusLine -Level 'OK' -Label 'Kit Offline local' -Detail "$($offlineKit.KitRoot) ($($kitParts -join ', '))"
}
else {
    Write-StatusLine -Level 'INFO' -Label 'Kit Offline local' -Detail 'No detectado (opcional: crear con scripts\Preparar-Kit-Offline.cmd)'
}

if ($hw.DiskWarning) {
    Write-StatusLine -Level 'WARN' -Label 'Espacio en disco' -Detail "Menos de 10 GB libres ($($hw.FreeDiskGb) GB). Docker SQL Server requiere espacio adicional."
}
if ($hw.Tier -eq 'LowResource') {
    Write-Host "  [TIP] Equipo con recursos acotados: si usa WSL2/Docker, conviene limitar memoria en %USERPROFILE%\.wslconfig (memory=$($hw.RecommendedWslMemoryGb)GB)." -ForegroundColor Yellow
}

# ========================================================================
# STAGE 2: Prerequisites Audit
# ========================================================================
Write-StageHeader -Step 2 -Total $totalStages -Title 'Verificacion de Herramientas y Dependencias'
$status = Get-WorkstationPrerequisites -RepositoryRoot $RepositoryRoot
Show-PrerequisitesReport -St $status -SkipDockerFlag:$SkipDocker

$missingCoreTools = @()
if (-not $status.HasGit) { $missingCoreTools += 'Git' }
if (-not $status.HasDotnet8) { $missingCoreTools += '.NET 8 SDK' }
if (-not $status.HasDotnetEf) { $missingCoreTools += 'dotnet-ef 8.0.6' }
if (-not $status.HasNodeSupported -or -not $status.HasNpm) { $missingCoreTools += 'Node.js LTS + npm' }
if (-not $SkipDocker) {
    if (-not $status.HasWsl) { $missingCoreTools += 'WSL2' }
    if (-not $status.HasDockerInstalled) { $missingCoreTools += 'Docker Desktop' }
}

if ($CheckOnly) {
    Write-Host ''
    $allReady = ($missingCoreTools.Count -eq 0) -and $status.HasTrustedCert -and $status.HasBackendRestore -and $status.HasNodeModules -and $status.EnvConfigured -and ($status.MissingSecretKeys.Count -eq 0) -and ($SkipDocker -or $status.DockerEngineRunning)
    if ($allReady) {
        Write-Host 'RESULTADO CHECK-ONLY: ENTORNO LISTO PARA EJECUTAR ONEITB23.' -ForegroundColor Green
        exit 0
    }
    else {
        Write-Host 'RESULTADO CHECK-ONLY: FALTAN COMPONENTES O CONFIGURACION LOCAL.' -ForegroundColor Yellow
        if ($missingCoreTools.Count -gt 0) {
            Write-Host ("  Herramientas faltantes: " + ($missingCoreTools -join ', ')) -ForegroundColor Red
        }
        Write-Host '  Ejecute scripts\Instalar-OneITB23.cmd (o setup-workstation.ps1 -InstallMissing) para completar automaticamente.' -ForegroundColor Cyan
        exit 2
    }
}

# ========================================================================
# STAGE 3: Offline-First Policy, Tool Installation & Reboot Orchestration
# ========================================================================
if ($OneClick) { Assert-OneItbPortsAvailable }

Write-StageHeader -Step 3 -Total $totalStages -Title 'Politica de Versiones, Instalacion y Control de Reinicio'

$installedNow = @()
$rebootRequired = $false

# When online and not resuming an already-authorized session, check whether newer versions exist vs preloaded/certified baseline
if ($hw.IsOnline -and (-not $Resume) -and (-not $SkipOnlineUpdateCheck)) {
    Write-Host '  -> Comparando versiones precargadas/certificadas contra actualizaciones disponibles en internet...' -ForegroundColor Cyan
    $updateComparison = Get-OnlineUpdateComparison -Status $status -Baseline $baseline -SkipDocker:$SkipDocker
    $policyDecision = Select-InstallUpdatePolicy `
        -HardwareProfile $hw `
        -OfflineKit $offlineKit `
        -UpdateComparison $updateComparison `
        -MissingToolCount $missingCoreTools.Count `
        -NonInteractive:$NonInteractive
    $installPolicy = $policyDecision.Policy
    $upgradeToolKeys = @($policyDecision.UpgradeToolKeys)
    Write-StatusLine -Level 'INFO' -Label 'Politica seleccionada' -Detail "$installPolicy ($($policyDecision.Reason))"
}
else {
    Write-StatusLine -Level 'INFO' -Label 'Politica activa' -Detail "$installPolicy (modo offline-first / reanudacion)"
}

if ($missingCoreTools.Count -gt 0 -or ($installPolicy -eq 'LatestOnline' -and $upgradeToolKeys.Count -gt 0)) {
    if ($missingCoreTools.Count -gt 0) {
        Write-Host ("  Instalando automaticamente herramientas faltantes: " + ($missingCoreTools -join ', ')) -ForegroundColor Cyan
    }
    else {
        Write-Host ("  Actualizando herramientas autorizadas desde internet: " + ($upgradeToolKeys -join ', ')) -ForegroundColor Cyan
    }

    $installRes = Install-MissingWorkstationTools `
        -Status $status `
        -HardwareProfile $hw `
        -Baseline $baseline `
        -OfflineKit $offlineKit `
        -InstallPolicy $installPolicy `
        -UpgradeToolKeys $upgradeToolKeys `
        -SkipDocker:$SkipDocker `
        -NonInteractive:$NonInteractive
    $installedNow = @($installRes.InstalledTools)
    $rebootRequired = [bool]$installRes.NeedsReboot

    if ($installRes.Errors.Count -gt 0) {
        foreach ($err in $installRes.Errors) {
            Write-StatusLine -Level 'FAIL' -Label 'Error instalacion' -Detail $err
        }
        exit 1
    }

    # Re-evaluate status after installations
    $status = Get-WorkstationPrerequisites -RepositoryRoot $RepositoryRoot
    if ($installedNow.Count -gt 0 -and (Test-WindowsRebootPending)) {
        $rebootRequired = $true
    }
}
else {
    Write-StatusLine -Level 'OK' -Label 'Herramientas base' -Detail 'Todas las herramientas requeridas cumplen la linea base certificada.'
}

if ($rebootRequired) {
    if ($resumeAttempts -ge 2) {
        Write-StatusLine -Level 'FAIL' -Label 'Limite de reinicios' -Detail 'Se alcanzo el maximo de 2 reinicios automaticos y persiste un reinicio pendiente. Reinicie manualmente y verifique WSL2/Docker.'
        Clear-OneItbSetupState
        exit 3010
    }

    Write-Host ''
    Write-Host '========================================================================' -ForegroundColor Yellow
    Write-Host '  REINICIO OBLIGATORIO REQUERIDO PARA CONTINUAR' -ForegroundColor Yellow
    Write-Host '  Se instalaron componentes de sistema (WSL2 / Docker Desktop / SDK).' -ForegroundColor White
    Write-Host '  ATENCION: Si NO reinicia la computadora ahora, NO se podra levantar' -ForegroundColor Red
    Write-Host '  la base de datos SQL Server ni el sistema OneITB.' -ForegroundColor Red
    Write-Host '  Si acepta reiniciar, este instalador se abrira automaticamente al' -ForegroundColor Cyan
    Write-Host '  volver a iniciar sesion en Windows y completara lo que falta.' -ForegroundColor Cyan
    Write-Host '========================================================================' -ForegroundColor Yellow

    # RES-03: Never reboot automatically in -NonInteractive unless -AllowAutoReboot was explicitly passed
    $doReboot = if ($NonInteractive) {
        [bool]$AllowAutoReboot
    }
    else {
        Read-YesNoPrompt -Question '  Desea reiniciar la PC ahora y reanudar automaticamente?' -DefaultYes $true
    }

    $persistedKitPath = if ($explicitKitRequested -or $OfflineMode) { $offlineKit.KitRoot } else { '' }

    if ($doReboot) {
        Register-OneItbResumeOnBoot `
            -SetupScriptPath $scriptFullPath `
            -RepositoryRoot $RepositoryRoot `
            -NextStage 'ConfigureProjectAndDeps' `
            -InstalledBeforeReboot $installedNow `
            -SkipDocker:$SkipDocker `
            -SkipBuild:$SkipBuild `
            -OfflineMode:$OfflineMode `
            -StartApp:$StartApp `
            -OneClick:$OneClick `
            -InstallPolicy $installPolicy `
            -OfflineKitPath $persistedKitPath `
            -ResumeAttempts $resumeAttempts | Out-Null

        Write-Host '  [OK] Reanudacion automatica registrada (HKCU RunOnce).' -ForegroundColor Green
        Write-Host '  Solicitando reinicio ordenado de Windows (cierre graceful)...' -ForegroundColor Yellow
        try {
            Restart-Computer -ErrorAction Stop
        }
        catch {
            Write-StatusLine -Level 'WARN' -Label 'Reinicio automatico' -Detail "No se pudo iniciar el reinicio automaticamente ($($_.Exception.Message)). Reinicie Windows manualmente; el instalador continuara al iniciar sesion."
            exit 3010
        }
        exit 0
    }
    else {
        $registerLater = if ($NonInteractive) {
            $true
        }
        else {
            Read-YesNoPrompt -Question '  Desea dejar programada la reanudacion automatica para cuando reinicie manualmente?' -DefaultYes $true
        }
        if ($registerLater) {
            Register-OneItbResumeOnBoot `
                -SetupScriptPath $scriptFullPath `
                -RepositoryRoot $RepositoryRoot `
                -NextStage 'ConfigureProjectAndDeps' `
                -InstalledBeforeReboot $installedNow `
                -SkipDocker:$SkipDocker `
                -SkipBuild:$SkipBuild `
                -OfflineMode:$OfflineMode `
                -StartApp:$StartApp `
                -OneClick:$OneClick `
                -InstallPolicy $installPolicy `
                -OfflineKitPath $persistedKitPath `
                -ResumeAttempts $resumeAttempts | Out-Null
            Write-Host '  [OK] Reanudacion programada para el proximo inicio de sesion.' -ForegroundColor Green
        }
        Write-Host '  Instalacion pausada hasta reiniciar Windows (codigo 3010).' -ForegroundColor Yellow
        exit 3010
    }
}

# ========================================================================
# STAGE 4: Local Secrets & Project Dependencies (Adaptive & Offline-First)
# ========================================================================
Write-StageHeader -Step 4 -Total $totalStages -Title 'Secretos Locales y Dependencias del Proyecto'
Initialize-LocalSecretsConfigured -RepositoryRoot $RepositoryRoot -Status $status -SqlPort $sqlPort -NonInteractive:$NonInteractive
$depsRes = Restore-ProjectDependencies `
    -RepositoryRoot $RepositoryRoot `
    -HardwareProfile $hw `
    -Status $status `
    -OfflineKit $offlineKit `
    -InstallPolicy $installPolicy

# ========================================================================
# STAGE 5: Database (Docker SQL Server 2022) & Dual-Stack Build
# ========================================================================
Write-StageHeader -Step 5 -Total $totalStages -Title 'Base de Datos SQL Server 2022 y Compilacion de Verificacion'
$dbReady = $false
if (-not $SkipDocker) {
    Start-DockerAndDatabase `
        -RepositoryRoot $RepositoryRoot `
        -HardwareProfile $hw `
        -DockerDesktopPath ($status.DockerDesktopPath) `
        -OfflineKit $offlineKit `
        -Baseline $baseline `
        -InstallPolicy $installPolicy `
        -ComposeArgs $composeProfileArgs `
        -SqlPort $sqlPort `
        -VerifyLocalConnection:($OneClick -or $composeProfileArgs.Count -gt 0) `
        -NonInteractive:$NonInteractive
    $dbReady = $true
}
else {
    Write-StatusLine -Level 'INFO' -Label 'Docker SQL' -Detail 'Omitido por parametro -SkipDocker.'
}

$buildVerified = $false
if (-not $SkipBuild) {
    Invoke-FinalVerificationBuild -RepositoryRoot $RepositoryRoot -HardwareProfile $hw
    $buildVerified = $true
}
else {
    Write-StatusLine -Level 'INFO' -Label 'Compilacion' -Detail 'Omitida por parametro -SkipBuild.'
}

# Optional 1-click offline SSMS installation + defense SQL queries shortcut (strictly non-blocking)
$ssmsReady = $false
$ssmsNotice = ''
try {
    $ssmsInstalled = @(
        Get-ChildItem -Path "${env:ProgramFiles(x86)}\Microsoft SQL Server Management Studio*","${env:ProgramFiles}\Microsoft SQL Server Management Studio*" -Filter 'Ssms.exe' -Recurse -ErrorAction SilentlyContinue
    ).Count -gt 0
    $kitRootForExtras = if ($offlineKit -and $offlineKit.KitRoot) { $offlineKit.KitRoot } else { '' }
    $ssmsExe = if ($kitRootForExtras) { Join-Path $kitRootForExtras 'Herramientas_Extras\SSMS-Setup-ENU.exe' } else { '' }
    $defenseSql = if ($kitRootForExtras) { Join-Path $kitRootForExtras 'Herramientas_Extras\OneITB_Consultas_Defensa.sql' } else { '' }

    if ($ssmsInstalled) {
        $ssmsReady = $true
        $ssmsNotice = 'Ya instalado'
    }
    elseif ($ssmsExe -and (Test-Path -LiteralPath $ssmsExe)) {
        Write-StatusLine -Level 'INFO' -Label 'SSMS Offline' -Detail 'Instalando Microsoft SQL Server Management Studio en segundo plano (/quiet /norestart)...'
        $ssmsProc = Start-Process -FilePath $ssmsExe -ArgumentList '/install','/quiet','/norestart' -PassThru -ErrorAction Stop
        if (-not $ssmsProc.WaitForExit(600000)) {
            $ssmsNotice = 'En progreso en segundo plano'
            Write-StatusLine -Level 'WARN' -Label 'SSMS Offline' -Detail 'SSMS excedio 10 min; continuando con OneITB sin bloquear.'
        }
        elseif ($ssmsProc.ExitCode -in @(0, 3010)) {
            $ssmsReady = $true
            $ssmsNotice = if ($ssmsProc.ExitCode -eq 3010) { 'Instalado (reinicio diferido)' } else { 'Instalado OK' }
            Write-StatusLine -Level 'OK' -Label 'SSMS Offline' -Detail $ssmsNotice
        }
        else {
            $ssmsNotice = "Codigo $($ssmsProc.ExitCode) (no bloqueante)"
            Write-StatusLine -Level 'WARN' -Label 'SSMS Offline' -Detail "El instalador devolvio codigo $($ssmsProc.ExitCode). OneITB continua normalmente."
        }
    }

    if ($defenseSql -and (Test-Path -LiteralPath $defenseSql)) {
        $desktopDir = [Environment]::GetFolderPath('Desktop')
        if ($desktopDir -and (Test-Path -LiteralPath $desktopDir)) {
            Copy-Item -LiteralPath $defenseSql -Destination (Join-Path $desktopDir 'OneITB_Consultas_Defensa.sql') -Force -ErrorAction SilentlyContinue
        }
    }
}
catch {
    $ssmsNotice = 'Omitido por advertencia'
    Write-StatusLine -Level 'WARN' -Label 'SSMS Offline' -Detail "No se pudo completar SSMS ($($_.Exception.Message)). OneITB continua normalmente."
}

# Cleanup state & RunOnce cleanly upon reaching ready state
Unregister-OneItbResumeOnBoot
Clear-OneItbSetupState

# ========================================================================
# STAGE 6: Honest Stage Summary & Optional Full Stack Launch (QA-01 & PS-02)
# ========================================================================
Write-StageHeader -Step 6 -Total $totalStages -Title 'Resumen de Preparacion y Puesta en Marcha'
$fullGreen = $dbReady -and $buildVerified -and $depsRes.CertTrusted
Write-Host ''
if ($fullGreen) {
    Write-Host '========================================================================' -ForegroundColor Green
    Write-Host '  SISTEMA ONEITB23 LISTO Y VERIFICADO' -ForegroundColor White
    Write-Host '  - Herramientas, certificado HTTPS, secretos y dependencias: OK' -ForegroundColor Green
    Write-Host '  - SQL Server 2022 + esquema EF Core sincronizado + builds BE/FE : OK' -ForegroundColor Green
    if ($ssmsReady) {
        Write-Host "  - SSMS ($ssmsNotice): Server=localhost,$sqlPort | Auth=SQL (sa) | DB=OneItb | TrustCert=ON" -ForegroundColor Cyan
    }
    Write-Host '========================================================================' -ForegroundColor Green
}
else {
    Write-Host '========================================================================' -ForegroundColor Yellow
    Write-Host '  PREPARACION FINALIZADA CON ETAPAS OMITIDAS O ADVERTENCIAS' -ForegroundColor White
    Write-Host ("  - Certificado HTTPS dev : " + $(if ($depsRes.CertTrusted) { 'OK' } else { 'PENDIENTE (aceptar manualmente)' })) -ForegroundColor Gray
    Write-Host ("  - Base de datos Docker  : " + $(if ($dbReady) { 'OK' } else { 'OMITIDA (-SkipDocker)' })) -ForegroundColor Gray
    Write-Host ("  - Compilacion BE + FE   : " + $(if ($buildVerified) { 'OK' } else { 'OMITIDA (-SkipBuild)' })) -ForegroundColor Gray
    Write-Host '========================================================================' -ForegroundColor Yellow
}
Write-Host ''

$shouldLaunch = if ($StartApp) {
    $true
}
elseif ($NonInteractive) {
    $false
}
else {
    Read-YesNoPrompt -Question '  Sistema listo. Desea levantar por completo ahora (Base de datos + Backend + Frontend)?' -DefaultYes $true
}

if ($shouldLaunch) {
    if ($OneClick) {
        Start-OneClickApplication -RepositoryRoot $RepositoryRoot -NoBrowser:$NoBrowser
    }
    else {
        $launchRes = Start-FullApplicationStack -RepositoryRoot $RepositoryRoot -HardwareProfile $hw -SqlPort $sqlPort
        if (-not $launchRes.AllReady) { exit 3 }
    }
}
elseif ($composeProfileArgs.Count -gt 0) {
    Write-Host '  Para iniciar OneITB con su perfil local, abra scripts\Instalar-OneITB23.cmd.' -ForegroundColor Cyan
}
else {
    Write-Host '  Entendido. Para iniciarlo manualmente desde PowerShell ejecute:' -ForegroundColor Cyan
    Write-Host '    1) docker compose up -d' -ForegroundColor Gray
    Write-Host '    2) dotnet run -c Release --project "API Graphql/OneITB/GraphQL.csproj" --launch-profile OneITB' -ForegroundColor Gray
    Write-Host '    3) Set-Location "FrontEnd/OneItb-FE"; npm.cmd run dev' -ForegroundColor Gray
}
exit 0
