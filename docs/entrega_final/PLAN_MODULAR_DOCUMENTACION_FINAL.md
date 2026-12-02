# Plan Modular y Cronograma Paso a Paso — Documentación Final OneITB23

**Fecha de creación:** 2026-12-01
**Estado:** REMEDIADO R3 (Constitución v2.0.0 ratificada en R2; confirmación final R3 del plan pendiente por límite de cuota Codex hasta 19:04 — Handoff `GOB-20261201-01-R3` listo en `prompt.txt`)
**Rama de trabajo:** `release/2026-11-19-etapa-final-code-freeze`
**Marco operativo:** Constitución v2.0.0 (Principios IX y X, ratificada por Canal 1 en `GOB-20261201-01-R2`) y [MULTI_AGENT_FRAMEWORK.md](../project_docs/MULTI_AGENT_FRAMEWORK.md).

---

## 0. Trazabilidad Exacta de Línea Base y Separación de Lotes

Para impedir que resultados de árboles modificados se presenten como ejecuciones limpias o se propaguen como línea base definitiva a la memoria o diapositivas, se distinguen explícitamente candidato, tag, ejecución y estado del árbol:

| Corte / Estado | Identificación exacta (SHA, tag y estado del árbol) | Pruebas ordinarias | Pruebas opt-in SQL (`GOB12`) | Alcance y uso permitido en documentación |
|---|---|---|---|---|
| **Antecedente histórico `v1.0.0-rc`** | Candidato de código `37ed360`; tag `v1.0.0-rc` sobre `d806822`; preflight ejecutado sobre HEAD `91d57f9` (`WorkingTreeClean: false`, 2 archivos unstaged, `PREFLIGHT_CERTIFIED_91d57f9.json`) | `785/785` (`396` xUnit + `389` Vitest / `70` suites) | `11/11` PASS sobre `a62c4e3` (antecedente histórico separado) | Antecedente histórico inmutable; no constituye ejecución limpia sobre `37ed360` |
| **Revisión consolidada `6cd5295`** | HEAD `6cd5295` con árbol modificado (`WorkingTreeClean: false`, 17 archivos modificados, `PREFLIGHT_CERTIFIED_6cd5295.json`), acreditado para código de producto y tooling local según `RATIFICACION_PREFLIGHT_803_2026-11-18.md` | `803/803` (`396` xUnit + `407` Vitest / `71` suites) | Antecedente histórico de `a62c4e3` (no re-ejecutada en `6cd5295`) | Corte de consolidación previo documentado con su alcance real; no presentar como árbol limpio |
| **Resultado registrado en worktree (2026-11-19)** | HEAD `a80581c` + **8 archivos unstaged** (`WorkingTreeClean: false`, `PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`) | `816/816` (`396` xUnit + `420` Vitest / `72` suites) | No ejecutada sobre este árbol | **Solo referencia operativa del worktree**; NO debe propagarse como baseline final inmutable hasta integrar el código y ejecutar preflight + SQL separado sobre árbol limpio |

- **Regla de aislamiento de archivos por lote (Único Integrador: Local AGY):**
  1. *Lote Código Estudiante (unstaged previo):* `FrontEnd/OneItb-FE/src/...`, `PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`, `RATIFICACION_AUDITORIA_ESTUDIANTE_2026-11-19.md`, entradas asociadas en `CANDIDATE_MANIFEST_RC.md`, `DEVELOPMENT_LOG.md`, `ROADMAP.md`.
  2. *Lote Gobernanza Pro y Plan (`GOB-20261201-01`):* `.specify/memory/constitution.md`, `.specify/templates/plan-template.md`, `AGENTS.md`, `docs/project_docs/MULTI_AGENT_FRAMEWORK.md`, `.agents/skills/agent-{orchestrator,ui-ux,debugger}/SKILL.md`, `docs/audit/DOCUMENTATION_STATUS.md`, `docs/entrega_final/PLAN_MODULAR_DOCUMENTACION_FINAL.md`.
  3. *Lotes de Entrega Final (`MOD-01`..`MOD-08`):* estrictamente acotados a `docs/entrega_final/`, `docs/academic/defense/`, scripts reproducibles versionados y sincronización final de índices canónicos. No mezclar commits entre lotes distintos.

---

## 1. Diagnóstico Forense de Entrada (Estado Real al 2026-12-01)

