<#
.SYNOPSIS
  Exporta un PPTX de defensa a PowerPoint clasico y PDF.
.DESCRIPTION
  Verifica 14 laminas en formato 16:9, conserva el PPTX fuente,
  publica ambos PDF con contenido identico e informa sus SHA-256.
  DryRun muestra el plan y funciona antes de generar el PPTX.
#>
[CmdletBinding()]
param(
  [string]$SourcePptxPath = "docs/academic/defense/OneITB-Defensa.pptx",
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot "../..")).Path
$defenseDir = Join-Path $repoRoot "docs/academic/defense"
$srcPptx = if ([IO.Path]::IsPathRooted($SourcePptxPath)) {
  [IO.Path]::GetFullPath($SourcePptxPath)
} else {
  [IO.Path]::GetFullPath((Join-Path $repoRoot $SourcePptxPath))
}
$dstPpt = Join-Path $defenseDir "OneITB-Defensa.ppt"
$dstPdf = Join-Path $defenseDir "OneITB-Diapositivas.pdf"
$compatPdf = Join-Path $defenseDir "OneITB23-Diapositivas.pdf"
$ppSaveAsPresentation = 1
$ppSaveAsPDF = 32
$expectedSlides = 14

if ([IO.Path]::GetExtension($srcPptx) -ne ".pptx") {
  throw "El archivo fuente debe tener extension .pptx: $srcPptx"
}
$sourceExists = Test-Path -LiteralPath $srcPptx -PathType Leaf

if ($DryRun) {
  [ordered]@{
    Mode             = "DRY_RUN"
    SourcePptx       = $srcPptx
    SourceExists     = $sourceExists
    ExpectedSlides   = $expectedSlides
    OutPpt           = $dstPpt
    PptSaveAsFormat  = $ppSaveAsPresentation
    OutPdf           = $dstPdf
    PdfSaveAsFormat  = $ppSaveAsPDF
    CompatibilityPdf = $compatPdf
    ComCleanupStatus = "NOT_STARTED"
  } | ConvertTo-Json
  return
}
if (-not $sourceExists) {
  throw "No existe el PPTX fuente: $srcPptx. Generarlo con build-defense-deck.mjs o indicar -SourcePptxPath."
}

function Assert-FileSignature([string]$filePath, [byte[]]$signature) {
  $stream = [IO.File]::OpenRead($filePath)
  try {
    foreach ($expectedByte in $signature) {
      if ($stream.ReadByte() -ne $expectedByte) {
        throw "La exportacion no tiene la firma de archivo esperada: $filePath"
      }
    }
  } finally {
    $stream.Dispose()
  }
}

$pptxHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $srcPptx).Hash
$stage = Join-Path $defenseDir (".defense-export-" + [Guid]::NewGuid().ToString("N"))
$stagePpt = Join-Path $stage "OneITB-Defensa.ppt"
$stagePdf = Join-Path $stage "OneITB-Diapositivas.pdf"
[IO.Directory]::CreateDirectory($stage) | Out-Null

$app = $null
$presentations = $null
$presentation = $null
$slides = $null
$pageSetup = $null
$quitApplication = $false
$savedAlerts = $null
$cleanupStatus = "PENDING"
$cleanupErrors = [Collections.Generic.List[string]]::new()

try {
  try {
    $app = New-Object -ComObject PowerPoint.Application
    $officeVersion = "$($app.Version) (build $($app.Build))"
    $presentations = $app.Presentations
    $quitApplication = $presentations.Count -eq 0 -and $app.Visible -eq 0
    $savedAlerts = $app.DisplayAlerts
    $app.DisplayAlerts = 1 # ppAlertsNone

    # Open(FileName, ReadOnly=msoTrue, Untitled=msoTrue, WithWindow=msoFalse)
    $presentation = $presentations.Open($srcPptx, -1, -1, 0)
    $slides = $presentation.Slides
    $slideCount = $slides.Count
    if ($slideCount -ne $expectedSlides) {
      throw "El PPTX contiene $slideCount laminas. Se esperaban $expectedSlides."
    }
    $pageSetup = $presentation.PageSetup
    if ([Math]::Abs(($pageSetup.SlideWidth / $pageSetup.SlideHeight) - (16.0 / 9)) -gt 0.002) {
      throw "El PPTX fuente no tiene formato 16:9."
    }

    # SaveCopyAs conserva el PPTX como origen de la exportacion PDF.
    $presentation.SaveCopyAs($stagePpt, $ppSaveAsPresentation, 0)
    $presentation.SaveAs($stagePdf, $ppSaveAsPDF)
  } finally {
    if ($null -ne $presentation) {
      try { $presentation.Saved = -1 }
      catch { $cleanupErrors.Add("Presentation.Saved: $($_.Exception.Message)") }
      try { $presentation.Close() }
      catch { $cleanupErrors.Add("Presentation.Close: $($_.Exception.Message)") }
    }
    if ($null -ne $app -and $null -ne $savedAlerts) {
      try { $app.DisplayAlerts = $savedAlerts }
      catch { $cleanupErrors.Add("Application.DisplayAlerts: $($_.Exception.Message)") }
    }
    if ($null -ne $app -and $quitApplication) {
      try { $app.Quit() }
      catch { $cleanupErrors.Add("Application.Quit: $($_.Exception.Message)") }
    }
    foreach ($comObject in @($pageSetup, $slides, $presentation, $presentations, $app)) {
      if ($null -ne $comObject -and [Runtime.InteropServices.Marshal]::IsComObject($comObject)) {
        try { [Runtime.InteropServices.Marshal]::FinalReleaseComObject($comObject) | Out-Null }
        catch { $cleanupErrors.Add("FinalReleaseComObject: $($_.Exception.Message)") }
      }
    }
    $pageSetup = $slides = $presentation = $presentations = $app = $comObject = $null
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
    if ($cleanupErrors.Count -gt 0) {
      throw ("Fallo la limpieza COM. " + ($cleanupErrors -join " | "))
    }
    $cleanupStatus = "RELEASED_AND_GC_COLLECTED"
  }

  Assert-FileSignature $stagePpt ([byte[]](0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1))
  Assert-FileSignature $stagePdf ([Text.Encoding]::ASCII.GetBytes("%PDF-"))
  if ((Get-FileHash -Algorithm SHA256 -LiteralPath $srcPptx).Hash -ne $pptxHash) {
    throw "El PPTX fuente cambio durante la exportacion: $srcPptx"
  }

  [IO.File]::Copy($stagePpt, $dstPpt, $true)
  [IO.File]::Copy($stagePdf, $dstPdf, $true)
  [IO.File]::Copy($dstPdf, $compatPdf, $true)
  $pptHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $dstPpt).Hash
  $pdfHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $dstPdf).Hash
  $compatHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $compatPdf).Hash
  if ($compatHash -ne $pdfHash) {
    throw "Las dos copias del PDF tienen SHA-256 distintos."
  }
} finally {
  [IO.File]::Delete($stagePpt)
  [IO.File]::Delete($stagePdf)
  [IO.Directory]::Delete($stage)
}

[ordered]@{
  Mode                   = "BUILD"
  OfficeVersion          = $officeVersion
  ComCleanupStatus       = $cleanupStatus
  Slides                 = $slideCount
  SourcePptx             = $srcPptx
  PptxSha256             = $pptxHash
  OutPpt                 = $dstPpt
  PptSha256              = $pptHash
  OutPdf                 = $dstPdf
  PdfSha256              = $pdfHash
  CompatibilityPdf       = $compatPdf
  CompatibilityPdfSha256 = $compatHash
} | ConvertTo-Json
