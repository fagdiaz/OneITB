# Dossier de Trabajo — `MOD-01`: Manifiesto de Figuras, Versionado Único y Matriz de Cifras

**Fecha:** 2026-12-02
**Estado:** **RECONCILIADO Y CONGELADO** post-`MOD-00`, `MOD-04`, Hardening GraphQL y Auditoría Modular `A1–A3` (6/6 roles verificados, 837/837 core = 417 xUnit + 420 Vitest + 11/11 SQL + smoke HTTP 6/6, 39 entidades / 67 FKs / 38 migraciones sin drift)
**Agentes ejecutores:** Subagente `research` (`MOD-01 Figures & Versions Researcher`) + `Local AGY (Gemini 4 Neon High · Alto)`

---

## 1. Decisiones y Artefactos Consolidados en `MOD-01`

1. **Manifiesto de Figuras Normalizado:** [FIGURE_MANIFEST.md](../diagramas_fuente/FIGURE_MANIFEST.md) actualizado a `v2.0` con numeración APA 7 arábiga correlativa **`Figura 1` a `Figura 29`**, eliminando identificadores no conformes (`1b`, `M1`–`M10`), estableciendo colocación física A4 (`159,2 × 246,2 mm`) y pisos reales de píxeles ≥300 DPI.
2. **Corrección de DPI en Logo de Portada:** Detectado que `logo-beltran-oficial.jpg` (`772×331 px`) estaba colocado a `4.5 in` (`172 DPI`). Se fija un ancho máximo de **`2.55 in` (`64.8 mm`)** en `MOD-05A` para alcanzar `≥302 DPI` efectivos.
3. **Unificación de Etiqueta Editorial Propuesta:** Consolidar los documentos activos (antes mezclados entre `v2.0`, `v2.1` y `v2.3`) a **`v3.0`** al momento de compilar la entrega final en `MOD-05`/`MOD-06` *(confirmable por el usuario; los antecedentes históricos de Clase 2 conservan sus etiquetas originales)*.

---

## 2. Matriz de Cifras con Procedencia Exacta (Estado Provisional)

> **Regla de congelación (`MOD-01`):** Ninguna cifra de un worktree modificado (`WorkingTreeClean: false`) se propaga como línea base definitiva a la memoria o diapositivas finales. Los valores definitivos se congelan únicamente tras `MOD-00` sobre SHA limpio + corrida separada de SQL concurrente.

| Corte | SHA / Estado del árbol | Backend xUnit | Frontend Vitest | SQL Opt-in (`GOB12`) | Migraciones EF | DbSets / Tablas |
|---|---|---:|---:|---:|---:|---:|
| Histórico `v1.0.0-rc` | Código `37ed360`; tag `d806822`; preflight `91d57f9` (`WorkingTreeClean: false`, 2 unstaged) | `396/396` | `389/389` (`70` suites) | `11/11` (sobre `a62c4e3`) | `38` | `39` |
| Consolidación `6cd5295` | HEAD `6cd5295` (`WorkingTreeClean: false`, 17 mod.; `RATIFICACION_PREFLIGHT_803_2026-11-18.md`) | `396/396` | `407/407` (`71` suites) | Antecedente `a62c4e3` | `38` | `39` |
| Worktree 2026-11-19 | HEAD `a80581c` + 8 unstaged (`WorkingTreeClean: false`, `PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`) | `396/396` | `420/420` (`72` suites) | No ejecutada en este árbol | `38` | `39` |
| Corte `MOD-08` previo (2026-12-02) | HEAD `5b09284` (`WorkingTreeClean: true`, `API Graphql/` idéntico a `37ed360`) | `396/396` | `420/420` (`72` suites) | `11/11` PASS (`oneitb23-sql`) | `38` (0 drift) | `39` |
| **Corte Final Integrado (`MOD-00` → `MOD-08` + Hardening GraphQL y `A1–A3`)** | **Rama `release/2026-11-19-etapa-final-code-freeze` (árbol limpio `WorkingTreeClean: true`, cierre `OBS-02` + `A1-03/04`, `A2-04`, `A3-01/02/04/05`)** | **`417/417`** | **`420/420` (`72` suites)** | **`11/11` PASS (`oneitb23-sql`)** | **`38` (0 drift)** | **`39`** |

---

## 3. Lista de Archivos con Deriva de Versión/Fecha a Sincronizar en `MOD-05B`

- `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`: L10 (`2.3 - borrador`), L11 (`8 de agosto de 2026`), L26 y L1073–1088 (`803` / `407`), inventario `30` -> `39` entidades, agregar §3.4 Clases, §3.5 Interfaces y Anexo §7.10.
- `docs/entrega_final/GUIA_MAQUETACION_FINAL.md`: referencias heredadas a `v2.1` (L335, L565, L623) y `v2.3` (L666).
- `docs/entrega_final/EXPORT_CHECKLIST.md`: actualizar tras compilación final `MOD-06` con los nuevos hashes SHA-256 y marcar §4 tras auditoría 100% de páginas.
- `docs/academic/defense/defense-content.json`: reconciliar en `MOD-07` sobre el SHA final integrado.

---

## 4. Continuidad para Siguiente Agente

- Este módulo queda **listo en fase provisional**.
- El siguiente agente puede avanzar directamente con `MOD-02` y `MOD-03`, y volver a este dossier únicamente en la **Compuerta de Reconciliación post-`MOD-00`** para rellenar la última fila de la tabla con el SHA limpio final.
