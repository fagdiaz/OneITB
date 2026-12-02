# Estado Vivo de Sesión Modular y Protocolo Anti-Pérdida de Contexto — OneITB23

**Última actualización:** 2026-12-01 23:36 (ART)
**Rama activa:** `release/2026-11-19-etapa-final-code-freeze` (HEAD `a80581c`)
**Marco operativo:** Constitución `v2.1.0` (Enmienda Minor 3-Pools `GOB-20261201-03` sobre base `v2.0.0` ratificada en `GOB-20261201-01-R2`) · **Plan Modular R3 RATIFICADO** (`RATIFICACION_GOB_20261201_02.md`)

---

## 1. Protocolo Operativo de Sesiones Largas sin Pérdida de Contexto

Para sostener iteraciones extensas multiagente sin saturar ni degradar la ventana de contexto del Orquestador (`Local AGY · Gemini 4 Neon High`):

1. **Verdad persistida en disco, nunca solo en memoria de chat:** Cada módulo registra sus artefactos, comandos verificados, defectos remediados y pendientes en `docs/entrega_final/modulos/MOD-*.md`, y este archivo (`ESTADO_SESION_MODULAR.md`) actúa como índice maestro de estado en una sola lectura.
2. **Aislamiento estricto por subagentes (`research`, `browser`, `image-generator`):** Inspecciones de archivos extensos (>300 líneas), auditorías de PDFs página por página, revisión visual de PNGs y recorridos de navegador se delegan siempre a subagentes aislados que devuelven dictámenes concisos en texto (<40–60 líneas). El Integrador nunca carga binarios ni logs crudos en el hilo principal.
3. **Ejecución por lotes no bloqueados y pre-auditoría en staging (`scratch/preview_v3/`):** El Orquestador encadena continuamente los módulos y compilaciones de prueba que no violan el Code Freeze ni sobrescriben entregables definitivos, deteniéndose únicamente ante compuertas estrictas (autorización Git, cuota externa o QA manual del titular) o antes de presión real de contexto (recomendando `/compact` o relevo vía `prompt.txt`).
4. **Separación de lotes en worktree:** Se preservan separados (sin commits automáticos) el *Lote Auditoría Estudiante (2026-11-19)*, el *Lote Gobernanza v2.0.0 & Plan (`GOB-20261201-01`)* y el *Lote Documentación Final Provisional (`MOD-01..07`)*.

---

## 2. Tablero de Módulos (`MOD-00` a `MOD-08`)