Mediante relevamiento documental e inspección visual forense ejecutados en subagentes `research` aislados (sin saturar el contexto del Orquestador), más el arbitraje arquitectónico de Canal 1 (`6.2 Astra`), se identificaron **7 brechas críticas** que impiden entregar o imprimir el paquete `v2_OFICIAL_IMPRENTA` actual sin refinamiento previo:

| # | Brecha detectada | Evidencia exacta en disco | Impacto en la entrega |
|---|---|---|---|
| **D1** | **Mockups UI obsoletos (2023) y mal rotulados** | Los 10 archivos `assets/mockups/mockup-01..10.png` (600 px) son wireframes Draw.io con `Lorem ipsum`, `John Doe`, puntos de anclaje azules y nombres cruzados (`mockup-03-feed.png` muestra un formulario de registro; `mockup-10-admin.png` muestra un wireframe de comentarios). | **Crítico:** invalida visualmente §3 (Interfaces) y contradice la aplicación `v1.0.0-rc`. |
| **D2** | **Infografías con baja resolución y erratas IA** | `assets/infografia-oneitb-oficial.png` (431×789, ~73 DPI) es un borrador obsoleto con erratas que omite 5 roles. `assets/oneitb-infografia.png` (864×1232, ~105 DPI) tiene buena composición A4 pero contiene **6 erratas generadas por IA** (*resquestas, egreaados, organización académicos, perfil académica, Acceso centralizada, Publicacion*), escudo ITB alterado y solo nombra 4 roles explícitamente. | **Alto:** inaceptable para impresión a color (300 DPI efectivos) y evaluación académica. |
| **D3** | **Diagramas Mermaid con relación de aspecto rota, colisiones o desactualización** | `01-infografia-interaccion-alumno.png` (6.59:1, texto ~3–4 pt, omite `Egresado`); `09-arquitectura-despliegue.png` (3.72:1, faltan `Microsoft Entra ID` y `/graphql WS`); `10-calendarizacion-gantt.png` (colisión de texto *"Descubrimiento y diseño"* y línea temporal cerrada en julio sin distinguir extensión RC Ago–Nov); `08-arquitectura-componentes.png` (flecha atraviesa *"Persistencia e integración"*). | **Alto:** ilegibilidad en hoja A4 y contradicción con el estado real del sistema. |
| **D4** | **Modelo de datos sub-inventariado (30 vs 39 DbSets) y `DF-04` abierto** | `API Graphql/Data/OneItbContext.cs` declara **39 `DbSet`s** y el snapshot EF Core mapea **39 entidades con `ToTable`** (los DER previos omiten 9 entidades —captura de CV, adjuntos privados, comisiones, regularidad, etc.— y conservan atributos de ~6–7 px y bordes pastel lavados). Además faltan fuentes `.drawio` editables, los gráficos `11`, `12`, `13` y el Anexo `§7.10`. | **Crítico:** el DER actual es técnicamente incompleto frente al código EF Core y `DF-04` permanece `[ ] [P]`. |
| **D5** | **Toolchain de compilación fuera de control de versiones y con valores hardcodeados** | Los scripts de compilación (`compile_v2_docx.js`, `configure_reference_doc.ps1`, `update_v2_word_and_pdf.ps1`) residen en `scripts/scratch/` (ignorado por Git); `compile_v2_docx.js` hardcodea versión `v2.0` y referencia `infografia-oneitb-oficial.png`. | **Alto:** regenerar la memoria sin sanear antes los scripts reintroduce versión obsoleta y rompe enlaces al retirar assets. |
| **D6** | **Deriva de métricas, versiones y fechas** | `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`, `DOCUMENTO_MAQUETACION.md`, `EXPORT_CHECKLIST.md`, `defense-content.json` y binarios compilados mezclan etiquetas (`v2.0`, `v2.1`, `v2.3`), citan fecha `8 de agosto de 2026` o corte `803` sin distinguir los cortes históricos del código final integrado; `OneITB23-Paquete-maestro.pdf` está congelado al 09/11. | **Medio-Alto:** rompe la jerarquía de fuentes y trazabilidad contra `CANDIDATE_MANIFEST_RC.md`. |
| **D7** | **Preflight APA 7 e imprenta sin certificar** | `EXPORT_CHECKLIST.md` (§4, L67-72) y `GUIA_MAQUETACION_FINAL.md` (L770-788) mantienen sin verificar márgenes 2,54 cm, tipografía uniforme, sangría francesa 1,27 cm, encabezados repetidos de tabla, `FIGURE_MANIFEST.md` desfasado e inspección completa página por página (`LG-01`). | **Medio-Alto:** bloquea el cierre editorial de `DF-05`, `DF-06` y la etapa logística `LG-01`. |

