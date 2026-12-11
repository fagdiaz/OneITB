#Requires -Version 5.1
<#
.SYNOPSIS
    Script de verificacion previa a la defensa oral de OneITB.
.DESCRIPTION
    Comprueba en menos de 5 segundos la disponibilidad de runtimes, artefactos compilados,
    documentos de contingencia y los 4 pilares tecnicos de la demostracion.
#>
[CmdletBinding()]
param(
    [string]$RepositoryRoot = '',
    [switch]$SkipTestAssembly
)

$ErrorActionPreference = 'Stop'
if (-not $RepositoryRoot) {
    $RepositoryRoot = if ($PSScriptRoot) { Split-Path -Parent $PSScriptRoot } else { (Get-Location).Path }
}
$repo = (Resolve-Path -LiteralPath $RepositoryRoot).Path
Set-Location -LiteralPath $repo

$stopwatch = [Diagnostics.Stopwatch]::StartNew()
$checks = @()

function Test-Component {
    param(
        [string]$Pillar,
        [string]$Name,
        [scriptblock]$Check,
        [switch]$Skip,
        [string]$SkipReason = ''
    )
    $status = 'FAIL'
    $detail = ""
    if ($Skip) {
        $status = 'SKIP'
        $detail = $SkipReason
    } else {
        try {
            $result = & $Check
            $status = 'PASS'
            $detail = if ($result) { [string]$result } else { "OK" }
        } catch {
            $status = 'FAIL'
            $detail = $_.Exception.Message
        }
    }
    $script:checks += [pscustomobject]@{
        Pillar = $Pillar
        Name   = $Name
        Status = $status
        Passed = ($status -ne 'FAIL')
        Detail = $detail
    }
}

# RepoPath -> verifica .git y consulta Git -> devuelve SHA y rama o valores de contingencia
function Get-SafeGitMetadata {
    param([string]$RepoPath)

    try {
        if (Test-Path -LiteralPath (Join-Path $RepoPath '.git')) {
            $git = Get-Command git -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($git) {
                $sha = & $git.Source -C $RepoPath rev-parse --short HEAD 2>$null
                if ($LASTEXITCODE -eq 0 -and $sha) {
                    $branch = & $git.Source -C $RepoPath rev-parse --abbrev-ref HEAD 2>$null
                    if ($LASTEXITCODE -eq 0 -and $branch) {
                        return @{ Sha = $sha.Trim(); Branch = $branch.Trim() }
                    }
                }
            }
        }
    } catch {
        # Mantiene disponible el comprobador si Git falla.
    }

    @{ Sha = 'copia-sin-git'; Branch = 'sin-rama' }
}

# --- 1. Runtimes y Herramientas ---
Test-Component "Runtimes" ".NET SDK / Runtime (.NET 8)" {
    $ver = & dotnet --version
    if ($LASTEXITCODE -ne 0) { throw "dotnet CLI no disponible" }
    $runtimes = & dotnet --list-runtimes
    $hasNet8 = $runtimes | Where-Object { $_ -match 'Microsoft\.NETCore\.App 8\.' }
    if (-not $hasNet8) { throw "Falta el runtime .NET 8 (detectado SDK: $ver)" }
    "SDK $ver (.NET 8 activo)"
}

Test-Component "Runtimes" "Node.js Runtime" {
    $nodeVer = & node --version
    if ($LASTEXITCODE -ne 0) { throw "Node.js no esta en el PATH" }
    "Node $nodeVer detectado"
}

# --- 2. Binarios Release y Bundle Frontend ---
Test-Component "Binarios" "Backend Release Assembly (GraphQL.dll)" {
    $dll = Join-Path $repo "API Graphql/OneITB/bin/Release/net8.0/GraphQL.dll"
    if (-not (Test-Path -LiteralPath $dll)) { throw "Falta compilar en Release: $dll" }
    $sz = [Math]::Round((Get-Item -LiteralPath $dll).Length / 1024)
    "$sz KB"
}