| Módulo | Fase actual | Evidencia / Dossier en disco | Próxima compuerta |
|---|---|---|---|
| **MOD-00** | **QA 6/6 ROLES PASS EN VIVO** (`0` errores consola/GraphQL; `816/816` core + `11/11` `GOB12SqlConcurrency` + `oxlint 0/0` + EF `0` drift) | `PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`, [MOD-00_CHECKLIST_QA_5_ROLES.md](./MOD-00_CHECKLIST_QA_5_ROLES.md) | Autorización explícita del titular para commits limpios por lote (`WorkingTreeClean: true`) |
| **MOD-01** | **Aceptado provisional (`GOB-20261201-02`)** | [MOD-01_ESTADO_Y_CIFRAS.md](./MOD-01_ESTADO_Y_CIFRAS.md), [FIGURE_MANIFEST.md](../diagramas_fuente/FIGURE_MANIFEST.md) | Reconciliación SHA limpio post-commit |
| **MOD-02** | **Aceptado provisional (`GOB-20261201-02`, QA visual PASS)** | [MOD-02_INFOGRAFIAS.md](./MOD-02_INFOGRAFIAS.md), `oneitb-infografia-v3.png`, `01-*.png` | Listo para `MOD-06` |
| **MOD-03** | **Remediado R2 (`G02-01`/`G02-02`/`G02-03` cerrados, QA visual 5/5 PASS)** | [MOD-03_DIAGRAMAS_Y_DF04.md](./MOD-03_DIAGRAMAS_Y_DF04.md), `scripts/docs-build/generate-df04-diagrams.mjs`, `07a`–`07c` (`2720×3440` Crow's Foot), `07d`, `06` | Re-verificación acotada `GOB-20261201-02-R2` |
| **MOD-04** | **10/10 CAPTURAS REALES REEMPLAZADAS EN VIVO (`Clean Tech Light`, QA visual 10/10)** | [MOD-04_GUION_CAPTURAS_HD.md](./MOD-04_GUION_CAPTURAS_HD.md), `assets/mockups/mockup-01..10.png` (`1024×640` / `958×800` tope `webview_browser`) | Decisión titular: conservar capturas reales o recaptura local Chrome a `2880×1800` para >300 DPI imprenta |
| **MOD-05A** | **Exportación staging comprobada + Hardening R2 (`G02-05`/`G02-06`/`G02-09`)** | [MOD-05A_TOOLCHAIN_REPRODUCIBLE.md](./MOD-05A_TOOLCHAIN_REPRODUCIBLE.md), `scripts/docs-build/`, [GUIA_MAQUETACION_FINAL.md](../GUIA_MAQUETACION_FINAL.md) v4.0 (29 figs.) | Re-verificación acotada `GOB-20261201-02-R2` |
| **MOD-05B** | **Remediado R2 (`G02-07` + `APA-01` cerrados, `DRY_RUN_PASS`)** | [MOD-05B_MEMORIA_APA7.md](./MOD-05B_MEMORIA_APA7.md), `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` (`Seth, G., 2023`, mig. 35–38, `JobApplicationCv`, filtro `GOB12`) | Congelar cifras sobre SHA limpio (`WorkingTreeClean: true`) + retirar 9 PNGs legacy |
| **MOD-06** | **Exportación staging R3 con las 10 capturas reales integradas** (`OneITB23_Memoria_Tecnica_PP3_2026_v3_PREVIEW_R3.pdf`, `.provenance.json` completo) | `scratch/preview_v3/` (ignorado en Git; actas formales por rango pendientes de compilación oficial) | Compilación definitiva `v3_OFICIAL` + auditoría 100 % páginas con actas SHA-256 sobre SHA limpio |
| **MOD-07** | **Scripts de defensa R2 validados en staging (`G02-04` cerrado)** | [MOD-07_DEFENSA_TOOLCHAIN.md](./MOD-07_DEFENSA_TOOLCHAIN.md), `sync-defense-deck.ps1` (notas 14/14 + KPIs S11/S14 visibles verificados; layout visual manual documentado), `build-master-packet.mjs` | Sync final de `defense-content.json`, PPTX, PDF y Paquete Maestro post-`MOD-04` |
| **MOD-08** | Pendiente de cierre final | Separado en Técnico / Editorial / Logístico (`LG-01..05`, `DF-08`) | Preflight clean SHA (`WorkingTreeClean: true`) + SQL `GOB12` + `core-web/` + Astra final |

---

## 3. Remediación Completa de `GOB-20261201-02` (`G02-01`–`G02-09` + `APA-01`)

Todos los hallazgos del dictamen [RATIFICACION_GOB_20261201_02.md](../../audit/ratificaciones/RATIFICACION_GOB_20261201_02.md) fueron remediados y verificados localmente en Antigravity (`2026-12-01 20:46`):

- **`G02-01` (Alta):** 39 entidades y todos sus atributos/tipos reconciliados 100 % contra `API Graphql/Entities/Models/*.cs` y `OneItbContextModelSnapshot.cs` en `07c-diagrama-clases-dominio.mmd` (`07d`) y en `scripts/docs-build/generate-df04-diagrams.mjs` (`07a`–`07c`).
- **`G02-02` (Alta):** Generador `DF-04` promovido a script versionado `scripts/docs-build/generate-df04-diagrams.mjs`; DER rediseñado en 2 columnas con conectores visuales ortogonales Crow's Foot equivalentes a `.drawio`, `2720×3440 px` (~446 DPI a `6.1 in`), cero recortes (`DER Pass 2 Zero-Clip Visual Verifier` **3/3 PASS**) y `Figura 10` + `Nota.` íntegras en 1 hoja A4.
- **`G02-03` (Media):** `06-secuencia-inicio-sesion.mmd` re-exportado a `3x` separando 3 ramas `alt`: BCrypt (`login`), Magic Link (`loginWithMagicLink(token)`) y Microsoft Entra ID (`microsoftLogin(accessToken)`). QA visual **PASS**.
- **`G02-04` (Media):** `sync-defense-deck.ps1` ampliado para sincronizar KPIs visibles S11/S14 (`4/4` formas confirmadas + QA visual S11/S14 **PASS**) y alcance delimitado explícitamente (layout visual e inserción de capturas HD son paso manual en PowerPoint).
- **`G02-05` (Media):** `build-all.ps1` rechaza explícitamente `-DryRun -RebuildReference` y ejecuta `-DryRun` sin crear directorios ni escribir en disco (probado con directorio inexistente).
- **`G02-06` (Media):** `GUIA_MAQUETACION_FINAL.md` depurada de toda referencia heredada (13 figuras / 10 Mermaid / `v2.1`) y `DOCUMENTATION_STATUS.md` actualizado separando binarios históricos `v2_OFICIAL_IMPRENTA` de la fuente `v3.0` provisional.
- **`G02-07` & `APA-01` (Media):** `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` corregido en flujo `JobApplicationCv` (vista previa/confirmación + legacy sin CV), migraciones 35–38 reales, filtro `Category!=GOB12SqlConcurrency...` en `dotnet test`, y autoría de *Announcing .NET 8* → **Seth, G. (2023, 14 de noviembre)** (eliminando sufijos `a`/`b` en `Microsoft (2023)`).
- **`G02-08` (Media):** `MOD-04_GUION_CAPTURAS_HD.md` actualizado a `<h1>` *"Empleos y oportunidades"*, `CandidateCvDialog` y preflight no destructivo para adjunto privado de chat y postulación con `JobApplicationCv`.
- **`G02-09` (Media):** `.provenance.json` ampliado con `WorkingTreeClean`, `Mode`, `EditorialAuditStatus`, `CommandInvoked`, `OfficeVersion`, `ComCleanupStatus` y SHA-256 de entradas; conservada la etiqueta `"EXPORTACION_STAGING_COMPROBADA"` hasta emitir actas visuales por rango en `MOD-06`.