---

## 2. Arquitectura de Ejecución Modular (9 Módulos: `MOD-00` a `MOD-08`)

El proceso comprende exactamente **9 módulos** (`MOD-00` a `MOD-08`). Se separa explícitamente:
1. **Aprobación de gobernanza** (`GOB-20261201-01`, prerrequisito administrativo inmediato).
2. **Preparación provisional paralelizable (`MOD-01`, `MOD-02`, `MOD-03`)**: borradores estructurales que pueden avanzar mientras el usuario completa el QA manual (`MOD-00`).
3. **Compuerta de reconciliación post-QA técnico**: una vez cerrado `MOD-00` e integrado el código definitivo en un SHA limpio, se reconcilian cifras y referencias antes de ejecutar capturas finales (`MOD-04`), saneamiento de toolchain y memoria definitiva (`MOD-05`), compilación y auditoría 100% (`MOD-06`), defensa (`MOD-07`) y cierres separados (`MOD-08`).

```mermaid
flowchart LR
    GOV["Aprobación Gobernanza\n(GOB-20261201-01)"] --> P1["Bloque Provisional Paralelo\nMOD-01 · MOD-02 · MOD-03"]
    GOV --> M0["MOD-00\nQA Manual 5 Roles\n& Integración Limpia SHA"]
    P1 --> REC["Compuerta de Reconciliación\n(Cifras exactas de SHA limpio)"]
    M0 --> REC
    REC --> M4["MOD-04\n10 Capturas HD Reales\n(2880x1800 px)"]
    M4 --> M5["MOD-05\nMOD-05A Toolchain Versionada\nMOD-05B Memoria & APA 7"]
    M5 --> M6["MOD-06\nDOCX/PDF & Auditoría\n100% Páginas (4 Pasadas)"]
    M6 --> M7["MOD-07\nDefensa PPTX/PDF\n& Paquete Maestro"]
    M7 --> M8["MOD-08\nCierre Técnico · Editorial\n· Logístico (LG-01..05)"]
```

---

## 3. Cronograma Detallado Paso a Paso (Los 9 Módulos)

### MOD-00 — Cierre de Auditoría Manual de los 5 Roles Restantes e Integración Limpia
- **Objetivo:** Completar las pruebas manuales del usuario sobre `Profesor`, `Moderador`, `Administrador`, `Egresado` y `Empleador`. Cualquier ajuste de código se limita estrictamente a defectos reproducibles bajo Code Freeze con regresión proporcional.
- **Cierre técnico del módulo:** Integración autorizada por el usuario en un commit limpio con SHA identificable (`WorkingTreeClean: true`), ejecutando las suites obligatorias y registrando por separado si corresponde re-ejecutar `GOB12SqlConcurrency` (obligatorio si se toca backend) y realtime multi-sesión (si se toca chat/notificaciones/auth).
- **Agentes:** Usuario (QA manual) + `Local AGY (Gemini 4 Neon High · Alto)` (integración) + `Canal 1 (6.2 Astra · Alto)` (auditoría de correcciones).
- **Higiene de contexto:** `/compact` o nueva sesión limpia mediante `prompt.txt` al cerrar cada rol con cambios y al cerrar `MOD-00`.

---

### MOD-01 — Manifiesto de Figuras, Versionado Único y Matriz de Cifras *(Preparación Provisional + Reconciliación Post-MOD-00)*
- **Alcance:**
  1. Definir una única etiqueta de versión editorial oficial (propuesta: **`v3.0`**; a confirmar por el usuario) eliminando la mezcla `v2.0` / `v2.1` / `v2.3` en documentos activos, **conservando intactas las fechas de emisión y actas históricas** (Clase 2 inmutable).
  2. Construir la tabla maestra de cifras con procedencia estricta (fecha, SHA exacto, estado limpio del árbol, conteo ordinario backend/frontend y categoría SQL opt-in separada). Durante la fase provisional se marca explícitamente como *"pendiente de congelación sobre SHA final de MOD-00"*; se congela con valores exactos tras la compuerta de reconciliación.
  3. Actualizar `docs/entrega_final/diagramas_fuente/FIGURE_MANIFEST.md` indexando el 100% de figuras previstas con numeración APA 7 correlativa (`Figura 1`..`Figura N`), dimensiones objetivo y estado real.
