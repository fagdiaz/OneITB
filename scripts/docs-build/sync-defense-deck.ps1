<#
.SYNOPSIS
  Sincronizador de notas del orador, métricas KPI visibles (S11/S14) y exportador PDF vía PowerPoint COM (MOD-07).
.DESCRIPTION
  Lee docs/academic/defense/defense-content.json, valida 14 láminas y >=20 Q&A, actualiza:
    1) Las notas del orador de las 14 diapositivas (-SyncSpeakerNotes, activo por defecto).
    2) Las formas de texto KPI visibles de S11 y S14 cuando se habilita -SyncVisibleMetrics
       (y opcionalmente sobrescribe el resumen inferior de S11 vía -S11SummaryText).
  Guarda el PPTX de salida y exporta OneITB23-Diapositivas.pdf con hashes SHA-256.
  ALCANCE EXPLÍCITO (G02-04): este script automatiza notas del orador, métricas KPI de S11/S14
  y exportación PDF; los cambios estructurales de maquetación visual o la inserción/reemplazo
  de capturas HD en diapositivas permanecen como paso de edición visual explícita en PowerPoint
  seguido de inspección 14/14 del PDF exportado.
#>
[CmdletBinding()]
param(
  [string]$ContentJsonPath = "docs/academic/defense/defense-content.json",
  [string]$SourcePptxPath = "docs/academic/defense/OneITB23-Defensa.pptx",
  [string]$OutPptxPath = "",
  [string]$OutPdfPath = "",
  [switch]$SyncSpeakerNotes = $true,
  [switch]$SyncVisibleMetrics = $true,
  [string]$S11SummaryText = "",
  [switch]$DryRun = $false
)

$ErrorActionPreference = "Stop"
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path

function Resolve-RepoPath([string]$p) {
  if ([System.IO.Path]::IsPathRooted($p)) { return $p }
  return Join-Path $repoRoot $p
}

$jsonFull = Resolve-RepoPath $ContentJsonPath
$srcPptx = Resolve-RepoPath $SourcePptxPath
$dstPptx = if ($OutPptxPath) { Resolve-RepoPath $OutPptxPath } else { $srcPptx }
$dstPdf = if ($OutPdfPath) { Resolve-RepoPath $OutPdfPath } else { Join-Path (Split-Path $dstPptx -Parent) "OneITB23-Diapositivas.pdf" }

if (-not (Test-Path $jsonFull)) { throw "No existe defense-content.json en $jsonFull" }
if (-not (Test-Path $srcPptx)) { throw "No existe PPTX fuente en $srcPptx" }

$data = Get-Content -Path $jsonFull -Raw -Encoding UTF8 | ConvertFrom-Json
if ($data.slides.Count -ne 14) { throw "Se esperaban 14 láminas en defense-content.json, encontradas: $($data.slides.Count)" }
if ($data.qa.Count -lt 20) { throw "Se esperaban >=20 Q&A en defense-content.json, encontrados: $($data.qa.Count)" }

# Extraer KPIs visibles de S11 (índice 10, campo 6) y S14 (índice 13, campo 2) desde defense-content.json
$s11Stats = @(([string]$data.slides[10][6]) -split '\|') | ForEach-Object { $_.Trim() }
if ($s11Stats.Count -lt 3) {
  throw "La lámina 11 de defense-content.json debe contener 3 KPIs separados por '|' en slides[10][6] (encontrados: $($s11Stats.Count))."
}
$s14Lines = @(([string]$data.slides[13][2]) -split '\|') | ForEach-Object { $_.Trim() }

# Agrupar speech[] por número de lámina (1..14) para construir notas completas del orador
$notesBySlide = @{}
for ($s = 1; $s -le 14; $s++) {
  $slideMeta = $data.slides[$s - 1]
  $speechBlocks = @($data.speech | Where-Object { [int]$_[0] -eq $s })
  $lines = New-Object System.Collections.Generic.List[string]
  $lines.Add("Lámina $s — $($slideMeta[0])")
  $lines.Add("Guía: $($slideMeta[4])")
  foreach ($b in $speechBlocks) {
    $lines.Add("")
    $lines.Add("[$($b[1])] ($($b[2]))")
    $lines.Add([string]$b[3])
  }
  $lines.Add("")
  $lines.Add("Referencias: $($slideMeta[5])")
  $notesBySlide[$s] = ($lines -join "`r`n")
}

if ($DryRun) {
  $summary = [ordered]@{
    Mode               = "DRY_RUN"
    SourcePptx         = $srcPptx
    OutPptx            = $dstPptx
    OutPdf             = $dstPdf
    SlidesValidated    = $data.slides.Count
    SpeechBlocks       = $data.speech.Count
    QaItems            = $data.qa.Count
    NotesPrepared      = $notesBySlide.Count
    SyncVisibleMetrics = [bool]$SyncVisibleMetrics
    PlannedS11Kpis     = $s11Stats
    VisualLayoutScope  = "NOTAS_Y_KPI_S11_S14_SOLO_LAYOUT_VISUAL_MANUAL"
  }
  Write-Output ("SYNC_DEFENSE_DECK_DRY_RUN_PASS " + ($summary | ConvertTo-Json -Compress))
  exit 0
}

