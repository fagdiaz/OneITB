# Toolchain Reproducible de Documentación Final (`scripts/docs-build/`)

Pipeline versionado y parametrizado que reemplaza los scripts efímeros de `scripts/scratch/` (`MOD-05A` / `MOD-03` / `MOD-07`).

## Archivos

| Archivo | Función |
|---|---|
| `generate-df04-diagrams.mjs` | Generador determinista `DF-04` (`MOD-03`): produce los 6 archivos `.drawio` editables y sus 6 PNGs ≥300 DPI (`07a`–`07c` DER de 39 entidades / 67 FKs exactas contra EF Core con conectores visuales ortogonales Crow's Foot a `2720×3440 px` / ~446 DPI; `11`–`13` gráficos de gestión a `2400×1500 px`). Admite `--dry-run`. |
| `figures.manifest.json` | Fuente única declarativa de las **30 figuras APA 7** (`Figura 1`..`Figura 30`) y logos de portada (`logo-beltran-oficial.jpg` acotado a `2.55in` para ≥300 DPI efectivos). |
| `configure-reference.ps1` | Reconstruye `OneITB23_Pandoc_Reference.docx` desde `pandoc --print-default-data-file reference.docx` (A4, márgenes `2,54 cm` / `1440 twips`, idioma `es-AR`, interlineado `2.0`, sangría primera línea `1,27 cm`, sangría francesa `1,27 cm` en Bibliografía, encabezados/pies unificados, estilos por ID `WdBuiltinStyle` independiente del idioma). |
| `build-docx.mjs` | Valida existencia de los 30 activos (fail-fast), genera `DOCUMENTO_MAQUETACION.md` resolviendo los 30 `<!-- FIGURE_SLOT:<slot> -->` en formato APA 7 (**Figura X** / *Título* / imagen / *Nota.*), exige `0` bloques Mermaid y `0` fugas meta-editoriales, y compila vía Pandoc con `--from=markdown-implicit_figures`. Admite `--dry-run`. |
| `finalize-word-pdf.ps1` | Automatización Word COM: aplica `cantSplit`, `tblHeader`, anchos proporcionales normalizados a `451 pt`, bordes APA 7, `KeepWithNext` en Títulos/Tablas/Figuras/Notas, sangría francesa `1,27 cm` en `§8 Referencias`, reemplaza `[TOC_PLACEHOLDER]`, exporta PDF, reporta `OfficeVersion` + `ComCleanupStatus` y libera todos los objetos COM. |
| `build-all.ps1` | Orquestador integral que encadena `configure-reference.ps1` (opcional) → `build-docx.mjs` → `finalize-word-pdf.ps1` y emite `<OutName>.provenance.json` con `WorkingTreeClean`, `CommandInvoked`, `OfficeVersion`, `ComCleanupStatus` y SHA-256 de entradas, plantilla, DOCX y PDF. En `-DryRun` no escribe en disco y rechaza la combinación `-DryRun -RebuildReference` (`G02-05`). |
| `build-master-packet.mjs` | Generador determinista `MOD-07` que compila `docs/academic/defense/OneITB23-Paquete-maestro.pdf` desde `defense-content.json` (14 láminas, 23 bloques de guion, 20 Q&A y metadatos parametrizados) vía HTML imprimible A4 + Chrome Headless. Admite `--dry-run`. |
| `sync-defense-deck.ps1` | Sincronizador PowerPoint COM `MOD-07` que valida `defense-content.json` (14 láminas, ≥20 Q&A), actualiza las notas del orador (14/14) y los indicadores KPI visibles de S11/S14 en `OneITB23-Defensa.pptx`, y exporta `OneITB23-Diapositivas.pdf` con SHA-256. **Alcance explícito (`G02-04`):** los cambios de layout visual o inserción de capturas HD se realizan manualmente en PowerPoint y se auditan 14/14 sobre el PDF exportado. |

## Uso

```powershell
# Generación DF-04 (.drawio + PNG >=300 DPI)
node scripts/docs-build/generate-df04-diagrams.mjs --dry-run
node scripts/docs-build/generate-df04-diagrams.mjs

# Validación en seco Memoria (sin escrituras en disco)
& "scripts/docs-build/build-all.ps1" -Version "3.0" -CutoffDate "Diciembre de 2026" -OutName "OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL" -DryRun

# Compilación oficial Memoria (reconstruyendo plantilla APA 7 + DOCX + PDF + JSON de procedencia)
& "scripts/docs-build/build-all.ps1" -Version "3.0" -CutoffDate "Diciembre de 2026" -OutName "OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL" -RebuildReference
```