- **Agentes y Razonamiento:** Subagente `research` aislado (cruce de referencias) + `Local AGY (Gemini 4 Neon High · Alto)` (edición) + `Canal 1 (6.2 Astra · Alto)` (validación de coherencia).
- **Criterio de cierre (DoD):** Cero cifras con sufijos imprecisos (`+`), cero contradicciones con `ROADMAP.md` y `CANDIDATE_MANIFEST_RC.md`, y `FIGURE_MANIFEST.md` completo.

---

### MOD-02 — Rediseño de Infografías Institucionales a 300 DPI Efectivos *(Preparación Provisional)*
- **Alcance:**
  1. **Reconstruir la Infografía Institucional (`assets/oneitb-infografia-v3.png` + fuente editable HTML/SVG)** a tamaño A4 colocado (`210×297 mm` o área útil `159,2×246,2 mm`) con **resolución efectiva ≥300 DPI al tamaño físico colocado** (`2480×3508 px` para página completa o ≥`1880×2908 px` para caja útil A4), paleta Clean Tech:
     - Corregir las **6 erratas de IA** (*respuestas, egresados, organización académica, perfil académico, acceso centralizado, publicación*).
     - Incrustar el escudo real `logo-beltran-oficial.jpg` y el wordmark oficial OneITB sin distorsiones ni texto generado por IA.
     - Explicitar los **6 roles en español** (`Administrador`, `Moderador`, `Profesor`, `Estudiante`, `Egresado`, `Empleador`) y los 6 pilares funcionales reales.
  2. **Reemplazar Figura 1 (`01-infografia-interaccion-alumno.png`, relación rota 6.59:1):** rediseñar en relación ~1.5:1–1.6:1 con los **6 roles completos** (incorporando `Egresado` y separando `Administrador` de `Moderador`) o unificarla formalmente con la infografía institucional registrándolo en `FIGURE_MANIFEST.md`.
  3. **Política de retiro seguro:** NO eliminar `assets/infografia-oneitb-oficial.png` hasta completar `MOD-05A` (actualización de todos los scripts y documentos que aún lo referencian).
- **Agentes y Razonamiento:** `agent-ui-ux` (`Gemini 4 Neon High · Alto` o `Canal 2 · 6.2 Sol · Medio`) para fuente HTML/SVG determinista; subagente `image-generator` solo para elementos gráficos sin texto; subagente `research` aislado para QA visual del PNG exportado.
- **Criterio de cierre (DoD):** 0 erratas ortográficas, ≥300 DPI efectivos verificados al tamaño físico colocado en A4, escudo auténtico, 6 roles explícitos.
- **Higiene de contexto:** Nunca cargar PNGs en el hilo del Integrador; `/compact` al finalizar el módulo.

---

### MOD-03 — Matriz EF Core (39 Entidades), Diagramas Mermaid y Cierre de `DF-04` *(Preparación Provisional + Auditoría Técnica)*
- **Paso previo obligatorio (Matriz de Verdad de Datos — 39 Entidades):**
  - Antes de cualquier redibujo, generar mediante subagente `research` + verificación de `Canal 1 (6.2 Astra · Alto)` la **Matriz Entidad–PK/FK–Cardinalidad–Figura** contra `API Graphql/Data/OneItbContext.cs` (**39 `DbSet`s**) y el snapshot EF Core (**39 entidades / 39 mapeos `ToTable`**), incorporando las 9 entidades omitidas previamente (CV, adjuntos privados, comisiones, regularidad, etc.) y sincronizando el inventario en `architecture-and-design.md` y `docs/academic/04-design-diagrams.md`.
