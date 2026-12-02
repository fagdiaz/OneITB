<#
.SYNOPSIS
  Post-procesa el DOCX generado por Pandoc mediante Word COM y exporta el PDF definitivo bajo normas APA 7.
.DESCRIPTION
  Reemplaza scripts/scratch/update_v2_word_and_pdf.ps1 (MOD-05A):
  - Fija A4 y márgenes exactos de 2.54 cm (72 pt / 1440 twips) en todas las secciones.
  - Aplica cantSplit y tblHeader a todas las tablas (con bordes limpios).
  - Vincula KeepWithNext/KeepTogether en Títulos, Tabla X, Figura X, imágenes y Nota.
  - Aplica sangría francesa exacta de 1.27 cm (36 pt) + interlineado 2.0 en la sección 8 (Referencias Bibliográficas).
  - Quita sangría de primera línea en portada, títulos, figuras, notas e índice.
  - Reemplaza [TOC_PLACEHOLDER] con Tabla de Contenido nativa (niveles 1..3), actualiza campos y exporta PDF.
  - Libera todos los objetos COM y finaliza con exit code != 0 ante cualquier fallo.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)][string]$DocxPath,
  [string]$PdfPath = "",
  [bool]$ApplyApaReferences = $true,
  [bool]$ApaHorizontalTables = $true
)

$ErrorActionPreference = "Stop"
$resolvedDocx = (Resolve-Path $DocxPath).Path
if (-not $PdfPath) {
  $PdfPath = [System.IO.Path]::ChangeExtension($resolvedDocx, ".pdf")
} else {
  $PdfPath = [System.IO.Path]::GetFullPath($PdfPath)
}

$word = $null
$doc = $null
$pageCount = 0

