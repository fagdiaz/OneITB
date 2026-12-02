# Dossier de Trabajo — `MOD-03`: Diagramas Mermaid Refinados y Compuerta `DF-04` (`.drawio` + 300 DPI)

**Fecha:** 2026-12-01 (revisión R2 post-`GOB-20261201-02`, remediando `G02-01`, `G02-02` y `G02-03`)
**Estado:** REMEDIACIÓN R2 COMPLETADA EN FASE PROVISIONAL — generador `DF-04` versionado en `scripts/docs-build/generate-df04-diagrams.mjs`, 39 entidades/atributos reconciliados 100 % contra `Entities/Models/*.cs` y `OneItbContextModelSnapshot.cs`, DER con conectores ortogonales Crow's Foot equivalentes a `.drawio` (`2720×3440 px`, ~446 DPI), UML `07d` reconciliado (`Subject.Id : int`) y `06` con rama `Magic Link` (`loginWithMagicLink(token)`) separada; listo para re-auditoría acotada `GOB-20261201-02-R2`
**Base relacional verificada:** [MOD-03_MATRIZ_39_ENTIDADES.md](./MOD-03_MATRIZ_39_ENTIDADES.md) (`39 DbSets` / `39 entidades ToTable` en `OneItbContext.cs` y snapshot EF Core 8.0.6).

---

## 1. Diagramas Mermaid Refinados y Re-exportados a Escala `3x` (≥300 DPI Efectivos)

| Figura APA 7 | Fuente `.mmd` | Render `.png` + `.svg` | Dimensiones (ratio) | Corrección aplicada |
|---|---|---|---|---|
| **Figuras 3–7** | `02a`..`02e-casos-uso-*.mmd` | `diagramas/02a`..`02e-*.{png,svg}` | `1764–2304 × 2358–3021` (`0.60–0.76`) | Padding superior (`padding: 18`) y re-export `3x` (≥300 DPI). |
| **Figuras 8–9** | `05`, `06-secuencia-*.mmd` | `diagramas/05`, `06-*.{png,svg}` | Escala `3x` (≥375 DPI efectivos) | Reemplazados banners recortados por `Note over U,DB` de ancho completo y rama `Magic Link` (`loginWithMagicLink(token)`) separada de `login` BCrypt y `microsoftLogin` PKCE (`G02-03`, QA visual PASS). |
| **Figura 13** | `07c-diagrama-clases-dominio.mmd` | `diagramas/07d-diagrama-clases-dominio.{png,svg}` | Escala `3x` (`direction TB`, `16px`) | Renombrado de salida (`07d`) y reconciliado 100 % con tipos C# reales (`Subject.Id: int`, `CourseSection.Term/Code/CreatedAtUtc`, `Inquiry.UserId/IsActive/IsHiddenByModerator`, `SocialAttachment.Size`, `AcademicResource.Version: int` — `G02-01`, QA visual PASS). |
| **Figura 24** | `08-arquitectura-componentes.mmd` | `diagramas/08-arquitectura-componentes.{png,svg}` | `2484 × 3988` (`0.62`) | Corregido `z-order` SVG (píldoras blancas opacas sobre todas las flechas); acento `Caché Normalizada`; versiones exactas (`Apollo 3.7`, `Vite 8`, `HotChocolate 14.2`, `EF Core 8.0.6`, `39 DbSets`) y `Microsoft Entra ID (PKCE)`. |
| **Figura 25** | `09-arquitectura-despliegue.mmd` | `diagramas/09-arquitectura-despliegue.{png,svg}` | `2352 × 810` (`2.90`) | Rediseño `flowchart LR` en 3 bloques limpios con `/graphql HTTP+WS`, `Microsoft Entra ID`, CI/CD y secretos claros; 0 colisiones de flechas sobre títulos. |
| **Figura 26** | `10-calendarizacion-gantt.mmd` | `diagramas/10-calendarizacion-gantt.{png,svg}` | `2352 × 1128` (`2.09`) | Corregida colisión con `leftPadding: 195`, `todayMarker off`, grillas suaves, alto contraste WCAG AA en barras `done`/`active` y distinción Plan Original (Abr–Jul) vs Extensión RC (Ago–Dic 2026) sin inventar fecha de defensa. |