- **Alcance de diagramas:**
  1. **Refinamiento Mermaid (`docs/entrega_final/diagramas_fuente/memoria/` → `diagramas/`):**
     - `02a`–`02e` (+ sub-vista `02f` para `Moderador` si mejora claridad de los 6 roles): margen superior para evitar contacto título-borde.
     - `08-arquitectura-componentes`: corregir cruce de flecha sobre *"Persistencia e integración"*; agregar versiones exactas (`Apollo 3.7`, `Vite 8`, `HotChocolate 14.2`, `EF Core 8.0.6`) y `Microsoft Entra ID`.
     - `09-arquitectura-despliegue`: rediseñar de 3.72:1 a **topología compacta en 2 filas (~1.6:1)**, fondo claro en etiquetas, destinos claros de CI/CD y secretos, `/graphql WS` y `Microsoft Entra ID`.
     - `10-calendarizacion-gantt`: corregir colisión de *"Descubrimiento y diseño"*, suavizar grillas y diferenciar explícitamente *Planificación original (Abr–Jul 2026)* de *Extensión de estabilización RC (Ago–Nov 2026)*, sin inventar fecha de defensa.
  2. **Compuerta `DF-04` (Requisito canónico Draw.io — `ROADMAP.md:689`):**
     - Generar fuentes editables **`.drawio`** (obligatorias para cerrar `DF-04`, salvo que el usuario y Canal 1 aprueben y registren una sustitución explícita en `ROADMAP.md` y `GUIA_MAQUETACION_FINAL.md` antes del cierre) y exportar PNG/SVG a ≥300 DPI efectivos al tamaño colocado:
       * **DER Crow's Foot de las 39 entidades** (`07a`, `07b`, y vistas adicionales `07c`+ si 2 páginas enfrentadas A4 no permiten lectura clara de atributos ≥9–10 pt equivalentes), con encabezados de alto contraste (sin bordes pastel lavados) y relaciones de `EMPLOYER_REQUEST` hacia `USER`.
       * **`11-cronograma-macro-2023-2026.drawio`** (evolución académica 2023–2026).
       * **`12-calendario-scrum-dos-semanas.drawio`** (rotulado explícitamente como *reconstrucción metodológica respaldada* o *cadencia de referencia*, sin inventar ejecución ficticia).
       * **`13-red-pert-ruta-critica.drawio`** (rotulado explícitamente como *planificación de cierre técnico-documental propuesta*, sin inventar fecha de defensa).
- **Agentes y Razonamiento:** `agent-ui-ux` / `Canal 2 (6.2 Sol · Medio-Alto)` (fuentes `.mmd`/`.drawio` y renders) + `Canal 1 (6.2 Astra · Alto)` (auditoría de exactitud frente a las 39 entidades EF Core, GraphQL y Compose) + subagente `research` (QA visual A4).
- **Criterio de cierre (DoD):** Matriz de 39 entidades 100% cubierta, fuentes `.drawio` editables presentes (o sustitución formalmente aprobada), 0 colisiones visuales, ≥300 DPI efectivos al tamaño colocado; `DF-04` no se promueve a `[V]` por simple presencia de PNG sin QA A4.
- **Higiene de contexto:** Relevo preventivo obligatorio (`prompt.txt` o `/compact`) al cerrar `MOD-03`.

---

### MOD-04 — Capturas de Pantalla HD Reales (`2880×1800 px`) de la Aplicación Integrada
- **Prerrequisito estricto:** Cierre técnico de `MOD-00` y compuerta de reconciliación sobre código integrado.
- **Alcance:** Reemplazar **los 10 archivos** `docs/entrega_final/assets/mockups/mockup-01..10.png` (erradicando wireframes 2023 con `Lorem ipsum` y nombres cruzados) mediante capturas reales en **Clean Tech Light Mode** con **viewport `1440×900` y `deviceScaleFactor: 2` (`2880×1800 px` reales, ~459 DPI efectivos al ancho útil A4 de 15,92 cm)**, verificando 0 errores de consola y 0 datos sensibles/JWTs:
  1. `mockup-01-landing.png` — Landing institucional definitiva.
  2. `mockup-02-registro.png` — Login institucional / Registro Student-only / acceso Entra ID.
  3. `mockup-03-feed.png` — Muro académico real (header sticky, `UserAvatar`, sin subtítulo "15 de 31", pastilla YouTube con título real).
  4. `mockup-04-compositor.png` — Compositor con adjuntos / preview multimedia.
  5. `mockup-05-perfil.png` — Perfil de usuario + Editor de Avatar (miniatura real de filtros) / CV Builder ATS.
  6. `mockup-06-academico.png` — Hub Académico (recursos, materias, seguimiento de notas).
  7. `mockup-07-chat.png` — Mensajería privada realtime con adjuntos y estado de lectura.
  8. `mockup-08-empleos.png` — Bolsa de Empleo B2B con filtros.
  9. `mockup-09-postulaciones.png` — Gestor de postulaciones (vista Empleador / postulante).
  10. `mockup-10-admin.png` — Panel de Administración y Moderación real.