try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0

  $doc = $word.Documents.Open($resolvedDocx)

  # 1. PageSetup A4 + 72 pt margins
  foreach ($sec in $doc.Sections) {
    $sec.PageSetup.PaperSize = 7
    $sec.PageSetup.TopMargin = 72.0
    $sec.PageSetup.BottomMargin = 72.0
    $sec.PageSetup.LeftMargin = 72.0
    $sec.PageSetup.RightMargin = 72.0
    $sec.PageSetup.DifferentFirstPageHeaderFooter = $true
  }

  # 2. Tablas: cantSplit + tblHeader + KeepWithNext en cabecera + AutoFit proporcional (APA 7 §7.17)
  foreach ($tbl in $doc.Tables) {
    $tbl.TopPadding = 4
    $tbl.BottomPadding = 4
    $tbl.LeftPadding = 5
    $tbl.RightPadding = 5
    $tblFontSize = if ($tbl.Columns.Count -ge 5) { [single]9 } else { [single]10 }
    $tbl.Range.Font.Size = $tblFontSize
    $tbl.Range.ParagraphFormat.FirstLineIndent = [single]0
    $tbl.Range.ParagraphFormat.LeftIndent = [single]0
    $tbl.Range.ParagraphFormat.LineSpacingRule = 0 # wdLineSpaceSingle
    $tbl.Range.ParagraphFormat.SpaceBefore = [single]1
    $tbl.Range.ParagraphFormat.SpaceAfter = [single]1
    $tbl.Range.ParagraphFormat.Alignment = 0 # izquierda

    # Distribución proporcional explícita de anchos de columna según longitud real de contenido (caja útil A4 = 451 pt)
    try {
      $colCount = $tbl.Columns.Count
      if ($colCount -ge 2) {
        $weights = New-Object double[] $colCount
        $maxRowsSample = [Math]::Min($tbl.Rows.Count, 25)
        for ($c = 1; $c -le $colCount; $c++) {
          $maxLen = 6.0
          for ($r = 1; $r -le $maxRowsSample; $r++) {
            try {
              $cellTxt = ($tbl.Cell($r, $c).Range.Text -replace "[\r\n\a]+", " ").Trim()
              if ($cellTxt.Length -gt $maxLen) { $maxLen = [double]$cellTxt.Length }
            } catch {}
          }
          # Raíz cuadrada suavizada para evitar columnas diminutas o gigantes
          $weights[$c - 1] = [Math]::Sqrt([Math]::Min($maxLen, 160.0))
        }
        $sumW = ($weights | Measure-Object -Sum).Sum
        $tbl.PreferredWidthType = 3 # wdPreferredWidthPoints
        $tbl.PreferredWidth = [single]451.0
        $tbl.AllowAutoFit = $false
        $rawPts = New-Object double[] $colCount
        for ($c = 1; $c -le $colCount; $c++) {
          $rawPts[$c - 1] = [Math]::Max(46.0, 451.0 * ($weights[$c - 1] / $sumW))
        }
        $rawSum = ($rawPts | Measure-Object -Sum).Sum
        for ($c = 1; $c -le $colCount; $c++) {
          $colPt = [single]([Math]::Round(451.0 * ($rawPts[$c - 1] / $rawSum), 1))
          $tbl.Columns.Item($c).PreferredWidthType = 3
          $tbl.Columns.Item($c).PreferredWidth = $colPt
        }
      }
    } catch {
      try { $tbl.AutoFitBehavior(2) } catch {}
    }

    if ($ApaHorizontalTables) {
      # Bordes APA 7: superior, inferior y debajo de fila de encabezado (sin bordes verticales)
      $tbl.Borders.InsideLineStyle = 0
      $tbl.Borders.OutsideLineStyle = 0
      $tbl.Borders.Item(-1).LineStyle = 1 # wdBorderTop
      $tbl.Borders.Item(-1).LineWidth = 8 # 1pt
      $tbl.Borders.Item(-3).LineStyle = 1 # wdBorderBottom
      $tbl.Borders.Item(-3).LineWidth = 8
      if ($tbl.Rows.Count -ge 1) {
        $tbl.Rows.Item(1).Borders.Item(-3).LineStyle = 1
        $tbl.Rows.Item(1).Borders.Item(-3).LineWidth = 6
        $tbl.Rows.Item(1).Range.Font.Bold = 1
      }
    } else {
      $tbl.Borders.Enable = 1
    }

    foreach ($row in $tbl.Rows) {
      $row.AllowBreakAcrossPages = $false
    }
    if ($tbl.Rows.Count -ge 1) {
      try {
        $tbl.Rows.Item(1).HeadingFormat = -1
        # Evita encabezado huérfano al pie de página (ej. Tabla 7)
        $tbl.Rows.Item(1).Range.ParagraphFormat.KeepWithNext = -1
      } catch { Write-Warning "No se pudo fijar HeadingFormat en tabla: $($_.Exception.Message)" }
    }
  }

  # 3. KeepWithNext, portada centrada, figuras/notas compactas APA 7, código sin sangría y §8
  $inReferences = $false
  $seenToc = $false
  $seenFirstSection = $false
  $totalParas = $doc.Paragraphs.Count

  for ($i = 1; $i -le $totalParas; $i++) {
    $p = $doc.Paragraphs.Item($i)
    $txt = ($p.Range.Text -replace "[\r\n\a\x0b\x0c]+", "").Trim()
    $styleName = ""
    try { $styleName = $p.Style.NameLocal } catch {}

    if ($txt -eq "Índice General" -or $txt -eq "[TOC_PLACEHOLDER]") {
      $seenToc = $true
    }
    if ($txt -match "^1\.\s+PRESENTACI[OÓ]N GENERAL DEL PROYECTO") {
      $seenFirstSection = $true
      $p.Format.PageBreakBefore = -1
    }
    if ($txt -match "^8\.\s+REFERENCIAS" -or ($styleName -match "Heading|Título" -and $txt -match "REFERENCIAS")) {
      $inReferences = $true
      $p.Format.KeepWithNext = -1
      $p.Format.FirstLineIndent = [single]0
      continue
    }

    # Portada (antes de Índice General): centrada y compacta en 1 página
    if (-not $seenToc) {
      $p.Format.FirstLineIndent = [single]0
      $p.Format.LeftIndent = [single]0
      $p.Format.Alignment = 1 # wdAlignParagraphCenter
      $p.Format.LineSpacingRule = 1 # 1.5
      $p.Format.SpaceBefore = [single]4
      $p.Format.SpaceAfter = [single]4
      continue
    }

    if (-not $seenFirstSection) {
      $p.Format.FirstLineIndent = [single]0
      continue
    }

    if ($styleName -match "Heading|Título") {
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
      continue
    }

    # Bloques de código fuente: sin sangría de 1.a línea e interlineado simple
    if ($styleName -match "Source Code|Verbatim|Preformatted|HTML Preformatted") {
      $p.Format.FirstLineIndent = [single]0
      $p.Format.LeftIndent = [single]12
      $p.Format.LineSpacingRule = 0
      continue
    }

    if ($txt -match "^(Figura|Tabla)\s+\d+") {
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
      $p.Format.LineSpacingRule = 0
      $p.Format.SpaceBefore = [single]6
      $p.Format.SpaceAfter = [single]2
      if ($i + 1 -le $totalParas) {
        $nextP = $doc.Paragraphs.Item($i + 1)
        $nextP.Format.KeepWithNext = -1
        $nextP.Format.KeepTogether = -1
        $nextP.Format.FirstLineIndent = [single]0
        $nextP.Format.LineSpacingRule = 0
        $nextP.Format.SpaceBefore = [single]0
        $nextP.Format.SpaceAfter = [single]4
      }
      continue
    }

    if ($p.Range.InlineShapes.Count -gt 0) {
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
      $p.Format.LineSpacingRule = 0
      $p.Format.SpaceBefore = [single]2
      $p.Format.SpaceAfter = [single]2
      $p.Format.Alignment = 1 # centrado
      if ($i + 1 -le $totalParas) {
        $afterP = $doc.Paragraphs.Item($i + 1)
        $afterTxt = ($afterP.Range.Text -replace "[\r\n\a]+", "").Trim()
        if ($afterTxt -match "^Nota\.") {
          $p.Format.KeepWithNext = -1
        }
      }
      continue
    }

    if ($txt -match "^Nota\.") {
      $p.Format.FirstLineIndent = [single]0
      $p.Format.LineSpacingRule = 0
      $p.Format.SpaceBefore = [single]6
      $p.Format.SpaceAfter = [single]10
      $p.Range.Font.Size = [single]10
      continue
    }

    # Subtítulos breves en negrita independiente (ej. Beneficios principales, Controles de seguridad...)
    if ($txt.Length -gt 0 -and $txt.Length -le 95 -and $p.Range.Bold -eq -1 -and (-not $inReferences)) {
      $p.Format.FirstLineIndent = [single]0
      $p.Format.KeepWithNext = -1
      $p.Format.SpaceBefore = [single]6
      $p.Format.SpaceAfter = [single]2
      continue
    }

    if ($inReferences -and $ApplyApaReferences -and $txt.Length -gt 0) {
      if ($txt -match "^La selecci[oó]n, el orden") {
        $p.Format.LeftIndent = [single]0
        $p.Format.FirstLineIndent = [single]36.0
        continue
      }
      $p.Format.LeftIndent = [single]36.0       # 1.27 cm
      $p.Format.FirstLineIndent = [single]-36.0 # sangría francesa 1.27 cm
      $p.Format.LineSpacingRule = 2     # interlineado 2.0
      $p.Format.SpaceBefore = [single]0
      $p.Format.SpaceAfter = [single]0
    }
  }

  # 4. Reemplazo de [TOC_PLACEHOLDER] con TOC nativo (niveles 1..3)
  $findRange = $doc.Content.Duplicate
  $found = $findRange.Find.Execute("[TOC_PLACEHOLDER]")
  if (-not $found) {
    throw "No se encontró [TOC_PLACEHOLDER] en el documento DOCX."
  }
  $findRange.Text = ""
  $toc = $doc.TablesOfContents.Add($findRange, $true, 1, 3)
  $toc.Update()
  $doc.Fields.Update() | Out-Null
  $toc.Update()

  # 5. Guardar DOCX y exportar PDF
  $officeVersion = "$($word.Version) (build $($word.Build))"
  $doc.Save()
  $doc.ExportAsFixedFormat($PdfPath, 17) # wdExportFormatPDF
  $pageCount = $doc.ComputeStatistics(2) # wdStatisticPages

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
}

$docxHash = (Get-FileHash -Algorithm SHA256 -Path $resolvedDocx).Hash
$pdfHash = (Get-FileHash -Algorithm SHA256 -Path $PdfPath).Hash
$result = [ordered]@{
  Status           = "PASS"
  OfficeVersion    = $officeVersion
  ComCleanupStatus = "RELEASED_AND_GC_COLLECTED"
  Pages            = $pageCount
  DocxPath         = $resolvedDocx
  DocxSha256       = $docxHash
  PdfPath          = $PdfPath
  PdfSha256        = $pdfHash
}
$result | ConvertTo-Json -Depth 4
