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
$smartBreaksApplied = 0
$officeVersion = ""
$cleanupWarnings = New-Object System.Collections.Generic.List[string]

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

    # Distribución proporcional explícita de anchos de columna según longitud real de contenido
    # y token indivisible más largo (evita cortes como "Fronten/d" o "RF-/004D" en caja útil A4 = 451 pt)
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
        $tbl.PreferredWidthType = 3 # wdPreferredWidthPoints
        $tbl.PreferredWidth = [single]451.0
        $tbl.AllowAutoFit = $false
        $rawPts = New-Object double[] $colCount
        for ($c = 1; $c -le $colCount; $c++) {
          $rawPts[$c - 1] = [Math]::Max($minTokenPts[$c - 1], 451.0 * ($weights[$c - 1] / $sumW))
        }
        $rawSum = ($rawPts | Measure-Object -Sum).Sum
        # Si la suma excede 451 pt, reducir proporcionalmente solo el excedente sobre minTokenPts
        if ($rawSum -gt 451.0) {
          $excess = $rawSum - 451.0
          $slack = 0.0
          for ($c = 0; $c -lt $colCount; $c++) { $slack += [Math]::Max(0.0, $rawPts[$c] - $minTokenPts[$c]) }
          if ($slack -gt 0.1) {
            for ($c = 0; $c -lt $colCount; $c++) {
              $colSlack = [Math]::Max(0.0, $rawPts[$c] - $minTokenPts[$c])
              $rawPts[$c] -= $excess * ($colSlack / $slack)
            }
            $rawSum = ($rawPts | Measure-Object -Sum).Sum
          }
        }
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
        $p.Format.SpaceBefore = [single]36
        $p.Format.SpaceAfter = [single]8
        try {
          $topBorder = $p.Format.Borders.Item(-1) # wdBorderTop
          $topBorder.LineStyle = 1
          $topBorder.LineWidth = 6
          $topBorder.Color = 0x997352 # azul pizarra editorial
        } catch {}
        continue
      }
      if ($inCoverMeta) {
        $p.Format.LeftIndent = [single]14
        $p.Format.Alignment = 0 # wdAlignParagraphLeft
        $p.Format.LineSpacingRule = 1 # 1.5
        $p.Format.SpaceBefore = [single]4
        $p.Format.SpaceAfter = [single]8
        continue
      }
      $p.Format.LeftIndent = [single]0
      $p.Format.Alignment = 1 # wdAlignParagraphCenter
      if ($p.Range.InlineShapes.Count -gt 0) {
        $coverImageCount++
        $p.Format.LineSpacingRule = 0
        if ($coverImageCount -eq 1) {
          # Fila superior de escudos institucionales
          $p.Format.SpaceBefore = [single]6
          $p.Format.SpaceAfter = [single]22
        } else {
          # Logotipo protagonista OneITB claramente diferenciado de los textos superiores e inferiores
          $p.Format.SpaceBefore = [single]38
          $p.Format.SpaceAfter = [single]30
        }
        continue
      }
      if ($txt -match "^OneITB23") {
        $p.Range.Font.Size = [single]15
        $p.Format.LineSpacingRule = 1
        $p.Format.SpaceBefore = [single]4
        $p.Format.SpaceAfter = [single]8
        continue
      }
      if ($txt -match "^Memoria T[eé]cnica") {
        $p.Range.Font.Size = [single]12.5
        $p.Format.LineSpacingRule = 1
        $p.Format.SpaceBefore = [single]2
        $p.Format.SpaceAfter = [single]18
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

    if ((-not $inTable) -and ($styleName -match "Heading|Título")) {
      $p.Format.KeepWithNext = -1
      $p.Format.KeepTogether = -1
      $p.Format.FirstLineIndent = [single]0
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
    $rEnd.Collapse(0) # wdCollapseEnd
    $endPage = [int]$rEnd.Information(3)
    $endY = [double]$rEnd.Information(6)

    # Si todo el subapartado/bloque ya entra completo en la página actual, dejarlo allí (flujo natural)
    if ($endPage -le $startPage) { continue }

    $shouldBreak = $false
    if ($cur.Level -in @(3, 4)) {
      # Regla 1: Si el subtítulo empieza por debajo del 35% útil (Y >= 315 pt) y se parte a la página siguiente -> salto limpio
      if ($startY -ge 315.0) {
        $shouldBreak = $true
      }
      # Regla 2: Si el subapartado completo entra en UNA sola página al pasarlo a la siguiente (evita partir subapartados breves como 1.2)
      elseif ($endPage -eq ($startPage + 1)) {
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