- **Agentes y Razonamiento:** `Local AGY (Gemini 4 Neon High · Alto)` (arranque acotado y apagado limpio de Kestrel/Vite con PID registrado) + subagente **`browser`** (`TypeName: "browser"`, `Model: "flash"`; fallback permitido si no está disponible: navegador local controlado o QA manual asistido) + subagente `research` aislado (QA visual 10/10 comprobando correspondencia exacta nombre ↔ pantalla y ausencia de secretos).
- **Criterio de cierre (DoD):** 10/10 capturas verificadas a `2880×1800 px`, correspondencia 1:1 con pies de figura, servidores detenidos con limpieza acreditada.
- **Higiene de contexto:** Aislamiento total de screenshots en subagentes; `/compact` al cerrar `MOD-04`.

---

### MOD-05 — Saneamiento de Toolchain Reproducible (`MOD-05A`) y Memoria Maestra APA 7 (`MOD-05B`)
- **Submódulo `MOD-05A` — Saneamiento de Cadena de Compilación (PRERREQUISITO de regeneración):**
  1. Migrar y endurecer los scripts hoy ubicados en el directorio ignorado `scripts/scratch/` (`compile_v2_docx.js`, `configure_reference_doc.ps1`, `update_v2_word_and_pdf.ps1`) a una ubicación versionada y reproducible (ej. `scripts/docs-build/`), registrando versiones de Node, Pandoc, Word COM y hash SHA-256 de `OneITB23_Pandoc_Reference.docx`.
  2. Parametrizar versión editorial, fecha de corte y rutas de recursos (eliminando el hardcodeo `v2.0` y las referencias a `infografia-oneitb-oficial.png`).
  3. Solo **después** de que ningún script ni documento referencie assets heredados, retirar `infografia-oneitb-oficial.png`.
- **Submódulo `MOD-05B` — Refinamiento Editorial de `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` y APA 7:**
  1. Actualizar `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` por bloques acotados (2–3 secciones por turno) incorporando:
     - Cifras exactas congeladas sobre el SHA integrado de `MOD-00` (y separando SQL concurrente opt-in),
     - Inventario actualizado de **39 entidades EF Core**,
     - Nuevo **Anexo `§7.10`** con los 3 gráficos de gestión (`11`, `12`, `13`) correctamente rotulados en su naturaleza histórica/propuesta,
     - Subsecciones formales de Diagrama de Clases UML y las 10 Interfaces Reales (`mockup-01..10`).
  2. **Cumplimiento APA 7 + Convención de Cátedra:**
     - **Formato APA 7 estricto en figuras:** **Figura X** en negrita sobre la figura, título descriptivo en *cursiva* en la línea siguiente, imagen con tamaño colocado y ≥300 DPI efectivos, y *Nota.* en cursiva debajo (criterio APA 7 oficial).
     - **Formato APA 7 en tablas y referencias:** **Tabla X** en negrita, título en *cursiva*, notas al pie, correspondencia 1:1 entre citas en texto y `§8 Referencias` en orden alfabético con sangría francesa `1,27 cm`.
     - **Estilo de redacción:** distinguir explícitamente la norma **APA 7** (que admite y recomienda primera persona para describir el trabajo propio) de la **convención editorial de la cátedra** (mantener registro consistente acordado con el tribunal sin atribuir falsamente la voz impersonal obligatoria a APA 7).
  3. Regenerar determinísticamente `DOCUMENTO_MAQUETACION.md` usando la toolchain saneada de `MOD-05A`.
- **Agentes y Razonamiento:** `Canal 2 (6.2 Sol · Medio)` (hardening de scripts `MOD-05A`) + `Local AGY (Gemini 4 Neon High · Alto)` (integración por bloques) + subagente `research` (auditoría Citas ↔ Referencias) + `Canal 1 (6.2 Astra · Alto)` (ratificación técnica y normativa).
- **Criterio de cierre (DoD):** Toolchain versionada y parametrizada sin referencias rotas, `DOCUMENTO_BASE` y `DOCUMENTO_MAQUETACION` 100% sincronizados, 0 bloques Mermaid crudos en maquetación, `git diff --check` limpio.
- **Higiene de contexto:** Relevo preventivo obligatorio tras cerrar `MOD-05`.

---