---

## 2. Entregables `DF-04` Generados (Fuentes `.drawio` Editables + PNG ≥300 DPI)

| Figura APA 7 | Fuente editable `.drawio` | Render PNG ≥300 DPI | Dimensiones | Contenido y criterio de honestidad |
|---|---|---|---|---|
| **Figura 10** | `diagramas_fuente/drawio/07a-der-identidad-cv-empleabilidad.drawio` | `diagramas/07a-der-identidad-cv-empleabilidad.png` | `2720 × 3440` | 13 entidades exactas contra EF Core (`scripts/docs-build/generate-df04-diagrams.mjs`); conectores visuales ortogonales Crow's Foot equivalentes a `.drawio`, 446 DPI a 6,1 in (`G02-01`/`G02-02`). |
| **Figura 11** | `diagramas_fuente/drawio/07b-der-social-mensajeria-moderacion.drawio` | `diagramas/07b-der-social-mensajeria-moderacion.png` | `2720 × 3440` | 13 entidades + 2 stubs (`Users`, `Subjects`); atributos exactos (`StorageKey`, `ByteSize`, `Summary`, `ClientMessageId`), conectores Crow's Foot y cero recortes (`G02-01`/`G02-02`). |
| **Figura 12** | `diagramas_fuente/drawio/07c-der-academico-comisiones-auditoria.drawio` | `diagramas/07c-der-academico-comisiones-auditoria.png` | `2720 × 3440` | 13 entidades + 1 stub (`Users`); 6 entidades Spec 220 con propiedades exactas (`Term`, `Code`, `CreatedAtUtc`, `SubjectId: int`), conectores Crow's Foot y cero recortes (`G02-01`/`G02-02`). |
| **Figura 27** | `diagramas_fuente/drawio/11-cronograma-macro-2023-2026.drawio` | `diagramas/11-cronograma-macro-2023-2026.png` | `2400 × 1500` | Reconstrucción histórica respaldada 2023–2026 (mesa 07/08 documentada como no realizada). |
| **Figura 28** | `diagramas_fuente/drawio/12-calendario-scrum-dos-semanas.drawio` | `diagramas/12-calendario-scrum-dos-semanas.png` | `2400 × 1500` | Cadencia metodológica de referencia de 2 semanas (rotulada explícitamente como modelo de referencia). |
| **Figura 29** | `diagramas_fuente/drawio/13-red-pert-ruta-critica.drawio` | `diagramas/13-red-pert-ruta-critica.png` | `2400 × 1500` | Red PERT y ruta crítica de cierre técnico-documental (`MOD-00`..`MOD-08`, rotulada como planificación propuesta sin fecha de defensa). |

---

## 3. Estado de Cierre de `MOD-03`

1. `[x]` QA visual aislado en 4 pasadas (`MOD-02/03 Visual QA Inspector`, `Pass 2`, `Pass 3` y `Gantt Visual QA & Manifest Verifier`): **PASS** sobre el 100% de los 18 diagramas de `MOD-03` (12 Mermaid `3x` + 6 `.drawio` ≥300 DPI) y 0 rutas rotas frente a `scripts/docs-build/figures.manifest.json`.
2. `[x]` Sincronización del inventario de **39 entidades / 67 FKs** completada en `docs/project_docs/architecture-and-design.md`, `docs/academic/04-design-diagrams.md` y `docs/audit/DOCUMENTATION_STATUS.md`.
3. `[ ]` **Pendiente externo:** Ratificar `MOD-01`, `MOD-02`, `MOD-03`, `MOD-05A` y `GOB-20261201-01-R3` con **Canal 1 (`6.2 Astra` · Alto)** mediante Handoff `GOB-20261201-02` una vez renovada la cuota de Codex (19:04).