Test-Component "Binarios" "Test Release Assembly (Services.Tests.dll)" -Skip:$SkipTestAssembly -SkipReason "Omitido por -SkipTestAssembly (compilar con dotnet build Services.Tests.csproj -c Release para suite completa)" {
    $testDll = Join-Path $repo "API Graphql/Tests/Services.Tests/bin/Release/net8.0/Services.Tests.dll"
    if (-not (Test-Path -LiteralPath $testDll)) {
        throw "Falta compilar tests en Release: $testDll. Ejecutar desde la raiz del repositorio: dotnet build 'API Graphql/Tests/Services.Tests/Services.Tests.csproj' -c Release"
    }
    $sz = [Math]::Round((Get-Item -LiteralPath $testDll).Length / 1024)
    "$sz KB"
}

Test-Component "Binarios" "Frontend Production Bundle (dist/index.html)" {
    $distIndex = Join-Path $repo "FrontEnd/OneItb-FE/dist/index.html"
    if (-not (Test-Path -LiteralPath $distIndex)) { throw "Falta generar el build de Vite: $distIndex" }
    "Bundle Vite presente"
}

# --- 3. Los 4 Pilares de la Demostracion ---
Test-Component "Pilar 1: Identidad" "BCrypt Costo 12 & Hash Policy" {
    $settingsPath = Join-Path $repo "API Graphql/OneITB/appsettings.json"
    $json = Get-Content -LiteralPath $settingsPath -Raw | ConvertFrom-Json
    $wf = $json.PasswordHashing.WorkFactor
    if ($wf -ne 12) { throw "WorkFactor esperado: 12 (configurado: $wf)" }
    "WorkFactor = 12 verificado"
}

Test-Component "Pilar 2: Empleo" "Captura Inmutable de CV (JobApplicationCv)" {
    $domainFile = Join-Path $repo "API Graphql/Entities/Models/JobApplicationCv.cs"
    $serviceFile = Join-Path $repo "API Graphql/Services/Jobs/JobService.ApplicationCv.cs"
    if (-not (Test-Path -LiteralPath $domainFile) -or -not (Test-Path -LiteralPath $serviceFile)) {
        throw "Faltan archivos de persistencia inmutable de CV"
    }
    "Esquema JSON inmutable presente"
}

Test-Component "Pilar 3: Academico" "Concurrencia Optimista (RowVersion)" {
    $sectionGrade = Join-Path $repo "API Graphql/Entities/Models/SectionGrade.cs"
    $academicService = Join-Path $repo "API Graphql/Services/Academic/AcademicService.cs"
    $hasRowVersion = Select-String -LiteralPath $sectionGrade -Pattern "RowVersion" -SimpleMatch
    $hasExpectedVersion = Select-String -LiteralPath $academicService -Pattern "ExpectedVersion" -SimpleMatch
    if (-not $hasRowVersion -or -not $hasExpectedVersion) {
        throw "Faltan tokens de concurrencia RowVersion en SectionGrade o ExpectedVersion en AcademicService"
    }
    "RowVersion y ExpectedVersion declarados en código fuente"
}

Test-Component "Pilar 4: Chat" "Adjunto Privado y Rango HTTP 206" {
    $controller = Join-Path $repo "API Graphql/OneITB/Controllers/MessageAttachmentsController.cs"
    if (-not (Test-Path -LiteralPath $controller)) { throw "Falta MessageAttachmentsController.cs" }
    $hasRange = Select-String -LiteralPath $controller -Pattern "enableRangeProcessing: true" -SimpleMatch
    if (-not $hasRange) { throw "El controlador debe habilitar procesamiento de rangos HTTP 206" }
    "Procesamiento de rangos HTTP 206 configurado en controlador"
}

