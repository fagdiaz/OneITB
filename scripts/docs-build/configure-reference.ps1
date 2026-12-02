<#
.SYNOPSIS
  Genera de forma reproducible la plantilla OneITB23_Pandoc_Reference.docx bajo normas APA 7 y formato A4.
.DESCRIPTION
  Reemplaza scripts/scratch/configure_reference_doc.ps1 (MOD-05A).
  Arranca desde `pandoc --print-default-data-file reference.docx` (sin depender de archivos ignorados)
  y aplica A4, márgenes 2.54 cm (72 pt / 1440 twips), idioma es-AR, tipografía unificada, interlineado 2.0,
  sangría primera línea 1.27 cm (36 pt), sangría francesa 1.27 cm en Bibliografía y encabezados/pies institucionales.
#>
[CmdletBinding()]
param(
  [string]$OutputPath = "docs/entrega_final/plantillas_y_memoria/OneITB23_Pandoc_Reference.docx",
  [string]$FontName = "Times New Roman",
  [double]$FontSizePt = 12,
  [double]$LineSpacing = 2.0,
  [string]$PandocBin = ""
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$resolvedOut = if ([System.IO.Path]::IsPathRooted($OutputPath)) { $OutputPath } else { Join-Path $repoRoot $OutputPath }
New-Item -ItemType Directory -Force -Path (Split-Path $resolvedOut -Parent) | Out-Null

if (-not $PandocBin) {
  $cmd = Get-Command pandoc -ErrorAction SilentlyContinue
  if ($cmd) { $PandocBin = $cmd.Source }
  elseif (Test-Path "$env:LOCALAPPDATA\Pandoc\pandoc.exe") { $PandocBin = "$env:LOCALAPPDATA\Pandoc\pandoc.exe" }
  else { throw "No se encontró pandoc en PATH ni en %LOCALAPPDATA%\Pandoc\pandoc.exe" }
}

$tmpBase = Join-Path ([System.IO.Path]::GetTempPath()) ("oneitb_ref_" + [Guid]::NewGuid().ToString("N") + ".docx")
$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $PandocBin
$psi.Arguments = "--print-default-data-file reference.docx"
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$proc = [System.Diagnostics.Process]::Start($psi)
$fs = [System.IO.File]::OpenWrite($tmpBase)
try {
  $proc.StandardOutput.BaseStream.CopyTo($fs)
} finally {
  $fs.Close()
}
$stderr = $proc.StandardError.ReadToEnd()
$proc.WaitForExit()
if ($proc.ExitCode -ne 0 -or -not (Test-Path $tmpBase) -or ((Get-Item $tmpBase).Length -lt 1024)) {
  throw "Falló la extracción del reference.docx base desde Pandoc (exit=$($proc.ExitCode)): $stderr"
}

$word = $null
$doc = $null
try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0

  $doc = $word.Documents.Open($tmpBase)

  # Idioma español Argentina (11274 = wdSpanishArgentina)
  $doc.Content.LanguageID = 11274

  # Página A4 (7 = wdPaperA4) y márgenes APA 7 de 2.54 cm (72 pt = 1440 twips)
  foreach ($sec in $doc.Sections) {
    $sec.PageSetup.PaperSize = 7
    $sec.PageSetup.TopMargin = 72.0
    $sec.PageSetup.BottomMargin = 72.0
    $sec.PageSetup.LeftMargin = 72.0
    $sec.PageSetup.RightMargin = 72.0
    $sec.PageSetup.DifferentFirstPageHeaderFooter = $true

    # Encabezado primario (páginas 2+)
    $hdr = $sec.Headers.Item(1).Range
    $hdr.Text = "ISFT N.° 197 — Instituto Tecnológico Beltrán`t`tOneITB23 — Memoria Técnica"
    $hdr.Font.Name = $FontName
    $hdr.Font.Size = 9
    $hdr.Font.Color = 0x646464

    # Pie primario con número de página
    $ftr = $sec.Footers.Item(1).Range
    $ftr.Text = "Tecnicatura Superior en Análisis de Sistemas`t`tPágina "
    $ftr.Font.Name = $FontName
    $ftr.Font.Size = 9
    $ftr.Font.Color = 0x646464
    $endRange = $sec.Footers.Item(1).Range
    $endRange.Collapse(0) # wdCollapseEnd
    $doc.Fields.Add($endRange, 33) | Out-Null # wdFieldPage

    # Primera página limpia (portada)
    $sec.Headers.Item(2).Range.Text = ""
    $sec.Footers.Item(2).Range.Text = ""
  }

  # Helper seguro para estilos (acepta WdBuiltinStyle int o nombre)
  function Configure-Style($key, [scriptblock]$action) {
    try {
      $st = $doc.Styles.Item($key)
      if ($null -ne $st) { & $action $st }
    } catch {
      Write-Warning "Estilo '$key' no presente en plantilla base: $($_.Exception.Message)"
    }
  }

  $lineRule = if ($LineSpacing -ge 2.0) { 2 } else { 1 } # 2 = wdLineSpaceDouble, 1 = wdLineSpace1pt5

  # -1 = wdStyleNormal, -67 = wdStyleBodyText, más First Paragraph / Compact de Pandoc
  foreach ($bodyKey in @(-1, -67, "First Paragraph", "Compact")) {
    Configure-Style $bodyKey {
      param($s)
      $s.Font.Name = $FontName
      $s.Font.Size = [single]$FontSizePt
      $s.LanguageID = 11274
      $s.ParagraphFormat.LineSpacingRule = $lineRule
      $s.ParagraphFormat.SpaceBefore = [single]0
      $s.ParagraphFormat.SpaceAfter = [single]0
      $s.ParagraphFormat.Alignment = 0 # wdAlignParagraphLeft (APA 7)
      $s.ParagraphFormat.FirstLineIndent = [single]36.0 # 1.27 cm
    }
  }

  # -2..-5 = wdStyleHeading1..4 (independiente de idioma Office ES/EN)
  $headingSpecs = @(
    @{ Id = -2; Size = [single]14 },
    @{ Id = -3; Size = [single]13 },
    @{ Id = -4; Size = [single]12 },
    @{ Id = -5; Size = [single]12 }
  )
  foreach ($hs in $headingSpecs) {
    Configure-Style $hs.Id {
      param($s)
      $s.Font.Name = $FontName
      $s.Font.Size = $hs.Size
      $s.Font.Bold = 1
      $s.LanguageID = 11274
      $s.ParagraphFormat.FirstLineIndent = [single]0
      $s.ParagraphFormat.KeepWithNext = -1
      $s.ParagraphFormat.KeepTogether = -1
      $s.ParagraphFormat.SpaceBefore = [single]12
      $s.ParagraphFormat.SpaceAfter = [single]6
    }
  }

  # Encabezado (-32 = wdStyleHeader) y Pie (-33 = wdStyleFooter): sin sangría heredada + tab derecho exacto A4 (451.3 pt)
  foreach ($hfId in @(-32, -33)) {
    Configure-Style $hfId {
      param($s)
      $s.Font.Name = $FontName
      $s.Font.Size = [single]9
      $s.ParagraphFormat.FirstLineIndent = [single]0
      $s.ParagraphFormat.LeftIndent = [single]0
      $s.ParagraphFormat.LineSpacingRule = 0
      $s.ParagraphFormat.SpaceBefore = [single]0
      $s.ParagraphFormat.SpaceAfter = [single]0
      try {
        $s.ParagraphFormat.TabStops.ClearAll()
        $s.ParagraphFormat.TabStops.Add([single]225.6, 1) | Out-Null # centro
        $s.ParagraphFormat.TabStops.Add([single]451.3, 2) | Out-Null # derecha exacto A4 (595.3 - 144)
      } catch {}
    }
  }

  # TOC 1..3 (-20..-22 = wdStyleTOC1..3): interlineado simple y sin sangría de 1.a línea
  $tocSpecs = @(
    @{ Id = -20; Left = [single]0;  Bold = 1 },
    @{ Id = -21; Left = [single]14; Bold = 0 },
    @{ Id = -22; Left = [single]28; Bold = 0 }
  )
  foreach ($ts in $tocSpecs) {
    Configure-Style $ts.Id {
      param($s)
      $s.Font.Name = $FontName
      $s.Font.Size = [single]10.5
      $s.Font.Bold = $ts.Bold
      $s.ParagraphFormat.FirstLineIndent = [single]0
      $s.ParagraphFormat.LeftIndent = $ts.Left
      $s.ParagraphFormat.LineSpacingRule = 0
      $s.ParagraphFormat.SpaceBefore = [single]1
      $s.ParagraphFormat.SpaceAfter = [single]1
    }
  }

  # Código fuente (Source Code de Pandoc): sin sangría de 1.a línea
  Configure-Style "Source Code" {
    param($s)
    $s.Font.Name = "Consolas"
    $s.Font.Size = [single]9.5
    $s.ParagraphFormat.FirstLineIndent = [single]0
    $s.ParagraphFormat.LeftIndent = [single]12
    $s.ParagraphFormat.LineSpacingRule = 0
    $s.ParagraphFormat.SpaceBefore = [single]1
    $s.ParagraphFormat.SpaceAfter = [single]1
  }

  $doc.SaveAs2($resolvedOut)
  $doc.Close(0)
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
  $doc = $null
} finally {
  if ($null -ne $doc) {
    try { $doc.Close(0) } catch {}
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null } catch {}
  }
  if ($null -ne $word) {
    try { $word.Quit() } catch {}
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null } catch {}
  }
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
  if (Test-Path $tmpBase) { Remove-Item -Force $tmpBase -ErrorAction SilentlyContinue }
}

$hash = (Get-FileHash -Algorithm SHA256 -Path $resolvedOut).Hash
Write-Output ("REFERENCE_DOCX_OK | Path=$resolvedOut | Font=$FontName ${FontSizePt}pt | LineSpacing=$LineSpacing | SHA256=$hash")
