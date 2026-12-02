# Dossier de Trabajo — `MOD-05A`: Toolchain Versionada y Reproducible (`scripts/docs-build/`)

**Fecha:** 2026-12-01 (revisión R2 post-`GOB-20261201-02`, remediando `G02-05`, `G02-06` y `G02-09`)
**Estado:** EXPORTACIÓN STAGING COMPROBADA Y HARDENING R2 APLICADO (`build-all.ps1` rechaza `-DryRun -RebuildReference` y no escribe en disco en `-DryRun`; `.provenance.json` ampliado con `WorkingTreeClean`, hashes de entradas, `OfficeVersion`, `CommandInvoked` y `ComCleanupStatus`; certificación visual formal por rangos vinculada al SHA-256 final pendiente de `MOD-06`)
**Agentes ejecutores:** Subagente `research` (`MOD-05A Toolchain Researcher`) + `Local AGY (Gemini 4 Neon High · Alto)`

---

## 1. Problemas Resueltos respecto a `scripts/scratch/`

1. **Reproducibilidad en Git:** La cadena completa quedó versionada en `scripts/docs-build/` (`figures.manifest.json`, `configure-reference.ps1`, `build-docx.mjs`, `finalize-word-pdf.ps1`, `build-all.ps1`, `README.md`), eliminando dependencia de archivos ignorados (`scripts/scratch/custom-reference.docx`, rutas absolutas de usuario).
2. **Parametrización estricta:** `--version`, `--cutoff-date`, `--out-name` y `--manifest` son parámetros obligatorios (0 hardcodeo de `v2.0` o `infografia-oneitb-oficial.png`).
3. **Brechas APA 7 detectadas y corregidas en el generador de plantilla y Word COM:**
   - Idioma cambiado de `en-US` a **`es-AR`** (`11274`).
   - Interlineado **`2.0`** y sangría de primera línea **`1,27 cm` (`36 pt`)** en cuerpo, removida explícitamente en portada, índice, títulos, figuras y notas.
   - Sangría francesa **`1,27 cm`** (`LeftIndent=36pt`, `FirstLineIndent=-36pt`) aplicada sobre toda la sección `§8 REFERENCIAS BIBLIOGRÁFICAS`.
   - `KeepWithNext` ampliado a **`^Tabla\s+\d+`** además de títulos, `^Figura\s+\d+`, imágenes y `^Nota\.`.
   - `logo-beltran-oficial.jpg` acotado por gate preflight a **`≤2.55 in`** (≥302 DPI efectivos).
   - Liberación completa de objetos COM (`$doc` y `$word`) y propagación estricta de `exit code != 0` ante cualquier fallo.

---

## 2. Evidencia de Validación (`2026-12-01`)

- **Herramientas verificadas en estación local:**
  - Node: `v22.13.0`
  - Pandoc: `3.10`
  - Word COM (Office C2R): `16.0.20625.20142`
  - Plantilla actual `OneITB23_Pandoc_Reference.docx` SHA-256: `64F9E6BCD5E1B9FBDA62FAA51809E1E597CA09D79D4D74560E5590852BDF9923` *(se reconstruirá con `-RebuildReference` en `MOD-06`)*.
- **Verificación AST PowerShell:** `PS_AST_OK` en `build-all.ps1`, `configure-reference.ps1`, `finalize-word-pdf.ps1`.
- **Prueba en seco (`build-all.ps1 -DryRun`):** `DRY_RUN_PASS` — **29/29 figuras** verificadas en disco, 0 bloques Mermaid remanentes (`remainingMermaid: 0`), exit code `0`.
- **Compilaciones reales en staging aislado (`scratch/preview_v3/`, sin tocar `docs/entrega_final/salida/`):**
  - Remediados defectos reales de Windows/Office detectados en Pass 1–2: extracción binaria `BaseStream.CopyTo` compatible con PowerShell 5.1, estilos independientes de idioma (`WdBuiltinStyle` `-1..-5`, `-20..-22`, `-32..-33`, `-67`), `--from=markdown-implicit_figures` (0 captions duplicados), portada en 1 hoja centrada sin `H1` en el TOC, tab stop derecho exacto `451,3 pt` en encabezados/pies, anchos de columna proporcionales normalizados a `451 pt`, `KeepWithNext` en `tblHeader`, salto de página limpio antes de `§8 Referencias` y preservación estricta de línea en blanco antes de cada `##`.
  - Reducción de la Memoria preview de **96 → ~74 páginas** eliminando páginas vacías/huérfanas y divisiones de figuras en 3 hojas.
  - Validados adicionalmente en staging `build-master-packet.mjs` (`16` páginas, QA visual 16/16 PASS) y `sync-defense-deck.ps1` (`14` láminas PowerPoint COM + PDF con SHA-256).

---

## 3. Continuidad para `MOD-05B` y `MOD-06`

- Una vez cerrados `MOD-00` (QA manual de roles restantes) y `MOD-04` (reemplazo de `mockup-01..10.png` a `2880×1800 px`), ejecutar:
  1. `MOD-05B`: sincronización textual de `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` con cifras del SHA limpio integrado y retiro seguro de `assets/infografia-oneitb-oficial.png` (que ya no figura en `scripts/docs-build/`).
  2. `MOD-06`: `scripts/docs-build/build-all.ps1 ... -RebuildReference` + auditoría visual exhaustiva de 4 pasadas sobre el **100% de las páginas del PDF**.
