# Dossier de Trabajo — `MOD-02`: Infografías Institucionales (300 DPI) y Figura 2 (6 Roles)

**Fecha:** 2026-12-01
**Estado:** COMPLETADO EN FASE PROVISIONAL — QA VISUAL AISLADO **PASS** (2/2 figuras verificadas sin defectos; retiro de `infografia-oneitb-oficial.png` diferido a `MOD-05A` según dictamen `MOD-05`)
**Agentes ejecutores:** `Local AGY (Gemini 4 Neon High · Alto)` + Chrome headless (`--force-device-scale-factor=2`) + `mermaid-cli` (`-s 3`) + Subagente `research` (QA visual)

---

## 1. Artefactos Generados

| Figura APA 7 | Fuente editable | Render final | Dimensiones / Ratio | DPI efectivo en A4 (159,2 mm) | Mejoras verificadas |
|---|---|---|---|---|---|
| **Figura 1** | `docs/entrega_final/assets/fuentes/oneitb-infografia-v3.html` | `docs/entrega_final/assets/oneitb-infografia-v3.png` | `2480 × 3508 px` (`0.71` A4 exacto) | **300 DPI** (hoja completa) / **395 DPI** (caja útil) | 0 erratas (corregidas las 6 de IA), logos auténticos (`logo-beltran-oficial.jpg`, `logo-ba-educacion.jpg`, `logo-oneitb.png`), 6 pilares funcionales y **6 roles en español** explícitos. |
| **Figura 2** | `docs/entrega_final/diagramas_fuente/memoria/01-infografia-interaccion-alumno.mmd` | `docs/entrega_final/diagramas/01-infografia-interaccion-alumno.{png,svg}` | `2516 × 1832 px` (`1.37`) | **401 DPI** | Corrige relación rota previa (`6.59:1` → `1.37:1`), incorpora explícitamente `Egresado`, separa `Moderador` de `Administrador` y corrige `z-order` SVG (0 flechas sobre títulos). |

---

## 2. Política de Convivencia Segura Hasta `MOD-05A`

- Los archivos heredados `assets/infografia-oneitb-oficial.png` y `assets/oneitb-infografia.png` permanecen intactos hasta que `MOD-05A` actualice el compilador de DOCX (`compile_v2_docx.js` → toolchain versionada), evitando referencias rotas durante la fase provisional.

---

## 3. Continuidad para Siguiente Agente

- Al aprobar el QA visual aislado, `MOD-02` queda listo para consumo directo en `MOD-05A`/`MOD-05B` y revisión final de Canal 1 (`6.2 Astra`).
