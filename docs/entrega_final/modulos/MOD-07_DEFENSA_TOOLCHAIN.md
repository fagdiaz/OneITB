# Dossier de Trabajo — `MOD-07`: Toolchain Reproducible de Defensa y Paquete Maestro

**Fecha:** 2026-12-01
**Estado:** HERRAMIENTA REPRODUCIBLE LISTA EN `--dry-run` (actualización definitiva de `defense-content.json`, `OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf` y `OneITB23-Paquete-maestro.pdf` condicionada al cierre de `MOD-00` y `MOD-04`)
**Agentes ejecutores:** Subagente `research` (`MOD-05B & MOD-07 Editorial Auditor`) + `Local AGY (Gemini 4 Neon High · Alto)`

---

## 1. Brecha Forense Detectada y Resuelta

La auditoría forense sobre `docs/academic/defense/` detectó que:
1. No existía ningún script generador versionado en el repositorio para `OneITB23-Paquete-maestro.pdf` ni para sincronizar `OneITB23-Defensa.pptx`.
2. El archivo actual `OneITB23-Paquete-maestro.pdf` (27 págs., 2026-11-09, generado externamente con ReportLab) está severamente desactualizado: cita el commit `62338cb`, `281/281 Vitest`, `264/264 xUnit` y solo **14 preguntas** en lugar de las **20 Q&A** presentes en `defense-content.json`.
3. `defense-content.json` aún cita `Constitution v1.8.0` (desfasada frente a `v2.0.0`), omite las `39 entidades / 67 FKs`, no referencia ninguna captura HD de `MOD-04` y deberá reconciliarse con el SHA limpio final de `MOD-00`.

---

## 2. Artefactos Creados y Validados en Fase Provisional

- **[scripts/docs-build/build-master-packet.mjs](../../../scripts/docs-build/build-master-packet.mjs):**
  - Lee directamente `docs/academic/defense/defense-content.json` validando en modo *fail-fast* la presencia de `14` láminas, guion completo y `≥20` Q&A.
  - Parametriza `--version`, `--cutoff-date` y `--sha`, incrusta los logos institucionales oficiales (`logo-beltran-oficial.jpg` y `logo-ba-educacion.jpg`) y compila vía HTML A4 imprimible + Chrome Headless (`--print-to-pdf --no-pdf-header-footer`) calculando su hash SHA-256 final.
  - Validado tanto en `--dry-run` como en compilación real staging (`scratch/preview_v3/OneITB23-Paquete-maestro-PREVIEW.pdf`).
- **[scripts/docs-build/sync-defense-deck.ps1](../../../scripts/docs-build/sync-defense-deck.ps1):**
  - Automatiza vía PowerPoint COM la sincronización de las 14 notas del orador y las formas de métricas KPI visibles en S11/S14 desde `defense-content.json` hacia `OneITB23-Defensa.pptx`, junto con la exportación determinista de `OneITB23-Diapositivas.pdf` (reportando `OfficeVersion`, `ComCleanupStatus`, `VisibleShapesUpdated` y hashes SHA-256).
  - **Alcance explícito (`G02-04`):** no pretende ser una automatización de maquetación visual completa; el diseño visual de láminas y la inserción o reemplazo de capturas HD de `MOD-04` en el deck constituyen un paso explícito de edición visual en PowerPoint seguido de verificación 14/14 del PDF exportado.
  - Admite `-DryRun` y salidas staging (`-OutPptxPath`, `-OutPdfPath`) sin alterar binarios oficiales.

---

## 3. Pasos Restantes al Ingresar en `MOD-07` Definitivo (Post-`MOD-04` y `MOD-06`)

1. Actualizar `docs/academic/defense/defense-content.json` con el SHA limpio final, cifras definitivas de `MOD-00`/`MOD-08`, `Constitución v2.0.0` y `39 entidades / 67 FKs`.
2. Sincronizar `OneITB23-Defensa.pptx` (incorporando capturas HD clave de `MOD-04`) y exportar `OneITB23-Diapositivas.pdf`, inspeccionando **14/14 diapositivas** en subagente `research` aislado.
3. Ejecutar `build-master-packet.mjs` sin `--dry-run` para regenerar `OneITB23-Paquete-maestro.pdf`, registrar todos los SHA-256 en `EXPORT_CHECKLIST.md` y mantener `DF-08` `[ ] [P]` hasta que el alumno registre sus 2 ensayos cronometrados (22–25 min).
