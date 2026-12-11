# Toolchain Reproducible de Documentación Final (`scripts/docs-build/`)

Pipeline versionado y parametrizado que reemplaza los scripts efímeros de `scripts/scratch/` (`MOD-05A` / `MOD-03` / `MOD-07`).

## Archivos

| Archivo | Función |
|---|---|
| `generate-df04-diagrams.mjs` | Generador determinista `DF-04` (`MOD-03`): produce los 6 archivos `.drawio` editables y sus 6 PNGs ≥300 DPI (`07a`–`07c` DER de 39 entidades / 67 FKs exactas contra EF Core con conectores visuales ortogonales Crow's Foot a `2720×3440 px` / ~446 DPI; `11`–`13` gráficos de gestión a `2400×1500 px`). Admite `--dry-run`. |
| `figures.manifest.json` | Fuente única declarativa de las **31 figuras APA 7** de la Memoria v3.7 y de los logos de portada. |
| `configure-reference.ps1` | Reconstruye `OneITB23_Pandoc_Reference.docx` desde `pandoc --print-default-data-file reference.docx` (A4, márgenes `2,54 cm` / `1440 twips`, idioma `es-AR`, interlineado `2.0`, sangría primera línea `1,27 cm`, sangría francesa `1,27 cm` en Bibliografía, encabezados/pies unificados, estilos por ID `WdBuiltinStyle` independiente del idioma). |
| `build-docx.mjs` | Valida los activos y los 31 marcadores `<!-- FIGURE_SLOT:<slot> -->` de v3.7, genera `DOCUMENTO_MAQUETACION.md` con figuras APA 7 y compila vía Pandoc con `--from=markdown-implicit_figures`. Admite `--dry-run`. |
| `finalize-word-pdf.ps1` | Automatización Word COM: aplica `cantSplit`, `tblHeader`, anchos proporcionales normalizados a `451 pt`, bordes APA 7, `KeepWithNext` en Títulos/Tablas/Figuras/Notas, sangría francesa `1,27 cm` en `§8 Referencias`, reemplaza `[TOC_PLACEHOLDER]`, exporta PDF, reporta `OfficeVersion` + `ComCleanupStatus` y libera todos los objetos COM. |
| `build-all.ps1` | Orquestador integral que encadena `configure-reference.ps1` (opcional) → `build-docx.mjs` → `finalize-word-pdf.ps1` y emite `<OutName>.provenance.json` con `WorkingTreeClean`, `CommandInvoked`, `OfficeVersion`, `ComCleanupStatus` y SHA-256 de entradas, plantilla, DOCX y PDF. En `-DryRun` no escribe en disco y rechaza la combinación `-DryRun -RebuildReference` (`G02-05`). |
| `build-defense-deck.mjs` | Genera `OneITB-Defensa.pptx` con 18 diapositivas y 18 notas. Resuelve `pptxgenjs` desde Node o la ruta explícita en `PPTXGENJS_PATH`. Admite `--dry-run`. |
| `build-master-packet.mjs` | Genera `OneITB-Paquete-maestro.pdf` desde `defense-content.json` (18 diapositivas, 18 bloques de guion y 20 preguntas) vía HTML A4 y Chrome Headless. Admite `--dry-run`. |
| `sync-defense-deck.ps1` | Verifica que el PPTX fuente tenga 18 diapositivas en formato 16:9, exporta `OneITB-Defensa.ppt` y `OneITB-Diapositivas.pdf` mediante PowerPoint COM e informa sus huellas SHA-256. Admite `-DryRun` sin iniciar PowerPoint. |

## Uso

```powershell
# Generación DF-04 (.drawio + PNG >=300 DPI)
node scripts/docs-build/generate-df04-diagrams.mjs --dry-run
node scripts/docs-build/generate-df04-diagrams.mjs

# Validación en seco Memoria (sin escrituras en disco)
& "scripts/docs-build/build-all.ps1" -Version "3.7" -CutoffDate "Diciembre de 2026" -OutName "OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL" -DryRun

# Verificación sin escrituras de los materiales de defensa
node scripts/docs-build/build-defense-deck.mjs --dry-run
& "scripts/docs-build/sync-defense-deck.ps1" -DryRun
node scripts/docs-build/build-master-packet.mjs --cutoff-date "Diciembre de 2026" --dry-run
```
