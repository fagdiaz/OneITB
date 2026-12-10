<#
.SYNOPSIS
  Post-procesa el DOCX generado por Pandoc mediante Word COM y exporta el PDF definitivo bajo normas APA 7.
.DESCRIPTION
  - Fija A4 y márgenes simétricos de anillado según la orientación.
  - Aplica [PAGE_BREAK] al párrafo siguiente y convierte los bloques horizontales en secciones.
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
$smartBreaksApplied = 0
$officeVersion = ""
$cleanupWarnings = New-Object System.Collections.Generic.List[string]

function Find-EditorialText($range, [string]$text) {
  $find = $range.Find
  $find.ClearFormatting()
  $find.Forward = $true
  $find.Wrap = 0 # wdFindStop
  $find.Format = $false
  $find.MatchWildcards = $false
  $find.MatchWholeWord = $false
  $find.MatchCase = $true
  return $find.Execute($text)
}

try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0

  $doc = $word.Documents.Open($resolvedDocx)

  # Las figuras horizontales consecutivas comparten un solo salto en el límite entre secciones.
  $landscapeSectionIndices = New-Object System.Collections.Generic.HashSet[int]
  $startAtPreviousBreak = $false
  $boundary = 0
  while ($true) {
    if (-not $startAtPreviousBreak) {
      $rStart = $doc.Content.Duplicate
      if (-not (Find-EditorialText $rStart "[LANDSCAPE_START]")) { break }
      $rStart.Expand(4) | Out-Null # wdParagraph
      $boundary = $rStart.Start
      $rStart.Delete() | Out-Null
      $insertion = $doc.Range($boundary, $boundary)
      $insertion.InsertBreak(2) # wdSectionBreakNextPage
    }

    $rEnd = $doc.Range(($boundary + 1), $doc.Content.End)
    if (-not (Find-EditorialText $rEnd "[LANDSCAPE_END]")) {
      throw "Falta [LANDSCAPE_END] para una sección horizontal."
    }
    $rEnd.Expand(4) | Out-Null
    $null = $landscapeSectionIndices.Add([int]$rEnd.Sections.Item(1).Index)
    $boundary = $rEnd.Start

    $startAtPreviousBreak = $false
    if ($rEnd.End -lt $doc.Content.End) {
      $following = $doc.Range($rEnd.End, $rEnd.End).Paragraphs.Item(1).Range
      if ($following.Text.Trim() -ceq "[LANDSCAPE_START]") {
        $following.Delete() | Out-Null
        $startAtPreviousBreak = $true
      }
    }
    $rEnd.Delete() | Out-Null
    $insertion = $doc.Range($boundary, $boundary)
    $insertion.InsertBreak(2)
  }

  while ($true) {
    $marker = $doc.Content.Duplicate
    if (-not (Find-EditorialText $marker "[PAGE_BREAK]")) { break }
    $marker.Expand(4) | Out-Null
    if ($marker.Text.Trim() -cne "[PAGE_BREAK]" -or $marker.End -ge $doc.Content.End) {
      throw "[PAGE_BREAK] debe ocupar un párrafo propio y tener un párrafo siguiente."
    }
    $position = $marker.Start
    $marker.Delete() | Out-Null
    $nextParagraph = $doc.Range($position, $position).Paragraphs.Item(1)
    $nextParagraph.Format.PageBreakBefore = $true
  }

  # 1. A4 con margen de perforación simétrico en el borde de anillado.
  $secNum = 0
  $legacyBrand = "OneITB" + "23"
  foreach ($sec in $doc.Sections) {
    $secNum++
    $sec.PageSetup.PaperSize = 7 # wdPaperA4
    $sec.PageSetup.Gutter = 0
    $sec.PageSetup.MirrorMargins = $false
    if ($landscapeSectionIndices.Contains($secNum)) {
      $sec.PageSetup.Orientation = 1 # wdOrientLandscape
      $sec.PageSetup.TopMargin = 80.0
      $sec.PageSetup.BottomMargin = 80.0
      $sec.PageSetup.LeftMargin = 54.0
      $sec.PageSetup.RightMargin = 54.0
      $sec.PageSetup.HeaderDistance = 48.0
      $sec.PageSetup.FooterDistance = 48.0
      $sec.PageSetup.DifferentFirstPageHeaderFooter = $false
    } else {
      $sec.PageSetup.Orientation = 0 # wdOrientPortrait
      $sec.PageSetup.TopMargin = 72.0
      $sec.PageSetup.BottomMargin = 72.0
      $sec.PageSetup.LeftMargin = 82.0
      $sec.PageSetup.RightMargin = 82.0
      $sec.PageSetup.HeaderDistance = 36.0
      $sec.PageSetup.FooterDistance = 36.0
      $sec.PageSetup.DifferentFirstPageHeaderFooter = ($secNum -eq 1)
    }
    if ($secNum -gt 1) {
      $sec.Headers.Item(1).LinkToPrevious = $false
      $sec.Footers.Item(1).LinkToPrevious = $false
      $sec.Footers.Item(1).PageNumbers.RestartNumberingAtSection = $false
    }
    $hdrRange = $sec.Headers.Item(1).Range.Duplicate
    if (Find-EditorialText $hdrRange $legacyBrand) {
      $hdrRange.Text = "OneITB"
    }
    $setup = $sec.PageSetup
    $availableWidth = $setup.PageWidth - $setup.LeftMargin - $setup.RightMargin
    foreach ($range in @($sec.Headers.Item(1).Range, $sec.Footers.Item(1).Range)) {
      $tabStops = $range.ParagraphFormat.TabStops
      $tabStops.ClearAll()
      $tabStops.Add([single]($availableWidth / 2), 1) | Out-Null # centro
      $tabStops.Add([single]$availableWidth, 2) | Out-Null # derecha
    }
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

    # Distribución proporcional explícita de anchos de columna según longitud real de contenido
    # y token indivisible más largo dentro de la caja útil de la sección.
    $tableSetup = $tbl.Range.Sections.Item(1).PageSetup
    $tableWidth = [Math]::Round(($tableSetup.PageWidth - $tableSetup.LeftMargin - $tableSetup.RightMargin), 1)
    $tbl.PreferredWidthType = 3 # wdPreferredWidthPoints
    $tbl.PreferredWidth = [single]$tableWidth
    $tbl.AllowAutoFit = $false
    try {
      $colCount = $tbl.Columns.Count
      if ($colCount -ge 2) {
        $weights = New-Object double[] $colCount
        $minTokenPts = New-Object double[] $colCount
        $maxRowsSample = [Math]::Min($tbl.Rows.Count, 120)
        for ($c = 1; $c -le $colCount; $c++) {
          $maxLen = 6.0
          $maxWordLen = 5
          for ($r = 1; $r -le $maxRowsSample; $r++) {
            try {
              $cellTxt = ($tbl.Cell($r, $c).Range.Text -replace "[\r\n\a]+", " ").Trim()
              if ($cellTxt.Length -gt $maxLen) { $maxLen = [double]$cellTxt.Length }
              $tokens = $cellTxt -split "\s+"
              foreach ($tk in $tokens) {
                # Proteger encabezados y códigos cortos (<=18 chars) contra particiones intra-palabra
                if ($tk.Length -le 18 -and $tk.Length -gt $maxWordLen) {
                  $maxWordLen = $tk.Length
                }
              }
            } catch {}
          }
          $weights[$c - 1] = [Math]::Sqrt([Math]::Min($maxLen, 160.0))
          $minTokenPts[$c - 1] = [Math]::Max(58.0, [Math]::Min(138.0, ($maxWordLen * ($tblFontSize * 0.72)) + 16.0))
        }
        $sumW = ($weights | Measure-Object -Sum).Sum
        $rawPts = New-Object double[] $colCount
        for ($c = 1; $c -le $colCount; $c++) {
          $rawPts[$c - 1] = [Math]::Max($minTokenPts[$c - 1], $tableWidth * ($weights[$c - 1] / $sumW))
        }
        $rawSum = ($rawPts | Measure-Object -Sum).Sum
        # Conservar el mínimo de cada columna cuando la caja útil tiene espacio suficiente.
        if ($rawSum -gt $tableWidth) {
          $excess = $rawSum - $tableWidth
          $slack = 0.0
          for ($c = 0; $c -lt $colCount; $c++) { $slack += [Math]::Max(0.0, $rawPts[$c] - $minTokenPts[$c]) }
          if ($slack -ge $excess) {
            for ($c = 0; $c -lt $colCount; $c++) {
              $colSlack = [Math]::Max(0.0, $rawPts[$c] - $minTokenPts[$c])
              $rawPts[$c] -= $excess * ($colSlack / $slack)
            }
            $rawSum = ($rawPts | Measure-Object -Sum).Sum
          }
        }
        $remainingWidth = $tableWidth
        for ($c = 1; $c -le $colCount; $c++) {
          $colPt = if ($c -eq $colCount) { [single]$remainingWidth } else {
            [single]([Math]::Round($tableWidth * ($rawPts[$c - 1] / $rawSum), 1))
          }
          $tbl.Columns.Item($c).PreferredWidthType = 3
          $tbl.Columns.Item($c).PreferredWidth = $colPt
          $remainingWidth -= $colPt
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
      # Evitar que la Nota de pie de tabla quede huérfana sola en la página siguiente (ej. Tabla 9)
      try {
        $afterTblRange = $doc.Range($tbl.Range.End, [Math]::Min($tbl.Range.End + 300, $doc.Content.End))
        if ($afterTblRange.Paragraphs.Count -ge 1) {
          $nextAfterTblTxt = ($afterTblRange.Paragraphs.Item(1).Range.Text -replace "[\r\n\a]+", "").Trim()
          if ($nextAfterTblTxt -match "^Nota\.") {
            $tbl.Rows.Item($tbl.Rows.Count).Range.ParagraphFormat.KeepWithNext = -1
          }
        }
      } catch {}
    }
  }

  # 3. KeepWithNext, portada equilibrada (1 página garantizada), capítulos en página nueva, figuras/notas compactas APA 7, código 9.5pt y §8
  $inReferences = $false
  $seenToc = $false
  $seenFirstSection = $false
  $inProjectObjective = $false
  $inCoverMeta = $false
  $coverImageCount = 0
  $tocHeadingIndex = -1
  $totalParas = $doc.Paragraphs.Count
  $chapterHeadingIndices = New-Object System.Collections.Generic.List[int]
  $subsectionHeadingIndices = New-Object System.Collections.Generic.List[int]
  $boldSubBlockIndices = New-Object System.Collections.Generic.List[int]

  for ($i = 1; $i -le $totalParas; $i++) {
    $p = $doc.Paragraphs.Item($i)
    $txt = ($p.Range.Text -replace "[\r\n\a\x0b\x0c]+", "").Trim()
    $styleName = ""
    try { $styleName = $p.Style.NameLocal } catch {}
    $inTable = $false
    try { $inTable = [bool]$p.Range.Information(12) } catch {}

    # Control de viudas y huérfanas en todo el documento (evita líneas sueltas al inicio/pie de página)
    if (-not $inTable) {
      try { $p.Format.WidowControl = -1 } catch {}
    }

    if ($txt -eq "Índice General" -or $txt -eq "[TOC_PLACEHOLDER]") {
      $seenToc = $true
      if ($txt -eq "Índice General" -and $tocHeadingIndex -lt 0) {
        $tocHeadingIndex = $i
      }
    }
    if ($txt -match "^1\.\s+PRESENTACI[OÓ]N GENERAL DEL PROYECTO") {
      $seenFirstSection = $true
      $p.Format.PageBreakBefore = -1
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
      $chapterHeadingIndices.Add($i)
      continue
    }
    if ($txt -match "^8\.\s+REFERENCIAS" -or ($styleName -match "Heading|Título" -and $txt -match "REFERENCIAS")) {
      $inReferences = $true
      $p.Format.PageBreakBefore = -1
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
      $chapterHeadingIndices.Add($i)
      continue
    }

    # Portada (antes de Índice General): equilibrada en 1 página A4
    # - Bloque superior e identidad OneITB centrados con aire generoso alrededor del logotipo del proyecto
    # - Bloque inferior informativo (Alumnos, Mesa evaluadora, Mesa de examen, Ciclo lectivo) alineado a la izquierda
    if (-not $seenToc) {
      $p.Format.FirstLineIndent = [single]0
      if ($txt -match "^Alumnos:") {
        $inCoverMeta = $true
        $p.Format.LeftIndent = [single]14
        $p.Format.Alignment = 0 # wdAlignParagraphLeft
        $p.Format.LineSpacingRule = 1 # 1.5
        $p.Format.SpaceBefore = [single]84
        $p.Format.SpaceAfter = [single]7
        continue
      }
      if ($inCoverMeta) {
        $p.Format.LeftIndent = [single]14
        $p.Format.Alignment = 0 # wdAlignParagraphLeft
        $p.Format.LineSpacingRule = 1 # 1.5
        $p.Format.SpaceBefore = [single]4
        $p.Format.SpaceAfter = [single]7
        continue
      }
      $p.Format.LeftIndent = [single]0
      $p.Format.Alignment = 1 # wdAlignParagraphCenter
      if ($txt -like "OneITB — Plataforma Web Integrada*") {
        $coverTitleRange = $p.Range.Duplicate
        $coverTitleRange.End = $coverTitleRange.End - 1 # Excluir la marca de párrafo
        $p.Format.KeepTogether = -1
      }
      if ($p.Range.InlineShapes.Count -gt 0) {
        $coverImageCount++
        $p.Format.LineSpacingRule = 0
        if ($coverImageCount -eq 1) {
          # Fila superior de escudos institucionales
          $p.Format.SpaceBefore = [single]10
          $p.Format.SpaceAfter = [single]20
        } else {
          # Logotipo protagonista OneITB claramente diferenciado de los textos superiores e inferiores
          $p.Format.SpaceBefore = [single]30
          $p.Format.SpaceAfter = [single]32
        }
        continue
      }
      if ($txt -match "^Memoria T[eé]cnica") {
        $p.Range.Font.Size = [single]12.5
        $p.Format.LineSpacingRule = 1
        $p.Format.SpaceBefore = [single]22
        $p.Format.SpaceAfter = [single]26
        continue
      }
      $p.Format.LineSpacingRule = 1 # 1.5
      $p.Format.SpaceBefore = [single]4
      $p.Format.SpaceAfter = [single]6
      continue
    }

    if (-not $seenFirstSection) {
      $p.Format.FirstLineIndent = [single]0
      continue
    }

    # Los objetivos y límites de §1.2 comparten página con interlineado de 1,5.
    if ($txt -match "^1\.2\s+Objetivo Global del Proyecto$") {
      $inProjectObjective = $true
    } elseif ($txt -match "^1\.3\s+") {
      $inProjectObjective = $false
    } elseif ($inProjectObjective) {
      $p.Format.LineSpacingRule = 1 # wdLineSpace1pt5
    }

    if ((-not $inTable) -and ($styleName -match "Heading|Título")) {
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
      if ($txt -in @("4.2 Diagrama de Despliegue", "7.10 Gestión del proyecto")) {
        $p.Format.SpaceBefore = [single]32
      }
      # Todo capítulo principal (1. .. 8. / Heading 1 o Heading 2) inicia SIEMPRE en página nueva
      if (($styleName -match "(Heading|Título)\s*[12]\b") -or ($txt -match "^[1-8]\.\s+[A-ZÁÉÍÓÚÑ]")) {
        $p.Format.PageBreakBefore = -1
        $chapterHeadingIndices.Add($i)
      } elseif (($styleName -match "(Heading|Título)\s*4\b") -or ($txt -match "^\d+\.\d+\.\d+\s+")) {
        # Cada vista DER (3.3.1..3.3.3) y cada grupo de interfaz (3.5.2..3.5.8) inicia limpio en página nueva
        if ($txt -match "^3\.3\.[1-3]\b" -or $txt -match "^3\.5\.[2-8]\b") {
          $p.Format.PageBreakBefore = -1
        }
        $subsectionHeadingIndices.Add($i)
      } elseif (($styleName -match "(Heading|Título)\s*3\b") -or ($txt -match "^\d+\.\d+")) {
        $subsectionHeadingIndices.Add($i)
      }
      continue
    }

    # Bloques de código fuente: 9.5 pt legible en imprenta, sin sangría de 1.a línea e interlineado simple
    if ($styleName -match "Source Code|Verbatim|Preformatted|HTML Preformatted") {
      $p.Format.FirstLineIndent = [single]0
      $p.Format.LeftIndent = [single]8
      $p.Format.LineSpacingRule = 0
      $p.Format.KeepTogether = -1
      try { $p.Range.Font.Size = [single]9.5 } catch {}
      continue
    }

    if ($txt -match "^La Tabla 8 resume\b") {
      $p.Format.KeepTogether = -1
      $p.Format.KeepWithNext = -1
    }

    if ($txt -match "^(Figura|Tabla)\s+\d+$") {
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
      if ($txt -eq "Tabla 8") {
        $controlTable = $doc.Paragraphs.Item($i + 2).Range.Tables.Item(1)
        $controlTable.Range.ParagraphFormat.KeepWithNext = -1
      }
      continue
    }

    if ($p.Range.InlineShapes.Count -gt 0) {
      $imageSectionIndex = [int]$p.Range.Sections.Item(1).Index
      $isLandscapeImg = $landscapeSectionIndices.Contains($imageSectionIndex)
      $maxImgW = if ($isLandscapeImg) { [single]716.0 } else { [single]426.0 }
      $maxImgH = if ($isLandscapeImg) { [single]325.0 } else { [single]555.0 }
      if ($isLandscapeImg -and ($i + 2 -le $totalParas)) {
        $description = $doc.Paragraphs.Item($i + 2)
        if ($description.Range.Text -match "^La Figura\s+\d+\b" -and
            $description.Range.Sections.Item(1).Index -eq $imageSectionIndex) {
          $maxImgH = [single]290.0
          $doc.Paragraphs.Item($i + 1).Format.KeepWithNext = -1
          $description.Format.KeepTogether = -1
        }
      }
      foreach ($sh in $p.Range.InlineShapes) {
        $sh.LockAspectRatio = -1
        if ($isLandscapeImg -or $sh.Width -gt $maxImgW) { $sh.Width = $maxImgW }
        if ($sh.Height -gt $maxImgH) { $sh.Height = $maxImgH }
      }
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
      $p.Format.KeepTogether = -1
      $p.Format.LineSpacingRule = 0
      $p.Format.SpaceBefore = [single]6
      $p.Format.SpaceAfter = [single]10
      $p.Range.Font.Size = [single]10
      continue
    }

    # Subtítulos breves en negrita independiente (ej. Beneficios principales, Controles de seguridad...)
    if ((-not $inTable) -and $txt.Length -gt 0 -and $txt.Length -le 95 -and $p.Range.Bold -eq -1 -and (-not $inReferences)) {
      $p.Format.FirstLineIndent = [single]0
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.SpaceBefore = [single]6
      $p.Format.SpaceAfter = [single]2
      $boldSubBlockIndices.Add($i)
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
      $p.Format.KeepTogether = -1
    }
  }

  # 4. Reemplazo de [TOC_PLACEHOLDER] con TOC nativo clickeable (niveles 1..3 + UseHyperlinks=$true)
  $findRange = $doc.Content.Duplicate
  $found = Find-EditorialText $findRange "[TOC_PLACEHOLDER]"
  if (-not $found) {
    throw "No se encontró [TOC_PLACEHOLDER] en el documento DOCX."
  }
  $findRange.Text = ""
  $toc = $doc.TablesOfContents.Add($findRange, $true, 1, 3, $false, [Type]::Missing, $true, $true, [Type]::Missing, $true, $true, $true)
  $toc.Update()
  $doc.Fields.Update() | Out-Null
  $toc.Update()
  $doc.Repaginate()

  # 4.1 Garantizar que la portada quepa estrictamente en la página 1 (Índice General debe iniciar en p. 2)
  if ($tocHeadingIndex -gt 0) {
    $tocRange = $doc.Paragraphs.Item($tocHeadingIndex).Range.Duplicate
    $tocRange.Collapse(1)
    $tocPage = [int]$tocRange.Information(3)
    if ($tocPage -gt 2) {
      # Compactar espaciado de portada antes del TOC para mantener 1 sola página
      for ($ci = 1; $ci -lt $tocHeadingIndex; $ci++) {
        $cp = $doc.Paragraphs.Item($ci)
        $cp.Format.LineSpacingRule = 0
        $cp.Format.SpaceBefore = [single]2
        $cp.Format.SpaceAfter = [single]2
      }
      $doc.Repaginate()
      $tocRange2 = $doc.Paragraphs.Item($tocHeadingIndex).Range.Duplicate
      $tocRange2.Collapse(1)
      $tocPage = [int]$tocRange2.Information(3)
      if ($tocPage -gt 2) {
        throw "PORTADA_OVERFLOW: El Índice General comenzó en la página $tocPage en lugar de la página 2."
      }
    }
  }

  # 4.2 Motor determinista de paginación editorial para subtítulos (H3/H4) y bloques destacados:
  # Evita fragmentos huérfanos al pie de página: si un subapartado no entra limpio en el espacio restante
  # de la página actual, comienza directamente en la página siguiente (priorizando prolijidad sobre ahorrar páginas).
  $allBreakBoundaries = New-Object System.Collections.Generic.List[int]
  $totalNow = $doc.Paragraphs.Count
  $headingMeta = New-Object System.Collections.Generic.List[object]
  $seenBody = $false

  for ($idx = 1; $idx -le $totalNow; $idx++) {
    $p = $doc.Paragraphs.Item($idx)
    $inTbl = $false
    try { $inTbl = [bool]$p.Range.Information(12) } catch {}
    if ($inTbl) { continue }
    $st = ""
    try { $st = $p.Style.NameLocal } catch {}
    $t = ($p.Range.Text -replace "[\r\n\a\x0b\x0c]+", "").Trim()
    if (-not $t) { continue }
    if ($t -match "^1\.\s+PRESENTACI[OÓ]N GENERAL DEL PROYECTO") { $seenBody = $true }
    if (-not $seenBody) { continue }

    if (($st -match "(Heading|Título)\s*[12]\b") -or ($t -match "^[1-8]\.\s+[A-ZÁÉÍÓÚÑ]")) {
      $headingMeta.Add([PSCustomObject]@{ Index = $idx; Level = 2; Text = $t })
    } elseif (($st -match "(Heading|Título)\s*3\b") -or ($t -match "^\d+\.\d+\s+")) {
      $headingMeta.Add([PSCustomObject]@{ Index = $idx; Level = 3; Text = $t })
    } elseif (($st -match "(Heading|Título)\s*4\b") -or ($t -match "^\d+\.\d+\.\d+\s+")) {
      $headingMeta.Add([PSCustomObject]@{ Index = $idx; Level = 4; Text = $t })
    } elseif ($t.Length -le 95 -and $p.Range.Bold -eq -1 -and ($t -notmatch "^(Figura|Tabla)\s+\d+") -and ($t -notmatch "^Nota\.")) {
      $headingMeta.Add([PSCustomObject]@{ Index = $idx; Level = 5; Text = $t })
    }
  }

  $smartBreaksApplied = 0
  for ($h = 0; $h -lt $headingMeta.Count; $h++) {
    $cur = $headingMeta[$h]
    if ($cur.Level -eq 2) { continue } # Capítulos ya tienen PageBreakBefore = -1

    $p = $doc.Paragraphs.Item($cur.Index)
    if ($p.Format.PageBreakBefore -eq -1) { continue }
    $rStart = $p.Range.Duplicate
    $rStart.Collapse(1) # wdCollapseStart
    $startPage = [int]$rStart.Information(3)
    $startY = [double]$rStart.Information(6) # A4 printable Y: 72 pt .. 770 pt (altura útil = 698 pt)

    # Si ya arranca arriba de la página (margen superior 72 pt + tolerancia 45 pt), no tocar
    if ($startY -le 118.0) { continue }

    # Buscar el último párrafo perteneciente a este bloque (antes del próximo encabezado de nivel <= actual)
    $endIdx = $totalNow
    for ($n = $h + 1; $n -lt $headingMeta.Count; $n++) {
      if ($headingMeta[$n].Level -le $cur.Level) {
        $endIdx = $headingMeta[$n].Index - 1
        break
      }
    }
    while ($endIdx -gt $cur.Index) {
      $et = ($doc.Paragraphs.Item($endIdx).Range.Text -replace "[\r\n\a\x0b\x0c]+", "").Trim()
      if ($et -or $doc.Paragraphs.Item($endIdx).Range.InlineShapes.Count -gt 0) { break }
      $endIdx--
    }

    $endP = $doc.Paragraphs.Item($endIdx)
    $rEnd = $endP.Range.Duplicate
    $rEnd.End = [Math]::Max($rEnd.Start, ($rEnd.End - 1)) # medir antes de la marca de párrafo
    $rEnd.Collapse(0) # wdCollapseEnd
    $endPage = [int]$rEnd.Information(3)
    $endY = [double]$rEnd.Information(6)

    # Si todo el subapartado/bloque ya entra completo en la página actual, dejarlo allí (flujo natural)
    if ($endPage -le $startPage) { continue }

    $shouldBreak = $false
    if ($cur.Level -in @(3, 4)) {
      # Regla 1: Solo saltar si el subtítulo arranca en el tercio inferior (Y >= 470 pt) y se parte
      if ($startY -ge 470.0) {
        $shouldBreak = $true
      }
      # Regla 2: Solo mover bloques breves si ya pasaron la mitad de página (evita hojas ralas como §2.2)
      elseif ($startY -ge 420.0 -and $endPage -eq ($startPage + 1)) {
        $estimatedHeightPts = (770.0 - $startY) + ($endY - 72.0)
        if ($estimatedHeightPts -le 650.0) {
          $shouldBreak = $true
        }
      }
    } elseif ($cur.Level -eq 5) {
      # Sub-bloques en negrita (ej. Beneficios principales, Límites deliberados del alcance, vistas de 3.5):
      # Si empieza en la mitad inferior (Y >= 410 pt) y su bloque se parte, o si el bloque entero entra en 1 página -> pasar a la siguiente
      if ($startY -ge 410.0) {
        $shouldBreak = $true
      } elseif ($endPage -eq ($startPage + 1)) {
        $estimatedHeightPts = (770.0 - $startY) + ($endY - 72.0)
        if ($estimatedHeightPts -le 620.0 -and $startY -ge 280.0) {
          $shouldBreak = $true
        }
      }
    }

    if ($shouldBreak) {
      $p.Format.PageBreakBefore = -1
      $smartBreaksApplied++
      $doc.Repaginate()
    }
  }

  # Actualizar TOC y campos después de estabilizar todos los saltos de página
  $doc.Repaginate()
  $toc.Update()
  $doc.Fields.Update() | Out-Null
  $toc.Update()
  $doc.Repaginate()

  $expectedTitle = "OneITB — Plataforma Web Integrada de Comunidad Académica," + [char]11 + "Seguimiento y Empleabilidad"
  if ($null -eq $coverTitleRange -or $coverTitleRange.Text -cne $expectedTitle -or
      $coverTitleRange.ComputeStatistics(1) -ne 2 -or $coverTitleRange.Information(3) -ne 1) {
    throw "PORTADA_TITULO: Se esperan las dos líneas aprobadas en la primera página."
  }
  if ($tocHeadingIndex -lt 1) { throw "PORTADA_INDICE: Falta el encabezado del índice." }
  $tocStart = $doc.Paragraphs.Item($tocHeadingIndex).Range.Duplicate
  $tocStart.Collapse(1)
  if ($tocStart.Information(3) -ne 2) { throw "PORTADA_INDICE: El índice debe comenzar en la página 2." }

  # 5. Guardar DOCX y exportar PDF con marcadores de títulos e hipervínculos de TOC clickeables
  $officeVersion = "$($word.Version) (build $($word.Build))"
  $doc.Save()
  $doc.ExportAsFixedFormat(
    $PdfPath,
    17,     # wdExportFormatPDF
    $false, # OpenAfterExport
    0,      # wdExportOptimizeForPrint
    0,      # wdExportAllDocument
    1,      # From
    1,      # To
    0,      # wdExportDocumentContent
    $true,  # IncludeDocProps
    $true,  # KeepIRM
    1,      # wdExportCreateHeadingBookmarks (marcadores + TOC clickeable)
    $true,  # DocStructureTags
    $true,  # BitmapMissingFonts
    $false  # UseISO19005_1
  )
  $pageCount = $doc.ComputeStatistics(2) # wdStatisticPages

  $doc.Close(0)
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null
  $doc = $null
} finally {
  if ($null -ne $doc) {
    try { $doc.Close(0) } catch { $cleanupWarnings.Add("doc.Close: $($_.Exception.Message)") }
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($doc) | Out-Null } catch { $cleanupWarnings.Add("doc.Release: $($_.Exception.Message)") }
  }
  if ($null -ne $word) {
    try { $word.Quit() } catch { $cleanupWarnings.Add("word.Quit: $($_.Exception.Message)") }
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null } catch { $cleanupWarnings.Add("word.Release: $($_.Exception.Message)") }
  }
  [GC]::Collect()
  [GC]::WaitForPendingFinalizers()
}

$docxHash = (Get-FileHash -Algorithm SHA256 -Path $resolvedDocx).Hash
$pdfHash = (Get-FileHash -Algorithm SHA256 -Path $PdfPath).Hash
$cleanupStatus = if ($cleanupWarnings.Count -eq 0) { "RELEASED_AND_GC_COLLECTED" } else { "RELEASED_WITH_WARNINGS: " + ($cleanupWarnings -join "; ") }
$result = [ordered]@{
  Status             = "PASS"
  OfficeVersion      = $officeVersion
  ComCleanupStatus   = $cleanupStatus
  SmartBreaksApplied = $smartBreaksApplied
  Pages              = $pageCount
  DocxPath           = $resolvedDocx
  DocxSha256         = $docxHash
  PdfPath            = $PdfPath
  PdfSha256          = $pdfHash
}
$result | ConvertTo-Json -Depth 4
