<#
.SYNOPSIS
  Orquestador reproducible de la Memoria Técnica OneITB23 (MOD-05A / MOD-06).
.DESCRIPTION
  Ejecuta build-docx.mjs -> finalize-word-pdf.ps1 y emite un manifiesto JSON de procedencia
  con versiones de Node, Pandoc, Office, estado WorkingTreeClean, comando invocado, limpieza COM
  y hashes SHA-256 de entradas, plantilla, DOCX y PDF.
  En modo -DryRun no realiza escrituras en disco ni crea directorios; rechaza la combinación
  -DryRun con -RebuildReference (G02-05).
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$Version,
  [Parameter(Mandatory = $true)][string]$CutoffDate,
  [Parameter(Mandatory = $true)][string]$OutName,
  [string]$OutDir = "",
  [string]$MaquetacionPath = "",
  [string]$ReferencePath = "",
  [switch]$RebuildReference = $false,
  [switch]$DryRun = $false
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$refDoc = if ($ReferencePath) { $ReferencePath } else { Join-Path $repoRoot "docs/entrega_final/plantillas_y_memoria/OneITB23_Pandoc_Reference.docx" }
$officialOutDir = Join-Path $repoRoot "docs/entrega_final/salida"
$resolvedOutDir = if ($OutDir) { $OutDir } else { $officialOutDir }
$docBasePath = Join-Path $repoRoot "docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md"
$manifestPath = Join-Path $PSScriptRoot "figures.manifest.json"
$outDocx = Join-Path $resolvedOutDir "$OutName.docx"
$outPdf = Join-Path $resolvedOutDir "$OutName.pdf"

# G02-05: Evaluar -DryRun ANTES de cualquier escritura en disco (mkdir o -RebuildReference)
if ($DryRun -and $RebuildReference) {
  throw "Combinación inválida: -DryRun no puede ejecutarse junto con -RebuildReference porque reconstruir la plantilla escribe en disco."
}

$nodeArgs = @(
  (Join-Path $PSScriptRoot "build-docx.mjs"),
  "--version", $Version,
  "--cutoff-date", $CutoffDate,
  "--out-name", $OutName,
  "--out-dir", $resolvedOutDir,
  "--reference", $refDoc
)
if ($MaquetacionPath) { $nodeArgs += @("--maquetacion", $MaquetacionPath) }

if ($DryRun) {
  $nodeArgs += "--dry-run"
  $global:LASTEXITCODE = 0
  & node @nodeArgs
  if ($LASTEXITCODE -ne 0) { throw "Falló build-docx.mjs en modo --dry-run (exit $LASTEXITCODE)" }
  Write-Output "BUILD_ALL_DRY_RUN_OK"
  exit 0
}

if (-not (Test-Path $resolvedOutDir)) {
  New-Item -ItemType Directory -Path $resolvedOutDir -Force | Out-Null
}

if ($RebuildReference) {
  $global:LASTEXITCODE = 0
  & (Join-Path $PSScriptRoot "configure-reference.ps1") -OutputPath $refDoc
  if (-not $?) { throw "Falló configure-reference.ps1" }
}

$global:LASTEXITCODE = 0
& node @nodeArgs
if ($LASTEXITCODE -ne 0) { throw "Falló build-docx.mjs (exit $LASTEXITCODE)" }

$global:LASTEXITCODE = 0
$finalJson = & (Join-Path $PSScriptRoot "finalize-word-pdf.ps1") -DocxPath $outDocx -PdfPath $outPdf | Out-String
if (-not $?) { throw "Falló finalize-word-pdf.ps1" }
$finalMeta = $finalJson | ConvertFrom-Json

$nodeVer = (node -v).Trim()
$pandocVer = ((pandoc --version | Select-Object -First 1) -replace "^pandoc\s+", "").Trim()
$refSha = (Get-FileHash -Algorithm SHA256 -Path $refDoc).Hash
$docBaseSha = (Get-FileHash -Algorithm SHA256 -Path $docBasePath).Hash
$manifestSha = (Get-FileHash -Algorithm SHA256 -Path $manifestPath).Hash
$gitStatus = (git -C $repoRoot status --porcelain | Out-String).Trim()
$workingTreeClean = [string]::IsNullOrWhiteSpace($gitStatus)
$resolvedOfficialOut = if (Test-Path $officialOutDir) { (Resolve-Path $officialOutDir).Path.TrimEnd('\','/') } else { [System.IO.Path]::GetFullPath($officialOutDir).TrimEnd('\','/') }
$isStaging = ((Resolve-Path $resolvedOutDir).Path.TrimEnd('\','/')) -ine $resolvedOfficialOut
$boundArgs = ($PSBoundParameters.GetEnumerator() | ForEach-Object {
  if ($_.Value -is [switch]) { if ($_.Value.IsPresent) { "-$($_.Key)" } }
  else { "-$($_.Key) `"$($_.Value)`"" }
}) -join " "
$commandInvoked = "scripts/docs-build/build-all.ps1 $boundArgs".Trim()

$receipt = [ordered]@{
  Timestamp            = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssK")
  Version              = $Version
  CutoffDate           = $CutoffDate
  Mode                 = if ($isStaging) { "STAGING" } else { "OFFICIAL" }
  EditorialAuditStatus = if ($isStaging) { "EXPORTACION_STAGING_COMPROBADA" } else { "PENDIENTE_ACTAS_VISUALES_MOD06" }
  GitBranch            = (git -C $repoRoot rev-parse --abbrev-ref HEAD).Trim()
  GitHeadSha           = (git -C $repoRoot rev-parse HEAD).Trim()
  WorkingTreeClean     = $workingTreeClean
  CommandInvoked       = $commandInvoked
  NodeVersion          = $nodeVer
  PandocVersion        = $pandocVer
  OfficeVersion        = $finalMeta.OfficeVersion
  ComCleanupStatus     = $finalMeta.ComCleanupStatus
  Inputs               = [ordered]@{
    DocumentoBasePath     = $docBasePath
    DocumentoBaseSha256   = $docBaseSha
    FiguresManifestPath   = $manifestPath
    FiguresManifestSha256 = $manifestSha
    ReferencePath         = $refDoc
    ReferenceSha256       = $refSha
  }
  ReferenceSha256      = $refSha
  Pages                = $finalMeta.Pages
  DocxPath             = $finalMeta.DocxPath
  DocxSha256           = $finalMeta.DocxSha256
  PdfPath              = $finalMeta.PdfPath
  PdfSha256            = $finalMeta.PdfSha256
}

$receiptPath = Join-Path $resolvedOutDir "${OutName}.provenance.json"
$receipt | ConvertTo-Json -Depth 5 | Set-Content -Path $receiptPath -Encoding UTF8
Write-Output ("PROVENANCE_WRITTEN=" + $receiptPath)
$receipt | ConvertTo-Json -Depth 5