# --- 4. Material de Presentacion y Contingencia ---
Test-Component "Presentacion" "Diapositivas y Guion de 20 Preguntas" {
    $checklist = Get-Content -LiteralPath (Join-Path $repo 'docs/entrega_final/EXPORT_CHECKLIST.md') -Raw -Encoding UTF8
    $deliverables = @(
        'docs/academic/defense/OneITB-Defensa.pptx'
        'docs/academic/defense/OneITB-Defensa.ppt'
        'docs/academic/defense/OneITB-Diapositivas.pdf'
        'docs/academic/defense/OneITB-Paquete-maestro.pdf'
        'docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf'
    )
    foreach ($relativePath in $deliverables) {
        $file = Join-Path $repo $relativePath
        if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Falta $relativePath" }
        $pattern = '(?m)^\|[^\r\n]*`' + [regex]::Escape($relativePath) + '`[^\r\n]*`([0-9A-F]{64})`'
        $receipt = [regex]::Match($checklist, $pattern)
        $hash = (Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash
        if (-not $receipt.Success -or $receipt.Groups[1].Value -ne $hash) {
            throw "El SHA-256 de $relativePath no coincide con EXPORT_CHECKLIST.md"
        }
    }
    $jsonQa = Join-Path $repo 'docs/academic/defense/defense-content.json'
    $qaData = Get-Content -LiteralPath $jsonQa -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($qaData.slides.Count -ne 18 -or $qaData.speech.Count -ne 18 -or $qaData.qa.Count -ne 20 -or
        $qaData.demoAccounts.accounts.Count -ne 6) {
        throw "Se esperan 18 diapositivas, 18 bloques de guion, 20 preguntas y 6 cuentas demo."
    }
    '5 entregables con SHA-256 verificado, 18 bloques de guion y 6 cuentas de demostracion'
}

$stopwatch.Stop()
$allPassed = @($checks | Where-Object { -not $_.Passed }).Count -eq 0

Write-Host ""
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host "         OneITB -- COMPROBADOR ESTÁTICO DE PRERREQUISITOS DE DEFENSA           " -ForegroundColor White
Write-Host "================================================================================" -ForegroundColor Cyan
$gitMetadata = Get-SafeGitMetadata -RepoPath $repo
$shaShort = $gitMetadata.Sha
$branchReal = $gitMetadata.Branch
Write-Host " HEAD Consultado: $shaShort (árbol de trabajo)" -ForegroundColor Gray
Write-Host " Rama Activa    : $branchReal" -ForegroundColor Gray
Write-Host " Tiempo Medido  : $($stopwatch.ElapsedMilliseconds) ms" -ForegroundColor Gray
Write-Host "--------------------------------------------------------------------------------" -ForegroundColor Cyan

foreach ($check in $checks) {
    $glyph = switch ($check.Status) { 'PASS' { '[PASS]' } 'SKIP' { '[SKIP]' } default { '[FAIL]' } }
    $color = switch ($check.Status) { 'PASS' { 'Green' } 'SKIP' { 'Yellow' } default { 'Red' } }
    $pill = $check.Pillar.PadRight(18)
    $nm = $check.Name.PadRight(42)
    Write-Host "$glyph $pill $nm : $($check.Detail)" -ForegroundColor $color
}

$skippedCount = @($checks | Where-Object { $_.Status -eq 'SKIP' }).Count
Write-Host "================================================================================" -ForegroundColor Cyan
if ($allPassed -and $skippedCount -eq 0) {
    Write-Host "  VEREDICTO: PRERREQUISITOS ESTÁTICOS 100% DISPONIBLES (RUNTIME/SYNC PENDIENTES)" -ForegroundColor Green
    Write-Host "================================================================================" -ForegroundColor Cyan
    exit 0
} elseif ($allPassed) {
    Write-Host "  VEREDICTO: PRERREQUISITOS DE APP DISPONIBLES ($skippedCount OMITIDO POR -SkipTestAssembly)" -ForegroundColor Yellow
    Write-Host "================================================================================" -ForegroundColor Cyan
    exit 0
} else {
    $skipSuffix = if ($skippedCount -gt 0) { " ($skippedCount OMITIDO POR -SkipTestAssembly)" } else { '' }
    Write-Host "  VEREDICTO: SE DETECTARON COMPONENTES FALTANTES O NO COMPILADOS$skipSuffix" -ForegroundColor Red
    Write-Host "================================================================================" -ForegroundColor Cyan
    exit 1
}