### MOD-06 — Compilación DOCX/PDF y Auditoría Visual Exhaustiva (100% de Páginas en 4 Pasadas)
- **Alcance:**
  1. Compilar DOCX editable y PDF definitivo vía Pandoc + Word COM usando la toolchain versionada de `MOD-05A` y la plantilla `OneITB23_Pandoc_Reference.docx` (A4, márgenes exactos `25,4 mm` / `1440 twips`, tipografía uniforme, interlineado `2.0`, sangría primera línea `1,27 cm`, sangría francesa `1,27 cm` en referencias, `tblHeader`, `cantSplit`, `keepWithNext`, TOC actualizado con paginación real).
  2. Ejecutar la **Auditoría Visual Exhaustiva en 4 Pasadas sobre el 100% de las páginas del PDF** (renderizando todas las páginas a PNG por lotes de 10–15 páginas en subagente `research` aislado y registrando evidencia por rango de páginas; **no bastan "páginas clave"**):
     - *Pasada 1:* Portada, TOC, encabezados, numeración y saltos de página (0 títulos huérfanos, 0 páginas vacías accidentales).
     - *Pasada 2:* Legibilidad real y resolución efectiva de **todas** las figuras/diagramas/capturas en A4 (0 recortes, 0 texto ilegible).
     - *Pasada 3:* **Todas** las tablas (bordes, repetición de cabecera al cortar página, sin desbordes horizontales).
     - *Pasada 4:* Cumplimiento APA 7 en **todo** el documento (márgenes, sangrías, formato **Figura X**/*Título*/*Nota.*, referencias).
- **Agentes y Razonamiento:** `Local AGY (Gemini 4 Neon High · Alto)` (compilación y registro) + subagente `research` aislado (inspección exhaustiva por lotes de páginas) + `Canal 1 (6.2 Astra · Alto)` (revisión del acta de 4 pasadas).
- **Criterio de cierre (DoD):** 100% de las páginas del PDF auditadas con acta por lote; ítems digitales de `EXPORT_CHECKLIST.md §4` (L67-71) marcados `[x]` con respaldo verificable.

---

### MOD-07 — Sincronización de Defensa (`DF-07`, `DF-08`) y Recompilación del Paquete Maestro
- **Alcance:**
  1. Actualizar `docs/academic/defense/defense-content.json` con las cifras exactas congeladas del SHA final de `MOD-00`, los 6 roles verificados y referencias a las capturas HD reales de `MOD-04`.
  2. Regenerar `OneITB23-Defensa.pptx` y `OneITB23-Diapositivas.pdf` (14 diapositivas + notas del orador).
  3. Regenerar `OneITB23-Paquete-maestro.pdf` (reemplazando la versión obsoleta del 09/11).
  4. Inspeccionar el **100% de las 14 diapositivas** renderizadas en subagente `research` aislado (legibilidad, contraste, ausencia de cortes/solapes).
  5. Revisar guion cronometrado (22–25 min) y banco de 20 preguntas (`DF-08`), dejándolo listo para los **2 ensayos orales cronometrados del usuario** (sin marcar `DF-08` cerrado hasta registrar los tiempos reales de ambos ensayos).
- **Agentes y Razonamiento:** `Local AGY (Gemini 4 Neon High · Alto)` + `agent-ui-ux` + subagente `research` (inspección 14/14 diapositivas) + `Canal 1 (6.2 Astra · Alto)`.
- **Criterio de cierre (DoD):** 14/14 diapositivas inspeccionadas sin defectos, `Paquete-maestro.pdf` sincronizado y hashes SHA-256 calculados.

---

### MOD-08 — Cierres Separados (Técnico, Editorial y Logístico `LG-01..05`)
Para cumplir Constitución §IX sin declarar cierres inflados, el cierre final se divide en **3 compuertas independientes**:

1. **Cierre Técnico (SHA limpio integrado — Constitución §IX):**
   - Ejecutar `speckit-stabilize` sobre árbol limpio (`WorkingTreeClean: true`) con la rama autorizada y ambos pisos reconciliados previamente contra el inventario exacto del candidato:
     ```powershell
     & ".agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1" -RunTests $true -Certify -AuthorizedBranch "release/2026-11-19-etapa-final-code-freeze" -ExpectedBackendBaseline <N_backend> -ExpectedFrontendBaseline <N_frontend>
     ```
   - Ejecutar y registrar **por separado sobre el mismo SHA candidato** la categoría `GOB12SqlConcurrency` contra SQL Server 2022 conforme al Runbook §3.3 y Constitución §IX. La evidencia SQL previa (`a62c4e3`) se conserva únicamente como antecedente histórico y NO sustituye la corrida del candidato; si la instancia SQL no estuviera disponible, el gate se registra explícitamente como `BLOCKED` e impide declarar cierre técnico completo.
   - Adjuntar evidencia de QA manual de los 6 roles y verificación realtime cuando corresponda al alcance modificado (**no heredar automáticamente la aceptación del RC histórico `37ed360` sobre código modificado**).
