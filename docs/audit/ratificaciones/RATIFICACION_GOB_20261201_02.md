# Dictamen de Auditoría y Ratificación — `GOB-20261201-02`

**Fecha:** 2026-12-01
**Auditor:** Canal 1 · `[OneITB] Auditoría & Arquitectura` (`6.2 Astra` · Razonamiento `Alto`, entorno `read-only`, Codex CLI sesión `01a233b0-e223-78f3-bced-481dc106dcd8`)
**Rama / Base auditada:** `release/2026-11-19-etapa-final-code-freeze` · HEAD `a80581ccc4e9ebcc3e76edec6ad11a522a3681d3` (worktree modificado)
**Integrador que persiste el acta:** `Local AGY (Gemini 4 Neon High · Alto)`

---

## 1. Veredicto Global

- **Plan Modular R3 (`docs/entrega_final/PLAN_MODULAR_DOCUMENTACION_FINAL.md`):** **RATIFICADO** (los 4 ajustes R2/R3 están presentes y respaldados: separación de cortes históricos, preflight parametrizado, SQL obligatorio sobre el mismo candidato en `MOD-08` y regeneración obligatoria de `core-web/`).
- **`MOD-01` y `MOD-02`:** **ACEPTADOS** como preparación provisional.
- **`MOD-03` (`DF-04`), `MOD-04` (guion), `MOD-05A`, `MOD-05B` (provisional) y `MOD-07` (toolchains):** **OBSERVADOS** — requieren resolver los 9 hallazgos quirúrgicos `G02-01` a `G02-09` + 1 corrección bibliográfica (*Seth, G., 2023*) antes de declarar PASS global del bloque provisional.

---

## 2. Comprobaciones Reproducidas en Verde por Canal 1

- **39 `DbSet`s / 39 tablas / 67 FKs / 38 migraciones** y partición DER 13/13/13 (única FK `Cascade` documentada).
- **29 `FIGURE_SLOT`, 11 tablas APA 7, 40 entradas bibliográficas y 6 códigos `GAP-*`**; cero bloques Mermaid incrustados.
- **19 imágenes nuevas** con ≥300 DPI efectivos al ancho configurado.
- Sintaxis limpia de ambos scripts Node y AST de los 4 scripts PowerShell; dry-runs JS en verde (`29` figuras; `14` láminas / `23` bloques / `20` Q&A).
- PDFs staging reproducidos (`72` págs. memoria, `16` págs. paquete maestro, `14` diapositivas) con hashes coincidentes contra el receipt; DOCX con `11` tablas `tblHeader`, márgenes `1440 twips` y `0` slots residuales.
- `git diff --check` limpio; 18 enlaces locales comprobados sin destinos faltantes.

---

## 3. Backlog Quirúrgico de Remediación (`G02-01` a `G02-09` + APA)

| ID | Severidad | Hallazgo | Acción requerida en siguiente turno |
|---|---|---|---|
| **G02-01** | **Alta** | UML (`07c-*.mmd`) y DER (`07a`–`07c`) contienen atributos/tipos inexistentes o imprecisos (`Subject.Id`/`SubjectId` son `int`, no `Guid`; `TermCode`/`SectionName`; `MagicLink.UsedAt`; `Outbox.LeaseOwner`; `CourseSection.IsActive`; `StoragePath`/`SizeBytes`). | Reconciliar 100 % de atributos y tipos contra `Entities/` y `OneItbContextModelSnapshot.cs`; regenerar fuentes y renders. |
| **G02-02** | **Alta** | DER a `6.1 in` rinde ~`4,18 pt` frente al objetivo de `9–10 pt`, `07b` presenta recortes laterales y los PNGs proceden de tarjetas/tablas HTML en `scratch/` sin conectores visuales Crow's Foot equivalentes a `.drawio`. | Redistribuir vistas/espacio para legibilidad física A4 real y alinear exportación reproducible con conectores Crow's Foot (o formalizar alternativa). |
| **G02-03** | Media | `06-secuencia-inicio-sesion.mmd` agrupa Magic Link bajo `login(email, password)` y BCrypt en vez de `loginWithMagicLink(token)`. | Separar la rama `Magic Link` (`loginWithMagicLink(token)`) o acotar la figura a contraseña local + Entra ID. |
| **G02-04** | Media | `sync-defense-deck.ps1` solo actualiza notas del orador (las 14 láminas visibles permanecen sin cambios). | Implementar actualización de textos/formas/imágenes o documentar explícitamente la edición visual separada y retirar *"toolchain completa"*. |
| **G02-05** | Media | `build-all.ps1 -DryRun -RebuildReference` reconstruye plantilla y crea directorio antes de evaluar `-DryRun`. | Evaluar `-DryRun` antes de cualquier escritura en disco o rechazar explícitamente la combinación. |
| **G02-06** | Media | `GUIA_MAQUETACION_FINAL.md` v4.0 conserva secciones interiores con 13 figuras / 10 Mermaid / `v2.1`; `DOCUMENTATION_STATUS.md:97` conserva `v2.0/803`. | Sincronizar cuerpo y checklists de la guía con las 29 figuras y actualizar `DOCUMENTATION_STATUS.md` separando binarios históricos de fuente v3 provisional. |
| **G02-07** | Media | Deriva funcional/histórica en `DOCUMENTO_BASE`: flujo laboral debe describir vista previa/confirmación y captura inmutable `JobApplicationCv` (y candidaturas antiguas sin CV); las últimas 4 migraciones (35–38) corresponden a CV, adjuntos privados, reportes de comentarios y comisiones/regularidad (no Entra/B2B); `dotnet test` debe separar explícitamente categoría opt-in `GOB12SqlConcurrency`. | Corregir esos tres tramos en `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`. |
| **G02-08** | Media | `MOD-04_GUION_CAPTURAS_HD.md` espera `"Bolsa de Empleo"` cuando la UI renderiza `"Empleos y oportunidades"`, y no define preflight de datos para conversación con adjunto ni candidatura con CV congelado. | Corregir selector DOM y agregar preflight/preparación mediante flujos reales sin resetear la base. |
| **G02-09** | Media | `.provenance.json` omite `WorkingTreeClean`, hashes de entradas, versión Office y comando; faltan actas locales por rangos vinculadas al SHA-256 del PDF para certificar 4 pasadas 72/72. | Ampliar receipt en `build-all.ps1` y mantener etiqueta *"exportación staging comprobada"* hasta emitir actas por rango en `MOD-06`. |
| **APA-01** | Media | *Announcing .NET 8* (2023) tiene por autor a **Gaurav Seth** (`Seth, G., 2023`), no a Microsoft. | Corregir autor, citas en texto (L15 / §4.1), orden alfabético en §8 y sufijos de `Microsoft (2023)` (sin `a`/`b`). |

---

## 4. Orden de Continuidad Recomendado

1. Ejecutar `/compact` y esperar renovación de cuota AGY.
2. Remediación quirúrgica `G02-01` a `G02-09` + `APA-01` y re-auditoría breve de Canal 1 (`GOB-20261201-02-R2`).
3. Completar `MOD-00` (5 roles restantes + commit limpio con `WorkingTreeClean: true`), luego `MOD-04` → `MOD-06` → `MOD-07` → `MOD-08` (verificando expresamente `WorkingTreeClean: true` además de `Certified: true`).