New-Item -ItemType Directory -Force -Path (Split-Path $dstPptx -Parent) | Out-Null
New-Item -ItemType Directory -Force -Path (Split-Path $dstPdf -Parent) | Out-Null

if ($srcPptx -ne $dstPptx) {
  Copy-Item -Path $srcPptx -Destination $dstPptx -Force
}

$ppt = $null
$pres = $null
$visibleUpdated = New-Object System.Collections.Generic.List[string]
try {
  $ppt = New-Object -ComObject PowerPoint.Application
  $officeVersion = "$($ppt.Version) (build $($ppt.Build))"
  # 0 = msoFalse (ReadOnly), 0 = Untitled, 0 = WithWindow (oculto en segundo plano)
  $pres = $ppt.Presentations.Open($dstPptx, 0, 0, 0)
  if ($pres.Slides.Count -ne 14) {
    throw "El PPTX contiene $($pres.Slides.Count) láminas; se esperaban exactamente 14."
  }

  if ($SyncSpeakerNotes) {
    for ($i = 1; $i -le 14; $i++) {
      $slide = $pres.Slides.Item($i)
      $notesShape = $slide.NotesPage.Shapes.Placeholders.Item(2)
      $notesShape.TextFrame.TextRange.Text = $notesBySlide[$i]
    }
  }

  if ($SyncVisibleMetrics) {
    # S11: actualizar KPIs visibles identificados por nombre estable de forma en la plantilla
    $slide11 = $pres.Slides.Item(11)
    foreach ($sh in $slide11.Shapes) {
      if (-not $sh.HasTextFrame) { continue }
      $nm = [string]$sh.Name
      if ($nm -eq "281 / 281" -or $nm -eq "KPI_FRONTEND_TESTS") {
        $sh.TextFrame.TextRange.Text = $s11Stats[0]
        $visibleUpdated.Add("S11:$nm=$($s11Stats[0])")
      } elseif ($nm -eq "264 / 264" -or $nm -eq "KPI_BACKEND_TESTS") {
        $sh.TextFrame.TextRange.Text = $s11Stats[1]
        $visibleUpdated.Add("S11:$nm=$($s11Stats[1])")
      } elseif ($nm -eq "0" -or $nm -eq "KPI_MIGRATIONS") {
        $sh.TextFrame.TextRange.Text = $s11Stats[2]
        $visibleUpdated.Add("S11:$nm=$($s11Stats[2])")
      } elseif ($S11SummaryText -and ($nm -like "65 archivos Vitest*" -or $nm -eq "KPI_S11_SUMMARY")) {
        $sh.TextFrame.TextRange.Text = $S11SummaryText
        $visibleUpdated.Add("S11:$nm=CUSTOM_SUMMARY")
      }
    }

    # S14: sincronizar bloque de cierre si coincide la forma de resumen
    $slide14 = $pres.Slides.Item(14)
    foreach ($sh in $slide14.Shapes) {
      if (-not $sh.HasTextFrame) { continue }
      $nm = [string]$sh.Name
      if ($nm -like "Cuatro recorridos demostrables*" -or $nm -eq "KPI_S14_SUMMARY") {
        $s14Text = "$($s14Lines[0]) · $($s14Lines[1])`r`nLa aceptación institucional y operativa se verifica por entorno."
        $sh.TextFrame.TextRange.Text = $s14Text
        $visibleUpdated.Add("S14:$nm=SYNCED")
      }
    }
  }

  $pres.Save()
  # 32 = ppSaveAsPDF
  $pres.SaveAs($dstPdf, 32)
  $slideCount = $pres.Slides.Count
  $pres.Close()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($pres) | Out-Null
  $pres = $null
} finally {
  if ($null -ne $pres) {
    try { $pres.Close() } catch {}
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($pres) | Out-Null } catch {}
  }
  if ($null -ne $ppt) {
    try { $ppt.Quit() } catch {}
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($ppt) | Out-Null } catch {}
  }
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}

$pptxHash = (Get-FileHash -Algorithm SHA256 -Path $dstPptx).Hash
$pdfHash = (Get-FileHash -Algorithm SHA256 -Path $dstPdf).Hash

$result = [ordered]@{
  Mode                 = "BUILD"
  OfficeVersion        = $officeVersion
  ComCleanupStatus     = "RELEASED_AND_GC_COLLECTED"
  Slides               = $slideCount
  VisibleShapesUpdated = @($visibleUpdated)
  VisualLayoutScope    = "NOTAS_Y_KPI_S11_S14_SOLO_LAYOUT_VISUAL_MANUAL"
  OutPptx              = $dstPptx
  PptxSha256           = $pptxHash
  OutPdf               = $dstPdf
  PdfSha256            = $pdfHash
}
$result | ConvertTo-Json -Depth 4