2. **Cierre Editorial (Paquete Documental):**
   - Registrar los hashes SHA-256 definitivos en `docs/entrega_final/EXPORT_CHECKLIST.md`.
   - Sincronizar `ROADMAP.md`, `DOCUMENTATION_STATUS.md`, `CANDIDATE_MANIFEST_RC.md`, `DEVELOPMENT_LOG.md`, y **regenerar obligatoriamente `core-web/`** tras los cambios canónicos (conforme a `AGENTS.md §8`), manteniéndolo explícitamente como contexto derivado para IA externa y fuera del entregable institucional.
   - Obtener ratificación formal de `Canal 1 (6.2 Astra · Alto)`.
3. **Cierre Logístico (`DF-08` ensayos + `LG-01..05` — Ejecución del Usuario):**
   - Permanecen explícitamente **`[ ] [P]` pendientes** hasta que el usuario ejecute y registre:
     * `DF-08`: 2 ensayos orales cronometrados (22–25 min) con tiempos reales.
     * `LG-01`: prueba física de impresión de 2 páginas (una de texto/tabla + una con DER/infografía) y luego impresión color encuadernada.
     * `LG-02..05`: notebook + cargador + HDMI, pendrive saneado (sin secretos ni `.bak`), verificación de remoto + snapshot offline y confirmación de aula cuando exista fecha institucional.
- **Autoridad Git:** Ningún agente ejecuta `git commit` ni `git push` sin autorización explícita del usuario.

---

## 4. Matriz Resumen de Agentes y Protección Preventiva de Contexto

| Módulo | Ejecutor Principal | Auditor / Soporte Aislado | Regla Preventiva de Contexto |
|---|---|---|---|
| **MOD-00** (QA Manual 5 roles) | Usuario + `Local AGY (Gemini 4 Neon High)` | `Canal 1 (6.2 Astra · Alto)` | `/compact` o nueva sesión al cerrar cada rol con cambios |
| **MOD-01** (Manifiesto & Cifras) | Subagente `research` + `Local AGY` | `Canal 1 (6.2 Astra · Alto)` | Bajo consumo (solo texto); provisional hasta reconciliación |
| **MOD-02** (Infografía 300 DPI) | `agent-ui-ux` + `image-generator` (sin texto IA) | Subagente `research` (QA visual) | **Nunca cargar PNGs en el Integrador**; `/compact` al cierre |
| **MOD-03** (39 Entidades + Mermaid + `DF-04`) | `agent-ui-ux` / `Canal 2 (6.2 Sol · Medio-Alto)` | `Canal 1 (6.2 Astra · Alto)` + `research` | Relevo preventivo vía `prompt.txt` al cerrar |
| **MOD-04** (10 Capturas `2880×1800`) | Subagente `browser` (`TypeName: "browser"`, `Model: "flash"`) | Subagente `research` (QA visual 10/10) | **Aislamiento total de screenshots**; `/compact` al cierre |
| **MOD-05** (`05A` Toolchain + `05B` Memoria APA 7) | `Canal 2 (6.2 Sol)` + `Local AGY` (por bloques) | `Canal 1 (6.2 Astra · Alto)` + `research` | Relevo preventivo obligatorio tras cerrar |
| **MOD-06** (DOCX/PDF + 100% Páginas) | `Local AGY` (compilación) | Subagente `research` (lotes 100% págs) + `Canal 1` | Inspección por lotes aislados; nunca cargar PDF entero en Integrador |
| **MOD-07** (PPTX 14/14 + Paquete Maestro) | `Local AGY` + `agent-ui-ux` | Subagente `research` (14/14 slides) + `Canal 1` | `/compact` al cierre |
| **MOD-08** (Cierre Técnico / Editorial / Logístico) | `Local AGY (Gemini 4 Neon High)` | `Canal 1 (6.2 Astra · Alto)` | Sesión limpia final para preflight y acta de cierre |
