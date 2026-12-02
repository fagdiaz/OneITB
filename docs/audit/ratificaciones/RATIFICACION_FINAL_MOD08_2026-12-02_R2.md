# Dictamen de Ratificación Cross-Family R2 (`Pool A · 6.2 Astra`) — Cierre `GOB-20261201-02-R2` + `v2.1.0` + `MOD-08`

- **Fecha:** 2026-12-02
- **Registro:** `Pool A · Canal 1 · 6.2 Astra · Alto` vía `codex exec -s read-only --ephemeral -c 'model_reasoning_effort="high"'` (`session id: 01a236b4-f3e9-7540-999a-26858fb74a8f`)
- **Rango auditado:** `6037b80..994ebf8` (`release/2026-11-19-etapa-final-code-freeze`)
- **Antecedente R1:** `docs/audit/ratificaciones/RATIFICACION_FINAL_MOD08_2026-12-02_R1.md`
- **Veredicto Oficial R2:** **`APROBADO CON OBSERVACIONES`** *(6/6 hallazgos R1 cerrados; 4/4 huellas publicadas coincidentes; 0 cambios en `API Graphql/`; `git diff --check` PASS; árbol limpio)*

---

## 1. Matriz de Cierre de Hallazgos R1 (`6 / 6 CERRADO`)

| Hallazgo | Estado | Evidencia verificada por `6.2 Astra` |
|---|---|---|
| `R1-01` | **CERRADO** | `docs/entrega_final/modulos/MOD-04_GUION_CAPTURAS_HD.md:53-54`: §2.2 verificado; §2.1 explícitamente parcial en línea 54. |
| `R1-02` | **CERRADO** | `docs/academic/defense/defense-content.json:239,368`: contingencias previstas y pendientes (`DF-08`/`LG-01..03`); `Constitución v2.1.0` correcta en línea 239; `OneITB23-Paquete-maestro.pdf` regenerado concordante. |
| `R1-03` | **CERRADO** | `docs/entrega_final/diagramas_fuente/memoria/07c-diagrama-clases-dominio.mmd:118` y `06-secuencia-inicio-sesion.mmd:22`: cardinalidades `0..1`/XOR y tres destinos exactos (`/feed`, `/empleos/mis-ofertas`, `/feed o /onboarding/academic`); SVG/PNG actualizados e incorporados al DOCX/PDF. |
| `R1-04` | **CERRADO** | `docs/entrega_final/modulos/MOD-03_MATRIZ_39_ENTIDADES.md:17`: compromiso físico `8,14/6,85 pt` a ~`446 DPI` explicitado; muestra física `LG-01` pendiente. |
| `R1-05` | **CERRADO** | `.agents/skills/agent-hardening-tester/SKILL.md:12`: fallback y esfuerzos delimitados conforme a Constitución `v2.1.0` §X. |
| `R1-06` | **CERRADO** | `docs/entrega_final/EXPORT_CHECKLIST.md:70` y `docs/audit/CANDIDATE_MANIFEST_RC.md:84`: pendientes `PR-*` incorporados con `PR-05` preservado como verificado y Gate 6 actualizado a `420/420` Vitest en `72` suites. |

---

## 2. Integridad de Huellas, Código y Alcance de Observaciones

- **Huellas R2 verificadas (`4/4`):** `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` (`0218E6E7...C507BB4BC`), `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` (`72` páginas, `7E894802...35CFB9B8`), `OneITB23-Paquete-maestro.pdf` (`6C22B1EA...475D1975`) y `defense-content.json` (`592797C6...3379F3BC`). El `.provenance.json` concuerda con los binarios y con `53f2dda` limpio (`SHA-256` en disco `854EBE17967D5406B34D80D7E8FC81585C040E337D7294380DB7709EF3BC7790`).
- **Inmutabilidad y Git:** `0` cambios en `API Graphql/` respecto de `37ed360`; `git diff --check` **PASS**; árbol de trabajo limpio (`WorkingTreeClean: true`).
- **Observaciones preservadas (no bloqueantes para cierre documental):** captura opcional del adjunto privado en `/chat` (§2.1), ensayos cronometrados presenciales (`DF-08`), muestra impresa y logística física (`LG-01`–`LG-05`), y aceptación externa en infraestructura de producción (`PR-01`–`PR-04`, `PR-06`, `PR-07`).
