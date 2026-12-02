# Dossier de Trabajo — `MOD-05B`: Refinamiento Editorial de `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` y Cumplimiento APA 7

**Fecha:** 2026-12-01 (revisión R2 post-`GOB-20261201-02`, remediando `G02-07` y `APA-01`)
**Estado:** REMEDIACIÓN R2 COMPLETADA EN FASE PROVISIONAL — corregidos autor de *Announcing .NET 8* (`Seth, G., 2023`, sin sufijos `a`/`b` en `Microsoft, 2023`), migraciones 35–38 (`JobApplicationCvs`, `PrivateUploads`/`MessageAttachments`, reportes de comentarios, comisiones/regularidad), flujo laboral con vista previa/confirmación de CV congelado `JobApplicationCv` y filtro explícito `--filter "Category!=GOB12SqlConcurrency..."` en `dotnet test`; sujeto a congelación de cifras sobre SHA limpio post-`MOD-00` y re-auditoría `GOB-20261201-02-R2`
**Agentes ejecutores:** Subagente `research` (`MOD-05B & MOD-07 Editorial Auditor`, `MOD-05B APA 7 & Integrity Verifier`) + `Local AGY (Gemini 4 Neon High · Alto)`

---

## 1. Cambios Estructurales y Normativos Aplicados en Fase Provisional

1. **Migración a `<!-- FIGURE_SLOT:... -->` (29/29) y eliminación de fugas meta-editoriales:**
   - Se actualizó [scripts/docs-build/build-docx.mjs](../../../scripts/docs-build/build-docx.mjs) para operar nativamente con marcadores explícitos `<!-- FIGURE_SLOT:<slot> -->`, exigiendo correspondencia 1:1 (cero duplicados, cero faltantes, cero bloques Mermaid y bloqueo explícito si persisten notas meta-editoriales como `A) Código Mermaid`, `B) Descripción descriptiva exhaustiva` o `> Criterio de maquetación`).
   - Se removieron los 10 bloques Mermaid incrustados y toda prosa meta-editorial que antes se filtraba al DOCX/PDF.
2. **Alineación técnica con código fuente y Constitución v2.0.0:**
   - Cabecera unificada a **`v3.0`** y corte editorial provisional `1 de diciembre de 2026`, conservando el 7 de agosto de 2026 como defensa no realizada sin inventar nueva fecha.
   - §3.3 actualizado al inventario verificado de **39 entidades (`DbSet`) / 39 tablas / 67 FKs / 38 migraciones** (recuperando las 9 entidades omitidas: `JobApplicationCvs`, `PrivateUploads`, `MessageAttachments`, `CourseSections`, `SectionInstructors`, `SectionEnrollments`, `SectionGrades`, `EnrollmentStandings`, `RegularStudentCertificates`).
   - Agregadas las subsecciones formales **`§3.4 Diagrama de Clases del Dominio`** (`Figura 13`), **`§3.5 Interfaces de Usuario`** (con `Figura 14`–`Figura 23` intercaladas junto a cada módulo en lugar de apiladas en bloque) y **`§7.10 Anexo de Gestión del Proyecto, Gobernanza y Estabilización`** (`Figura 27`–`Figura 29` + Constitución v2.0.0).
   - Incorporados explícitamente los 6 códigos canónicos de brechas (`GAP-AUTH-01`, `GAP-AUTH-02`, `GAP-PRIV-01`, `GAP-FILE-01`, `GAP-INFRA-01`, `GAP-OPS-01`) y la **Tabla 7** de trazabilidad separada por SHA y estado del árbol (`WorkingTreeClean: false` vs. fila pendiente para SHA limpio post-`MOD-00` + `GOB12SqlConcurrency` por separado).
   - Eliminadas las contradicciones pre-RC (§7.5 `34` vs `38` migraciones aclarado, checklist reconciliado con `CF-01`..`CF-06`, códigos crudos `T022`/`T023` removidos).
3. **Cumplimiento APA 7 estricto:**
   - Numeradas las **11 tablas** (`Tabla 1` a `Tabla 11`) con título en *cursiva* y *Nota.* al pie.
   - Cerradas las 4 referencias huérfanas de `§8` (`GitHub (s. f.-b)`, `Hardt (2012)`, `OWASP Foundation (s. f.)`, `React Team (s. f.)`).
   - Reordenada `Microsoft. (s. f.)` antes de `Microsoft. (2023a, 2023b, 2025)` conforme a APA 7 §9.46 y unificada la conjunción `y` en español en citas y referencias.

---

## 2. Validación Automatizada Ejecutada

- `scripts/docs-build/build-all.ps1 -Version "3.0" -CutoffDate "1 de diciembre de 2026" -OutName "OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL" -DryRun` → **`DRY_RUN_PASS`** (`manifestFigures: 29`, `remainingMermaid: 0`, `maquetacionLines: 1091`, exit `0`).
- Subagente `research` aislado (`MOD-05B APA 7 & Integrity Verifier`): **`PASS`** (`0` bloqueantes; 29/29 slots y prosa 1:1, 11/11 tablas APA 7, 40/40 referencias APA 7 1:1 con `s. f.` primero y 0 `&`, 0 fugas meta-editoriales, 6/6 códigos `GAP-*`, trazabilidad limpia de cortes).
- `git diff --check` → **`EXIT:0`**.

---

## 3. Pendiente para Cierre Definitivo de `MOD-05B` (Post-`MOD-00` y Post-`MOD-04`)

1. Reemplazar la fila provisional de `Tabla 7` y la nota de cabecera con el **SHA limpio final** (`WorkingTreeClean: true`), los conteos definitivos de pruebas y la evidencia separada de `GOB12SqlConcurrency`.
2. Reemplazar los 10 mockups legacy en `MOD-04` (`2880×1800 px`) y retirar de forma segura los 9 PNGs legacy huérfanos listados en el cruce de inventario (`02/03/04/07`, `07a/07b/07c` viejos, `infografia-oneitb-oficial.png`, `oneitb-infografia.png`) una vez confirmado cero referencias en el repositorio.
3. Ejecutar la compilación real DOCX + PDF (`MOD-06`) y auditar el 100 % de las páginas en 4 pasadas.
