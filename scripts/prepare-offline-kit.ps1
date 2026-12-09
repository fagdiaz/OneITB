#Requires -Version 5.1
<#
.SYNOPSIS
    Prepara el Kit Offline portable de OneITB23 (para pendrive o PC sin internet).
.DESCRIPTION
    Ejecutelo una sola vez en una PC con internet. Descarga los instaladores certificados
    (Git, .NET 8 SDK, Node 22 LTS, Docker Desktop, WSL x64, dotnet-ef 8.0.6), empaqueta las caches
    de NuGet y npm, exporta la imagen Docker de SQL Server 2022 y genera SHA256SUMS.txt.
#>
[CmdletBinding()]
param(
    [string]$DestinationPath = '',
    [switch]$SkipInstallers,
    [switch]$SkipDockerImage,
    [switch]$NonInteractive
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = (Resolve-Path -LiteralPath (Split-Path -Parent $scriptDir)).Path
$modulesDir = Join-Path $scriptDir 'workstation-setup'

Import-Module (Join-Path $modulesDir 'HardwareProfile.psm1') -Force
Import-Module (Join-Path $modulesDir 'OfflineKit.psm1') -Force
Import-Module (Join-Path $modulesDir 'ToolChecks.psm1') -Force

Write-Host ''
Write-Host '========================================================================' -ForegroundColor Cyan
Write-Host '  Generador de Kit Offline Portable OneITB23' -ForegroundColor White
Write-Host '  Exporta HEAD limpio, el lanzador, los instaladores, NuGet, npm y SQL Server 2022.' -ForegroundColor DarkGray
Write-Host '========================================================================' -ForegroundColor Cyan
Write-Host ''

if ([string]::IsNullOrWhiteSpace($DestinationPath)) {
    $defaultDest = Join-Path $repoRoot 'offline-kit'
    if ($NonInteractive) {
        $DestinationPath = $defaultDest
    }
    else {
        Write-Host "  Carpeta destino por defecto (excluida de Git): $defaultDest" -ForegroundColor Gray
        Write-Host '  Tambien puede escribir una ruta de pendrive (ejemplo: E:\OneITB23-OfflineKit)' -ForegroundColor Gray
        $inputDest = Read-Host '  Ruta destino (Enter = carpeta por defecto)'
        $DestinationPath = if ([string]::IsNullOrWhiteSpace($inputDest)) { $defaultDest } else { $inputDest.Trim().Trim('"') }
    }
}

$hw = Get-WorkstationHardwareProfile -RepositoryRoot $repoRoot
if (-not $hw.IsOnline -and (-not $SkipInstallers)) {
    Write-Host '  [FAIL] Se requiere conexion a internet para descargar los instaladores del kit offline.' -ForegroundColor Red
    exit 1
}

$res = Export-OneItbOfflineKit `
    -RepositoryRoot $repoRoot `
    -DestinationPath $DestinationPath `
    -SkipInstallers:$SkipInstallers `
    -SkipDockerImage:$SkipDockerImage

Write-Host ''
if ($res.Success) {
    Write-Host '========================================================================' -ForegroundColor Green
    Write-Host '  KIT OFFLINE GENERADO CORRECTAMENTE' -ForegroundColor White
    Write-Host "  - Ubicacion      : $($res.KitRoot)" -ForegroundColor Cyan
    Write-Host "  - Archivos SHA256: $($res.HashedFiles) verificados en SHA256SUMS.txt" -ForegroundColor Cyan
    Write-Host '  Copie esta carpeta a un pendrive (o junto al repo) y haga doble clic' -ForegroundColor Gray
    Write-Host '  en Instalar-OneITB23.cmd en la raiz del kit y elija [3] Offline.' -ForegroundColor Gray
    Write-Host '========================================================================' -ForegroundColor Green
    exit 0
}
else {
    Write-Host '========================================================================' -ForegroundColor Red
    Write-Host '  KIT OFFLINE INCOMPLETO - SE DETECTARON ERRORES' -ForegroundColor White
    foreach ($err in $res.Errors) {
        Write-Host "  [FAIL] $err" -ForegroundColor Red
    }
    Write-Host "  - Ubicacion      : $($res.KitRoot)" -ForegroundColor Yellow
    Write-Host "  - Archivos SHA256: $($res.HashedFiles) verificados en SHA256SUMS.txt" -ForegroundColor Yellow
    Write-Host '========================================================================' -ForegroundColor Red
    exit 1
}
