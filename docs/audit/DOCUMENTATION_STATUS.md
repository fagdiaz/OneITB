# Estado y gobierno documental de OneITB23

| Dato de control | Valor |
|---|---|
| **Última revisión de este índice** | 2026-12-08 (Constitución `v2.2.0` Principio XI + cierre del Programa Modular de Claridad de Código `Specs 230–243` sobre `312/312` archivos productivos con `0` cambios funcionales, sincronización de citas en `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`, Memoria `v3.2` de 84 pp. y mesa oficial del 11/12/2026) |
| **Estado funcional de referencia** | 117/117 ítems: 46 verificados `[V]` y 71 implementados `[I]`; Specs 202-218 son gates de calidad fuera del denominador |
| **Clasificación del producto** | Release Candidate académico, core Feature Complete y Code Freeze operativo local |
| **Situación de mesa** | Mesa oficial aceptada en SIU Guaraní: **11/12/2026, 18:00–22:00** (Tercer Turno Diciembre 2026 · PP3 Regular TN · ISFT N.º 197 Sede Avellaneda); antecedente histórico: 07/08/2026 no realizada |
| **Fuentes normalizadas en esta pasada** | `AGENTS.md`, `README.md`, Spec 218/evidencia, `ROADMAP.md`, `FINAL_AUDIT_REPORT.md`, `DEVELOPMENT_LOG.md`, este índice, `CANDIDATE_MANIFEST_RC.md`, `CF05_UI_WALKTHROUGH.md`, `01-project-overview.md`, `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` y `GUIA_MAQUETACION_FINAL.md` |

Este archivo no reemplaza al roadmap, a la arquitectura, al runbook ni a la auditoría.
Su función es identificar **qué documento gobierna cada decisión**, cuál es su estado de
revisión, qué materiales son derivados y qué debe actualizarse cuando cambia el código o
la evidencia. No se utiliza para inferir que una feature funciona.

La mesa del 07/08/2026 se conserva como antecedente histórico (no hubo presentación en esa fecha). La convocatoria oficial vigente quedó inscripta y aceptada en SIU Guaraní para el **viernes 11 de diciembre de 2026, de 18:00 a 22:00** (**Tercer Turno Diciembre 2026**, *Prácticas Profesionalizantes III Regular TN*, ISFT N.º 197 Sede Avellaneda).

---

## 1. Propósito y reglas de gobierno

### 1.1 Objetivos

1. Mantener una única fuente autorizada para cada tipo de información.
2. Evitar que resúmenes académicos, specs o logs históricos contradigan al código actual.
3. Separar documentación técnica canónica, evidencia, entregables de la mesa y material
   auxiliar para agentes.
4. Registrar el nivel de revisión real sin presentar como vigente un documento que aún
   no fue contrastado contra las últimas specs.
5. Facilitar la auditoría académica y la reconstrucción del contexto por otra persona.

### 1.2 Taxonomía de Clases Documentales y Estados de Ciclo de Vida

Para asegurar la reproducibilidad, portabilidad y trazabilidad del repositorio (hallazgos ORG-06, ORG-09 y ORG-11), los archivos y artefactos se clasifican formalmente en cinco clases de gobernanza:

| Clase | Alcance y Contenido | Regla de Enlaces | Política Git |
|---|---|---|---|
| **Clase 1: Canónica y Gobierno Activo** | Normativas, contratos, arquitectura, roadmap, runbook, preflight y constitución del proyecto (`README.md`, `ROADMAP.md`, `scope-and-requirements.md`, `architecture-and-design.md`, `RUNBOOK_DEV.md`, `CANDIDATE_MANIFEST_RC.md`, `.specify/`, `.agents/`, `AGENTS.md`). | Enlaces relativos estrictos (`../docs/...`). Prohibidos URIs locales `file:///`. | **Tracked / Versionado**. Necesario para reproducir controles en un clon limpio. |
| **Clase 2: Evidencia Histórica Inmutable** | Actas de ratificación (`docs/audit/ratificaciones/`), trazas de corte e informes de auditorías previas cerradas (`docs/audit/evidencias/`, `docs/audit/full_audit/`). | Conserva contexto original de emisión. Los 44 URIs `file:///` locales generados en auditorías previas se preservan inmutables como evidencia forense de la estación de trabajo. | **Tracked / Inmutable**. No se reescriben ni alteran retroactivamente. |
| **Clase 3: Evidencias por Corrida (`runId`)** | Salidas estructuradas de nuevas ejecuciones de herramientas (`docs/audit/evidence/runs/<runId>/`). | Referencias relativas dentro del paquete de la corrida y puntero en `LATEST_RUN.json`. | **Tracked por Run / Estructurada**. Contiene `RUN_OUTPUT.md`, `manifest.json` y capturas con hashes SHA-256 independientes. |
| **Clase 4: Material Académico y Entregables** | Memoria técnica institucional, guion, diapositivas, fuentes de diagramas y especificaciones de entrega (`docs/entrega_final/`, `docs/academic/`). | Mapeo de figuras contra fuentes editables. | Fuentes en Markdown/JSON **versionadas**. Binarios compilados (`.docx`, `.pdf`) respaldados en canal de distribución externa o versionados bajo demanda de entrega. |
| **Clase 5: Temporales y Secretos** | Perfiles CDP de Chrome, temporales de edición, logs y credenciales privadas (`/scratch/`, `.system_generated/`, `.env*`, UserSecrets, `*.tmp`, `backups/`). | No aplicable (archivos efímeros o sensibles). | **Estrictamente Ignorados** por `.gitignore`. |

#### Estados del Ciclo de Vida Documental

| Estado | Significado |
|---|---|
| **Normalizado** | Revisado contra las fuentes de mayor precedencia en la fecha indicada; estructura y contenido vigentes |
| **Vigente, pendiente de revisión** | Utilizable, pero debe recorrerse en esta normalización integral antes de congelar la entrega |
| **Derivado** | Resume o adapta documentos canónicos; nunca prevalece sobre ellos |
| **Histórico** | Conserva trazabilidad de un corte anterior; sus métricas o decisiones pueden haber sido supersedidas |
| **En preparación** | Entregable aún incompleto o pendiente de maquetación/validación |
| **Local/ignorado** | Herramienta o evidencia de trabajo que no forma parte del repositorio profesional |

### 1.3 Regla de no inferencia

Una casilla marcada, una entrada del development log o una descripción académica no
constituyen evidencia de runtime. El estado funcional solo cambia desde el checklist del
roadmap y debe estar respaldado por código, schema/migración y evidencia proporcional al
riesgo.

---

## 2. Jerarquía de fuentes

Ante una contradicción se aplica el siguiente orden:

1. **Código y configuración versionados** en el SHA evaluado.
2. **Schema GraphQL, modelo EF, migraciones y base ejecutada**.
3. **Evidencia reproducible** de tests, builds, runtime y aceptación manual.
4. **Constitución y decisiones arquitectónicas** aplicables.
5. **Documentos canónicos** de alcance, arquitectura, roadmap, runbook y auditoría.
6. **Memoria técnica y documentación académica derivada**.
7. **Development log, specs históricas y paquetes de contexto para agentes**.

Si una fuente inferior contradice a una superior, debe corregirse o marcarse como
histórica. No se modifica el código para hacerlo coincidir con una narrativa obsoleta.

---

## 3. Matriz de documentación canónica

| Documento | Autoridad y propósito | Estado vigente (actualizado 2026-12-08) | Próxima acción |
|---|---|---|---|
| `README.md` | Puerta de entrada al repositorio, requisitos mínimos, estructura y enlaces | **Normalizado (07/12/2026)**: 117/117 (46 `[V]`/71 `[I]`), línea base vigente `837/837` core (`417` xUnit + `420` Vitest en `72` suites) + `11/11` SQL sobre `305fe2b` (`PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`), Memoria `v3.2` (`84` págs.), mesa oficial `11/12/2026` e instalador guiado `scripts/Instalar-OneITB23.cmd` | Mantener breve; actualizar métricas solo desde evidencia y no duplicar procedimientos completos del Runbook |
| `docs/project_docs/ROADMAP.md` | Única fuente de avance, prioridades, estados y planificación del cierre | **Normalizado (08/12/2026)**: 117/117, `CF-01`–`CF-06` y `DF-01`–`DF-07` en `[x] [V]`, `PR-05` `[x] [V]`, línea base `837/837` + `11/11` SQL, Programa Claridad `Specs 230–243` cerrado, recertificado same-SHA (`c629460`) y ratificado `APROBADO` (`312/312` archivos, `0` cambios funcionales), Memoria `v3.2` (`84` págs.) y mesa oficial `11/12/2026` | Actualizar tras merge autorizado hacia `release/2026-11-19-etapa-final-code-freeze` y evidencia de `MOD-06`, `DF-08`, `LG-01..05` o `PR-*` |
| `docs/project_docs/scope-and-requirements.md` | Contrato de alcance, actores, requisitos funcionales/no funcionales y exclusiones | **Normalizado (07/12/2026)**: Spec 201 cerró registro público privilegiado y alcance Profesor cross-career; `CF-04`, `CF-05` y `PR-05` reconciliados como `[V]` | Mantener la política y reevaluar una entidad Profesor-Materia solo si se exige granularidad de cursada |
| `docs/project_docs/architecture-and-design.md` | Arquitectura lógica/física, decisiones, datos, integraciones, seguridad y flujos | **Normalizado (07/12/2026)**: `39` `DbSet`s / `67` FKs / `38` migraciones, `GraphQlTypeConfiguration.cs`, `/api/message-attachments/{attachmentId}`, `FontAwesome 6.7.2`; `GAP-FILE-01`, `GAP-INFRA-01` y `GAP-OPS-01` explícitos | No promover aceptación productiva sin cerrar `GAP-FILE-01` y controles externos de destino |
| `docs/audit/RUNBOOK_DEV.md` | Instalación, secretos, Docker, migraciones, base demo, operación, recuperación y gates | **Normalizado (07/12/2026)**: procedimientos por riesgo, instalador guiado y kit offline Windows (`Instalar-OneITB23.cmd`, `setup-workstation.ps1`, `start-workstation.ps1`, `Preparar-Kit-Offline.cmd`), línea base `837/837` + `11/11` SQL y filtro canónico `dotnet test` | Mantener sincronizado ante cambios de scripts o puertos |
| `docs/audit/FINAL_AUDIT_REPORT.md` | Dictamen técnico, controles, riesgos residuales, evidencia y recomendación de liberación | **Reconciliado (07/12/2026)**: línea base certificada `837/837` (`417` xUnit + `420` Vitest en `72` suites) + `11/11` SQL (`305fe2b`/`55156ca`), cierre `CF-01..06` / `PR-05` / `A1–A3`, Memoria `v3.2` (`84` págs.) y decisión GO para defensa académica del `11/12/2026` | Mantener sincronizado con `CANDIDATE_MANIFEST_RC.md`, `ROADMAP.md` y `EXPORT_CHECKLIST.md` |
| `docs/audit/CANDIDATE_MANIFEST_RC.md` | Manifiesto integral de Release Candidate, suites, preflight y compuertas CF-01 a CF-06 | **Consolidado (08/12/2026)**: conserva cortes históricos `785` (`v1.0.0-rc`), `803` (`6cd5295`), `816` (`19/11`), corte certificado `305fe2b` (`837/837` + `11/11` SQL) y recertificación same-SHA del Programa Claridad `Specs 230–243` sobre `c629460` (`PREFLIGHT_CERTIFIED_SPEC243_2026-12-08.json`, `SQL_CONCURRENCY_SPEC243_2026-12-08.md`, `RATIFICACION_FINAL_SPEC243_2026-12-08.md` `APROBADO`) | Requerir autorización explícita del usuario para commit documental, push y merge hacia `release/2026-11-19-etapa-final-code-freeze` |
| `docs/audit/DEVELOPMENT_LOG.md` | Historial técnico cronológico inverso | **Normalizado (inmutable en historia)**: orden cronológico inverso íntegro hasta `2026-12-08` (incluyendo minuta automática obligatoria por Constitución `v2.2.0` §XI) | Agregar obligatoriamente cada cierre de spec inmediatamente debajo de la introducción sin alterar entradas pasadas |
| `docs/audit/DOCUMENTATION_STATUS.md` | Índice de gobierno, precedencia y estado de revisión | **Normalizado (08/12/2026)** | Actualizar cada vez que un documento cambie de estado o se agregue/elimine un artefacto canónico |
| `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` | Memoria técnica integral y fuente de la entrega DOCX/PDF | **Fuente `v3.2` consolidada (`882a797`)**: 30 `FIGURE_SLOT` APA 7 (incluye `Figura 19 mockup-05b-cv-ats-ejemplo.png`), 39 `DbSet`s / 67 FKs / 38 migraciones sin drift, 38 referencias bibliográficas, portada con logo OneITB y mesa oficial `11/12/2026`, línea base `837/837` core (`417` xUnit + `420` Vitest) + `11/11` SQL y Constitución `v2.1.0` | Ejecutar auditoría visual delta `MOD-06` para `v3.2` (`84` págs.) antes de imprenta (`LG-01`) y completar ensayos (`DF-08`) |

### 3.1 Límites de responsabilidad

- El **roadmap** responde qué está hecho, qué está verificado y qué falta.
- El **scope** responde qué debe hacer el producto y para quién.
- La **arquitectura** responde cómo está construido y qué decisiones lo condicionan.
- El **runbook** responde cómo instalarlo, ejecutarlo, validarlo y recuperarlo.
- La **auditoría** responde qué riesgos se encontraron, cómo se trataron y qué gates
  permanecen.
- El **development log** responde cuándo y por qué cambió el proyecto.
- Este archivo responde cuál de esas fuentes está lista para ser utilizada.

---

## 4. Entregables académicos

| Documento o artefacto | Propósito | Estado | Dependencia / criterio de cierre |
|---|---|---|---|
| `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` | Memoria integral de Práctica Profesionalizante III con APA 7, requisitos, diseño, arquitectura, gestión, pruebas, manual y anexos | **Fuente `v3.2` consolidada (`882a797`)**: 30 `FIGURE_SLOT`, 39 entidades / 67 FKs / 38 migraciones, 38 referencias APA 7, portada con logo OneITB y mesa oficial `11/12/2026`, `837/837` core (`417` xUnit + `420` Vitest) + `11/11` SQL + smoke HTTP `6/6` y `6/6` roles verificados en vivo. | Conservar sincronizada; sin ediciones directas sobre DOCX/PDF. |
| `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` | Procedimiento reproducible para diagramas, DOCX/PDF, APA 7, impresión, exposición y contingencia | **Actualizada a `v4.2` (`v3.2` / mesa `11/12/2026`)**: 30 figuras (`12` Mermaid `3x` + `6` `.drawio` `DF-04` + `1` infografía 300 DPI + `11` capturas reales incl. `mockup-05b-cv-ats-ejemplo.png`), 38 referencias, toolchain `scripts/docs-build/` y Constitución `v2.1.0`. | Ajustar solo si cambia una condición de cátedra/imprenta. |
| `docs/entrega_final/EXPORT_CHECKLIST.md` | Inventario y control de procedencia del paquete de entrega académica, hashes y preflight APA 7 / A4 | **Actualizado a `v3.2` (`2026-12-07`)**: registra las huellas SHA-256 vigentes en disco de `v3_OFICIAL.{docx,pdf,provenance.json}` (`84` págs.), `OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf`, `OneITB23-Paquete-maestro.pdf` (`8602A273...`) y estado honesto del acta visual `MOD-06` (`v3.0` cerrada / delta `v3.2` pendiente). | Completar acta visual delta `v3.2` antes de `LG-01` y marcar `DF-08`/`LG-01..05`. |
| Copia de maquetación (`DOCUMENTO_MAQUETACION.md`) | Copia de trabajo transitoria generada desde el documento base para resolución de `FIGURE_SLOT` e inyección Pandoc | **Artefacto efímero de compilación (`v3.2`, 30 figuras)**: generado determinísticamente por `scripts/docs-build/build-docx.mjs`; no compite con la fuente maestra (`DF-05`). | Mantener excluido de Git; regenerar bajo demanda al compilar el DOCX definitivo. |
| DOCX APA 7 | Editable institucional con índice, estilos, tablas con bordes y figuras | **Compilado vigente `v3.2` (`DF-05`, `2026-12-03`)**: `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` (`SHA-256: 7F453146...A92A9886`, 84 págs., 30 figuras, 38 refs.; `.provenance.json` sobre `7ca8fb6` con `WorkingTreeClean: false` antes de `882a797`). | Entregable editable vigente (`v3.0` 73 págs. y `v2_OFICIAL_IMPRENTA` 63 págs. son antecedentes históricos). |
| PDF definitivo | Copia digital e insumo de impresión | **Compilado vigente `v3.2` (`DF-06`, `2026-12-03`)**: `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` (`SHA-256: C0E19A7C...51E5C689B`, 84 págs.; acta visual previa `MOD-06` certificó `73/73` págs. de `v3.0`; delta visual `v3.2` marcado pendiente en `.provenance.json`). | Completar inspección visual delta `v3.2` antes de muestra impresa (`LG-01`). |
| Presentación PPTX/PDF y Paquete Maestro | Exposición ante la mesa y guion/Q&A impreso | **Vigente (`DF-07`/`MOD-07`)**: `OneITB23-Defensa.pptx` (`6561C7B2...`), `OneITB23-Diapositivas.pdf` (`D1992272...`, `14/14` PASS) y `OneITB23-Paquete-maestro.pdf` (recompilado `03/12` con portada `v3.2` y mesa `11/12/2026`, `SHA-256: 8602A273...`) alineados a `837` core + `11/11` SQL y Constitución `v2.1.0`. | Conservar huellas verificadas; revisar saludo horario turno noche antes de la exposición. |
| Guion, banco de preguntas y simulacro tribunal | Texto cronometrado, contingencias, 20 Q&A y 10 preguntas nuevas explicadas desde cero | **Material de DF-08 actualizado (`2026-12-08`):** 23 bloques (23 min) y 20 Q&A en `defense-content.json` y `OneITB23-Paquete-maestro.pdf`, más `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md` con citas de líneas reconciliadas tras `Specs 230–242` y referencia a Constitución `v2.2.0`. | Restan los dos ensayos cronometrados presenciales con el expositor (`22–25 min`). |
| Copia física | Entrega para la mesa | **Pendiente (`LG-01`)** | Una copia preferentemente a color, anillada o encuadernada tras muestra de 2 páginas. |

#### Inventario de defensa DF-07 y DF-08 (reconciliado `2026-12-07`)

Directorio local: `docs/academic/defense/`. El material de diapositivas
(`OneITB23-Defensa.pptx` y `OneITB23-Diapositivas.pdf`, `2026-12-02`), el dossier compilado
(`OneITB23-Paquete-maestro.pdf`, recompilado `2026-12-03` con portada `v3.2` y mesa `11/12/2026`),
el simulacro adicional (`SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`) y la fuente estructurada
(`defense-content.json`) reflejan la línea base de **837 pruebas automáticas core**
(`420` Vitest en `72` suites + `417` xUnit Release), **11/11** pruebas opt-in `GOB12SqlConcurrency`,
**39 entidades / 67 FKs / 38 migraciones** y la **Constitución `v2.1.0`**.

| Archivo | Disponibilidad | SHA-256 del ejemplar local verificado |
| --- | --- | --- |
| `OneITB23-Defensa.pptx` | Entrega local, ignorada por Git (`14` slides, notas + 5 KPIs sincronizados `837` core) | `6561C7B26F95C67DA8A502A5C74531E8385C83F8B3FF7983ECAC07A2F8D57425` |
| `OneITB23-Diapositivas.pdf` | Entrega local, ignorada por Git (`14/14` + delta S11 `417/417`, `0` bloq.) | `D19922722C38F3AC320B21E7C6225BA7C96FFE2D75A6BAAF5B025A8D41949D85` |
| `OneITB23-Paquete-maestro.pdf` | Entrega local, ignorada por Git (recompilado `2026-12-03` con portada `v3.2` y mesa `11/12/2026`) | `8602A273637BD039E5B74FE0351DD0A760D176F4B95E5D84B7EFB384B294702D` |
| `defense-content.json` | Fuente versionada en Git (`837` core + `11/11` SQL) | `F476A48D640B44867B56EFB592AE2C9709DD9D645338B74405130E04FAE314CA` |

En otra máquina, recuperar los tres binarios de la copia de entrega de Local AGY,
colocarlos en ese directorio y contrastar sus huellas con `Get-FileHash -Algorithm SHA256`.
Un clon de Git contiene la fuente JSON; los binarios se distribuyen por separado.

El Manual de Usuario permanece integrado en la sección 6 de la memoria y, según la
confirmación del presidente de mesa, no se entrega como documento separado.

---

## 5. Documentación derivada, complementaria y local

### 5.1 Resúmenes académicos derivados

| Documento | Función | Estado y regla de uso |
|---|---|---|
| `docs/academic/01-project-overview.md` | Síntesis ejecutiva de organización, problema, actores, alcance, arquitectura, seguridad, estado y límites | **Derivado normalizado (07/12/2026)**: distingue 46 `[V]`/71 `[I]`, línea base core certificada de `837/837` pruebas (`417` backend + `420` frontend en `72` suites) + `11/11` SQL, `38` migraciones sin drift, Constitución `v2.1.0` y mesa oficial `11/12/2026` | Mantener sincronizado después de cambios en scope, arquitectura, Roadmap, auditoría o memoria |
| `docs/academic/02-software-requirements.md` | Especificación académica con actores, permisos, requisitos, reglas, calidad, integraciones y aceptación | **Derivado normalizado**: 48 RF, 12 BR y 12 RNF con correspondencia exacta al contrato canónico; brechas y gates explícitos | Mantener sincronizado después de modificar `scope-and-requirements.md` o aceptar/remediar gaps |
| `docs/academic/03-use-cases.md` | Catálogo de casos de uso con actores, condiciones, flujos, alternativas y trazabilidad RF-CU | **Derivado normalizado**: 26 CU únicos y cobertura exacta de los 48 RF; brechas insertadas en los flujos afectados | Mantener sincronizado después de cambios de permisos, requisitos o aceptación de gaps |
| `docs/academic/04-design-diagrams.md` | Paquete de contexto, componentes, DER, secuencias, realtime, despliegue y operación | **Derivado normalizado y auditado**: 13 Mermaid auditados estáticamente contra entidades EF, modelo snapshot, configuración, Compose y scripts; cobertura de **39 `DbSet`s (39 tablas y 67 FK)** contrastada contra `OneItbContext.cs` y matriz `MOD-03`; recomendaciones A4 incluidas | Revisar visualmente los SVG/PNG y mantener alineado con vistas `DF-04` (`07a`–`07c`) |

Estos cuatro documentos son útiles para exposición y consulta rápida, pero duplican
parcialmente la memoria. Se conservarán solo si, después de su auditoría, aportan una
vista resumida claramente identificada y de mantenimiento razonable.

### 5.2 Paquetes para agentes y tooling

| Recurso | Función | Política |
|---|---|---|
| `core-web/` | Contexto compacto para Gemini u otra IA externa | **Derivado sincronizado al 2026-12-02**: actualizado con línea base `837/837` core (`417` xUnit + `420` Vitest) + `11/11` SQL + smoke HTTP `6/6`, `39` DbSets / `67` FKs / `38` migraciones, Constitución `v2.1.0` (3 Pools) y 6 brechas `GAP-*` (previo a `v3.2` `84` págs. e instalador `e3d1421`). | Regenerar si se vuelve a subir como contexto externo para incluir `v3.2` e instalador Windows |
| `scripts/Instalar-OneITB23.cmd`, `setup-workstation.ps1`, `start-workstation.ps1`, `Preparar-Kit-Offline.cmd`, `prepare-offline-kit.ps1`, `scripts/workstation-setup/*` | Instalador guiado y empaquetador de kit offline para Windows (`7ca8fb6`, `e3d1421`) | **Herramienta operativa versionada (`2026-12-07`)**: auditoría inicial en `ratificaciones/AUDITORIA_INSTALADOR_WORKSTATION_2026-12-02.md` y arranque verificado en Dell (`DEVELOPMENT_LOG.md`). | Mantener documentado en `RUNBOOK_DEV.md` y `README.md` |
| `.specify/`, `.agents/`, `AGENTS.md`, `GUIA_SPECKIT.md`, `specs/` | Constitución, templates, flujo Speckit, instrucciones de agentes y preflight certificador | **Gobernanza y herramientas versionadas**: Constitución `v2.2.0` (enmienda `GOB-20261208-04` ratificada en `R3` por `Pool A · 6.2 Astra`, agregando Principio XI de Claridad del flujo, ordenamiento seguro `L`/`T` y minuta automática obligatoria en `DEVELOPMENT_LOG.md` sobre base `v2.1.0` §X 3-Pools), preflight parametrizado (`837/837` core verificados en `release/2026-11-19-etapa-final-code-freeze`) y specs activas/históricas | Versionados en Git para asegurar paridad de tooling; los estados locales de agentes y perfiles efímeros se excluyen en `.gitignore` |
| Plantilla DOCX y programa de la materia en raíz | Fuentes institucionales de entrada | Conservar como referencia local; no tratarlos como documentación técnica del sistema |
| Scripts de secretos y archivos `.env` locales | Configuración privada | Deben permanecer ignorados, sin valores reales en documentación ni commits |

### 5.3 Política de Enlaces y Resolución del Hallazgo ORG-11

1. **Documentación Activa y Canónica:** Todo enlace entre documentos debe utilizar rutas relativas portables (ej. `[ROADMAP.md](../project_docs/ROADMAP.md)`). Queda prohibido el uso de URIs con esquema absoluto `file:///` en la documentación operativa.
2. **Tratamiento de Enlaces en Evidencias Históricas:** La auditoría de organización detectó 44 enlaces con esquema `file:///f:/React/OneITB23/...` ubicados en `docs/audit/evidencias/CF05_REALTIME_TRACE.md`, `docs/audit/full_audit/MASTER_AUDIT_REPORT.md` y `docs/audit/full_audit/MASTER_AUDIT_REPORT_V2.md`. Estos enlaces corresponden a inspectores automáticos forenses que capturaron la ruta absoluta de la estación de trabajo durante la auditoría. Conforme al principio de inmutabilidad de la Clase 2, estos documentos no se reescriben retroactivamente, manteniendo la integridad del acta original sin catalogarlos como enlaces rotos operativos.

---

## 6. Estado operativo y brechas vigentes

### 6.1 Baseline técnico documentado

- Línea base core certificada vigente sobre árbol limpio (`305fe2b`, archivada en `55156ca`): backend **417/417** xUnit Release y frontend **420/420** Vitest en 72 suites (**837/837** core, `oxlint 0/0`) mediante preflight oficial conjunto (`evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json` con `Certified: true`), con builds, EF (39 `DbSet`s / 67 FKs / 38 migraciones sin drift) y `git diff --check` en PASS; más **11/11** pruebas opt-in de concurrencia SQL sobre el mismo SHA (`evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md`). *(Antecedentes previos: `829` en `1b92b58`, `816` en `19/11`, `803` en `6cd5295` y `785` en `v1.0.0-rc`.)*
- Tag histórico `v1.0.0-rc` registrado sobre `d806822` (candidato inmutable `37ed360`, 785 pruebas core) y verificado en remoto `origin` (objeto `9faddd9`).
- Base local canónica: SQL Server 2022 en Docker con SQL Auth y secretos fuera de Git.
- No quedan hallazgos Críticos/Altos de Specs 186-193 en condición vulnerable original.
- El schema actual contiene **47 resolvers mutacionales**: seis públicos controlados y 41
  autorizados declarativamente.
- Spec 201 cerró `GAP-AUTH-01`, `GAP-AUTH-02` mediante política equivalente por carrera,
  `GAP-PRIV-01`, la configuración rastreada de `GAP-INFRA-01` y `QA-UI-001`.
- `GAP-FILE-01` permanece aceptado únicamente para demo controlada; `GAP-OPS-01` cuenta
  con correlation ID, logs y probes live/ready, pero la plataforma central sigue bloqueada
  por el ambiente de destino.

### 6.2 Cierre técnico de Release Candidate (`CF-01`–`CF-06`, cerrado)

| Bloque | Estado | Trabajo pendiente | Estimación canónica |
|---|---|---|---:|
| `CF-01` a `CF-06` | `[x] [V]` | Completados al 100%: integración Git, higiene, suites core (785/785 PASS), SQL concurrente (11/11 PASS), validación local infra/base demo (scripts oficiales PASS con exit code 0), preflight certificado, seis roles (30 PASS / 1 Obs en CF-04), validación realtime multi-sesión con traza saneada (CF-05) y manifiesto oficial congelado | Ejecutado y certificado sobre SHA `37ed360` |
| Riesgos manuales `RR-04`, `RR-05` y `RR-10` | `[x] [V]` | Moderador visual, WebSocket aislado y preflight vinculado a SHA | Cerrados en `CF-03`/`CF-04`/`CF-05` (`RR-06` B2B permanece `[I]`) |
| Evidencia final | `[x] [V]` | Registrar fecha, SHA, comandos, métricas, capturas y desviaciones | Consolidada en `CANDIDATE_MANIFEST_RC.md` |

### 6.3 Producción documental y logística

| Bloque | Estado | Trabajo pendiente | Estimación canónica |
|---|---|---|---:|
| `DF-01` a `DF-07` | `[x] [V]` | Memoria `v3.2` (`84` págs., `30` figs., `38` refs., pendiente acta visual delta `MOD-06`), PPTX/Diapositivas (`14/14`) y Paquete Maestro (`03/12`) generados | Revisar delta visual `v3.2` antes de `LG-01` |
| `DF-08` | `[ ] [P]` | Guion, 20 Q&A y `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md` listos; faltan dos ensayos cronometrados (22–25 min) | 1–2 h |
| `LG-01` a `LG-05` | `[ ] [P]` | Impresión color (`v3.2`), notebook Dell/HDMI, pendrive + kit offline, snapshot y llegada anticipada (mesa `11/12/2026 18:00–22:00`) | ~3–4,5 h (sin plazo de imprenta) |

### 6.4 Gates externos y evolución

- `PR-01` a `PR-03`: SMTP, Redis administrado y Cloudinary reales.
- `PR-04`: el acceso Microsoft Entra real ya alcanzó onboarding/muro; restan
  cancelación/error, logout y aislamiento con una segunda cuenta organizacional.
- `PR-05`: benchmark BCrypt sobre hardware objetivo — **cerrado `[x] [V]`** (`PASS_SCREENING`, costo 12 p50=242 ms en hardware de defensa).
- `PR-06`: alertas y política de fallos persistentes de I/O.
- `PR-07`: antivirus/CDR para uploads.
- React Router 6.30.4 conserva advisories moderados aceptados; 7.x se reevaluará fuera
  del Code Freeze.
- Azure y aplicación móvil son evolución postdefensa, no deuda del core académico.

Estos gates representan **17-37 horas técnicas**, sin contar aprobación, compras o
provisionamiento. No bloquean la defensa controlada, pero sí una afirmación de producción
pública completamente aceptada.

---

## 7. Catálogo cronológico de evidencia

La tabla conserva los resultados registrados por cada spec. Sus métricas pertenecen al
corte indicado y pueden haber sido ampliadas por specs posteriores. Para conocer el
estado actual prevalecen las secciones 3 y 6, el roadmap y el informe final de auditoría.

| Spec | Estado verificable |
|---|---|
| `specs/204-student-enrollment-onboarding` | **Implementada `[I]`**: confirmación única para Estudiantes, reconciliación de múltiples vínculos, enforcement en servicio/registro/perfil/legacy y puerto ITB/SIU manual fail-closed. Backend 210/210, frontend 172/172, builds y schema PASS, EF sin drift. Navegador confirmó un Estudiante persistido con una sola carrera en feed/perfil/editor; resta ejecutar el ciclo cero/múltiples -> cancelar -> confirmar -> relogin para `[V]` |
| `specs/205-profile-hydration-avatar-storage` | **Implementada `[I]`**: hidratación exclusiva desde `me` coincidente, skeleton integral, protección de borradores, upload cancelable, preservación de avatar y confirmación por refetch. Backend 216/216, frontend 186/186 y builds PASS. El navegador no reprodujo el flash de nombre/selección provisional; upload-refresh, sesión A -> B y Cloudinary real permanecen como gates separados |
| `specs/206-adaptive-navigation-brand-lockup` | **Implementada `[I]`**: descriptores por rol, overflow medido por ancho real, conservación de badges/estado, cierre accesible y lockup atómico sin bloom. Focalizadas 27/27, frontend 205/205 y Vite PASS. Matriz real Anonymous/Student/Employer/Admin en 320-1440 px sin overflow y ruta Admin desde menú PASS; restan teclado, zoom y reduced-motion para `[V]` |
| `specs/207-local-visual-assets-resilience` | **Implementada `[I]`**: Google Fonts/cdnjs y avatares remotos retirados, Font Awesome local validado contra metadata, stack de sistema, metadata española y favicon OneITB. Build sin referencias visuales externas y rutas reales legibles en light/dark a 320-1440 px; preimpresión CV compartida PASS. Restan red bloqueada y diálogo nativo de impresión/PDF para `[V]` |
| `specs/208-ats-friendly-cv-export` | **Implementada `[I]`**: `/profile` y `/profile/edit` comparten un único documento semántico de una columna e impresión aislada con `react-to-print`; se retiraron altura fija, overflow oculto, paginación DOM simulada y componentes duplicados. Analizador Poppler acotado y sin persistencia de PII. Focalizadas 23/23, frontend 217/217 y Vite 559 módulos PASS. Browser Estudiante confirmó paridad, estructura lineal, consola limpia y ausencia de overflow entre 320-1440 px; PDF nativo de dos páginas/extracción siguen bloqueados por diálogo y herramientas faltantes, por lo que no corresponde `[V]` |
| `specs/210-brand-lockup-theme-contract` | **Implementada `[I]`**: lockup definitivo isotipo `O` + `neITB`, nombre accesible OneITB y asset sin filtros; preferencia persistida separada de overrides visuales apilables. Onboarding fuerza claro sin alterar `oneitb-theme` y restaura el tema al salir. Focalizadas 20/20, frontend 223/223 y Vite 559 módulos PASS; matriz visual 320-1440 px pendiente para `[V]` |
| `specs/211-local-icon-font-integrity` | **Verificada `[V]`**: copia Font Awesome 6.1.2 retirada y reemplazada por paquete oficial 6.7.2 exacto con integridad SHA-512, licencia y guard de CSS/metadata/WOFF2/iconos. Focalizadas 6/6, frontend 224/224 y Vite 559 módulos PASS. Firefox nativo sobre `2f20bce` registró el WOFF2 local, renderizó la landing y no emitió `download failed`, `glyf bbox` ni errores Font Awesome; inspección independiente confirmó iconos y consola limpia |
| `specs/212-theme-logo-asset-contract` | **Implementada `[I]`**: Header solo con `only-logo` en ambos temas; superficies completas con `logo-oneitb` claro y `logo-oneitb-dark-mode` oscuro mediante `effectiveTheme`, sin filtros ni wordmark DOM. Focalizadas 9/9, frontend 225/225, Vite 560 módulos PASS y Home claro inspeccionado; matriz dark/light responsive pendiente |
| `specs/213-runtime-contract-entra-transition` | **Implementada `[I]`**: build header no sensible, preflight finito de schema/corte y barrera de redirect con fases MSAL/intercambio/commit/error. Backend 216/216, frontend 232/232, builds limpios y contrato Release PASS; éxito/cancelación/logout Microsoft real posteriores al cambio pendientes para `[V]` |
| `specs/214-authoritative-student-enrollment` | **Implementada `[I]`**: reemplazo compartido de carrera, confirmación en onboarding/perfil, invalidación académica acotada y provider `SelfDeclared` no autoritativo. Backend 218/218, frontend 237/237, builds limpios y EF sin drift; recorrido manual completo pendiente para `[V]` |
| `specs/215-profile-storage-hydration-resilience` | **Implementada `[I]`**: provider explícito Local/Cloudinary, Production fail-closed, timeout/cancelación, 503 correlacionado, limpieza de parciales e hidratación completa. Backend 230/230, frontend 240/240, builds, Compose y EF sin drift PASS; browser local y Cloudinary real pendientes |
| `specs/216-feed-pagination-observability` | **Implementada `[I]`**: hook canónico, doble-click guard, Strict Mode, deduplicación, filtros aislados, error recuperable y fin explícito. Backend 234/234, frontend 249/249 y builds PASS; browser con dataset >15 pendiente |
| `specs/217-institutional-landing-theme-polish` | **Implementada `[I]`**: transición React/CSS de 1300 ms con fallbacks accesibles, narrativa institucional trazable y tres enlaces externos seguros. Frontend 251/251, focalizadas 17/17, Vite PASS y Home claro 320/768/1440 sin overflow, headings truncados ni ruido de consola; pasada perceptual dark/reduced-motion pendiente |
| `specs/218-candidate-freeze-predefense-gate` | **Cerrada históricamente `[x] [V]` (supersedida por Spec 220 / `CF-01`–`CF-06`)**: formalizó el contrato same-SHA y ejecutó el primer preflight conjunto 234/252 (08/08/2026). Las compuertas `CF-03` a `CF-06` y el tag `v1.0.0-rc` quedaron cerrados posteriormente bajo `specs/220-core-closure-and-application-hardening` (`CANDIDATE_MANIFEST_RC.md`) |
| `specs/203-microsoft-session-commit-stabilization` | Limpieza diferenciada por proveedor, commit observado, purga de sesiones parciales, operaciones públicas fuera de la expiración global, recuperación acotada si MSAL restaura Login y timeout cancelable de backend. QA HIGH PASS, callback 11/11, frontend 163/163 y Vite sin errores; acceso institucional real aceptado hasta onboarding/muro, con logout/segunda cuenta pendientes |
| `specs/202-entra-redirect-acceptance` | `AADSTS50011` acotado a App Registration; callback local/configuración backend verificados sin exponer valores, HTTP restringido a loopback y casos de URI inseguros cubiertos. QA HIGH PASS, Entra focalizadas 46/46, frontend 151/151 y Vite 862 ms; aceptación Microsoft 365 real continúa bloqueada hasta el smoke de tenant |
| `specs/201-final-audit-closure` | Registro Student-only con dominio/anti-enumeración/limiter, Profesor acotado por carrera, privacidad sin Follow, SQL productivo sin trust bypass predeterminado y probes live/ready. Backend 198/198, frontend 144/144, builds y EF PASS en worktree; SHA, DOCX/PDF y diagramas siguen como gates separados |
| `specs/200-microsoft-entra-redirect-auth` | Popup eliminado; `loginRedirect`, callback aislado, selección de cuenta fail-closed, adquisición silenciosa del scope API, canje GraphQL idempotente y destino interno sanitizado implementados. Speckit QA PASS, focalizadas 41/41, frontend 144/144 y Vite 1,69 s; App Registration y aceptación Microsoft 365 real pendientes |
| `specs/199-ux-b2b-and-academic-onboarding` | Configuracion Entra centralizada con `common`, client ID canonico y alias temporal; CTA empresarial responsive; guard previo al layout y seleccion academica persistida/refetch para Estudiantes sin carreras. Speckit QA PASS, tests focalizados 34/34, frontend 118/118 y build Vite 686 ms; regresion visual y tenant real pendientes |
| `specs/198-employer-onboarding-workflow` | Onboarding B2B implementado: solicitud publica anti-enumeracion con honeypot temprano y limiter HMAC; aprobacion Admin serializable e idempotente; rol `Empleador` fijo; auditoria sanitizada; Outbox con lease/reintentos y Magic Link generico. Backend 183/183, frontend 85/85, builds limpios, migracion aplicada sin drift y entrega `.eml` local `Delivered`; regresion visual publica/Admin pendiente por decision del usuario |
| `specs/197-microsoft-entra-sso` | Base Microsoft Entra implementada con MSAL PKCE, validacion backend completa, identidad externa unica, provisioning sin privilegios, auditoria/rate limit y limpieza de sesion; Spec 199 amplio la autoridad a `common` con validacion tenant-specific. Backend 174/174, frontend 82/82, builds limpios, 33 migraciones sin drift y schema runtime 43 mutaciones con rechazo `ENTRA_NOT_CONFIGURED`; aceptacion real permanece `[B]` |
| `specs/196-demo-database-rebaseline` | Base Docker local respaldada y reconstruida desde 32 migraciones; dos seeds con inventario identico, integridad SQL en cero y login de los seis roles. Smokes de feed, academico, mensajeria, notificaciones, empleos, administracion, moderacion y upload PASS. Backend 153/153, frontend 80/80, builds limpios y EF sin drift |
| `Hotfix transport local 2026-07-29` | Vite proxy same-origin verificado para GraphQL HTTP, WebSocket, REST y uploads; login real de `Empleador` por `http://localhost:5173/graphql` PASS; frontend 80/80 y build Vite PASS. El secreto demo permanece fuera del repo |
| `specs/195-local-infrastructure-and-moderator-acceptance` | Moderador canonico/idempotente y JWT/limites cubiertos; Redis cross-provider y aislamiento de topic verificados; tres escenarios SMTP capturados en Mailpit; backend 152/152, frontend 79/79, builds y EF PASS; cleanup de contenedores/puertos y preservacion SQL comprobados. Proveedores publicos y WebSocket de red siguen `[B]` |
| `specs/194-final-operational-acceptance` | Aceptacion local cerrada: backend 147/147, frontend 79/79, builds Release/Vite, EF sin drift, Compose y diff-check PASS. Runtime ya ejecutado para uploads, paginacion, silenciamiento y Magic Link; navegador limpio con Estudiante, Profesor, Egresado, Administrador y Empleador, incluido A -> logout -> B. Moderator, dos sesiones realtime y SMTP/Redis/Cloudinary reales quedan `[B]` por ambiente/configuracion |
| `specs/193-social-bootstrap-hardening` | Verificada localmente: `MutedUntil` bloquea like/unlike con cero delta de reaccion/notificacion; Apollo y providers permanecen bajo frontera global. Backend 147/147, frontend 79/79 y navegador sin errores propios |
| `specs/192-credential-crypto-hardening` | Verificada localmente: respuesta Magic Link generica, digest SHA-256, pickup, consumo unico/replay y limpieza de credencial ejecutados; BCrypt central y JWT externalizado cubiertos. SMTP real permanece `[B]` |
| `specs/191-query-pagination-hardening` | Verificada localmente: contrato social acotado, orden/deduplicacion/next page/filtro de autor y paginacion academica con autorizacion ejecutados; cancelacion mantiene cobertura sin escritura |
| `specs/190-upload-magiclink-hardening` | Verificada localmente: PDF valido aceptado, ejecutable renombrado y PDF truncado rechazados; limites Magic Link y recuperacion cuentan con evidencia previa. Redis distribuido permanece `[B]` |
| `specs/186-189` | Cierre de seguridad verificado: JWT central y Magic Link atomico; cancelacion end-to-end con guard automatizado; frontera de sesion Apollo/React/WebSocket; la matriz del corte cubria 42 mutaciones. Backend 82/82, frontend 54/54, builds PASS, EF sin drift, GraphQL runtime y browser smoke PASS. El schema crecio posteriormente a 47 resolvers, todos cubiertos por la matriz vigente |
| `specs/185-media-notification-polish/` | Media Grid orientado por dimensiones, dos YouTube con limite UI/backend, PDF con primera hoja y pie de acciones, logo/nombres legibles en dark, transicion de tema accesible, textura global visible, preferencias en portal y badge estrictamente no leido. Backend 65/65, frontend 49/49, builds PASS, Vite 858 ms en el gate final, EF sin drift, npm audit 0 vulnerabilidades y runtime GraphQL HTTP 200; regresion visual manual pendiente |
| `specs/184-qa-master-polish-and-layout/` | Header auto-hide defensivo, Footer unificado, textura global, dark mode suavizado, compositor acotado, mosaico mixto con portada/YouTube/overflow, menciones respaldadas por identidad, preferencias en drawer y deep-link laboral exacto. Backend 63/63, frontend 39/39, builds PASS, Vite 1.19 s, npm audit 0 vulnerabilidades y schema GraphQL runtime HTTP 200; regresion visual manual pendiente |
| `specs/183-premium-branding-landing/` | Identidad final normalizada en cuatro assets canonicos, Header con isotipo aprobado y landing institucional unica Clean Tech/Tech Noir. Spotlight usa RAF sin re-render, reveals respetan reduced-motion y limpian observers; los PNG de fondo de 4.47/5.12 MB quedan fuera del bundle. Frontend 31/31, Vite build PASS en 941 ms, npm audit 0 vulnerabilidades y diff-check PASS; aprobacion visual responsive/manual pendiente |
| `specs/182-qa-session4-feed-hierarchy-and-media-grid/` | Mosaico acotado 4/3, portada PDF por worker local diferido, respuestas dirigidas sin tercer nivel, deep-link exacto con highlight, widget no leido independiente y follow/unfollow explicito. Migracion aplicada a Docker SQL, EF sin drift, tests backend 62/62, frontend 25/25, Vite build PASS, npm audit 0 vulnerabilidades y smoke GraphQL autenticado PASS; regresion visual manual pendiente |
| `specs/181-qa-session3-media-moderation/` | Portada multimedia y carrusel, PDF por Blob URL, reemplazo de adjuntos, texto expandible, reaccion unificada, nesting maximo de dos niveles, edicion exclusiva del autor, ocultamiento moderado auditado, badges de chat, recordatorio idempotente con reintentos de concurrencia y preferencias separadas. Migracion aplicada a Docker SQL, EF sin drift, backend build con 0 warnings/0 errores y tests 55/55, frontend tests 18/18 y Vite build PASS; schema/runtime HTTP 200. La regresion visual autenticada final queda explicitamente pendiente |
| `specs/180-final-release-candidate-audit/` | Auditoria Release Candidate ejecutada: Git hygiene revisado, builds/tests backend y frontend PASS, EF sin drift, runtime GraphQL HTTP 200 contra Docker SQL y contratos criticos auditados. Se corrigio idempotencia del `EnterpriseDemoSeeder` para `JobApplications` ya existentes por `Id` y por par `JobOfferId + ApplicantId`, evitando fallos de arranque sobre bases demo previamente pobladas |
| `specs/179-social-polish-quick-wins/` | Quick wins del muro implementados: enlace copiable por publicacion con deep-link estable, drag-and-drop de adjuntos reutilizando validaciones existentes, restauracion de foco en visores/listado de reacciones, guard contra cargas duplicadas y fallback de preview de enlaces rotos. Frontend tests PASS 12/12 y Vite build PASS |
| `specs/178-qa-session2-social-core-fixes/` | Nucleo social estabilizado: scoping de materias backend/UI, `SocialAttachment`, `CommentReaction`, adjuntos multiples con nombre original, galeria multimedia no excluyente, visores, autofocus, listado paginado de likes, notificaciones agrupadas con deep-link, footer y retiro del compositor legacy del sidebar. Migracion aplicada a Docker SQL, EF sin cambios pendientes, backend build PASS, tests 47/47, frontend tests 6/6, build Vite PASS y smoke GraphQL autenticado PASS. Browser QA fue parcial: detecto el sidebar duplicado y motivo el fix; la recarga post-fix quedo bloqueada por politica de URL de la herramienta |
| `specs/175-privacy-controls-and-smoke-tests/` | Controles de privacidad implementados: `User.IsPublicProfile`, migracion `AddUserProfilePrivacy`, `toggleProfilePrivacy`, masking backend-side en `publicProfile`/`searchPublicProfiles`, switch en `/profile/edit` con toast local, badges de perfil privado en busqueda, y `testSmtpConnection` admin-only con errores controlados. Backend build PASS, backend tests 39/39, frontend build PASS, EF sin cambios pendientes y diff-check PASS; smoke runtime temporal bloqueado por revisor automatico del entorno Codex al iniciar proceso persistente |
| `docs/` audit 2026-07-08 | Registro historico de la normalizacion institucional. La configuracion de correo opcional documentada en ese corte fue reemplazada por la politica Production/pickup de Spec 192 |
| `specs/174-ux-alignment-and-smtp/` | Registro historico del primer adaptador SMTP y terminologia laboral. Su fallback de consola fue retirado por Spec 192; actualmente Production exige SMTP y Development usa pickup `.eml` ignorado |
| `specs/173-enterprise-jobs-ats-seeder-qa/` | Modulo de empleos y Gestor de Postulaciones implementado end-to-end: `JobOffer`, `JobApplication`, FKs restrictivas, indice unico por oferta/postulante, migraciones `AddJobOffers` y `AddJobApplications`, `jobOffers`, `myJobOffers`, `createJobOffer`, `applyToJob`, `updateApplicationStatus`, `jobOfferCreated`, `/empleos`, `/empleos/mis-ofertas`, badge realtime en Nav y seeder enterprise con postulaciones. Backend build PASS, EF sin cambios pendientes, backend tests 38/38 y frontend build PASS; Vitest bloqueado por EPERM en cache temporal de `node_modules/.vite-temp` y smoke runtime bloqueado por restriccion del entorno Codex al iniciar proceso temporal |
| `specs/171-production-security-and-seeding/` | Hardening final de seguridad/backend: profundidad maxima GraphQL configurable, paging global, lockout persistente por cuenta, migracion `AddAccountLockout`, seeding demo/productivo configurable sin reset de passwords existentes, backend build PASS, backend tests 38/38, EF sin cambios pendientes y compose productivo validado con `ONEITB_SEED_DEMO_PASSWORD` efimero |
| `specs/170-cloud-devops-scalability/` | Preparación cloud/devops histórica: Dockerfiles multi-stage API/Web, Compose SQL/Redis/API/Nginx, Pub/Sub condicional, rate limiting, security headers y healthcheck. Su fallback Cloudinary original fue reemplazado por el provider explícito fail-closed de Spec 215 |
| `specs/169-final-qa-and-hardening/` | Code Freeze hardening: `GraphQLErrorFilter` para sanitizar errores inesperados, `GlobalErrorBoundary` institucional, baseline Vitest/Testing Library para `CertificateExport` (3/3), baseline de integracion GraphQL con executor real HotChocolate + EF Core InMemory, workflow CI ejecuta tests frontend, backend tests 35/35, frontend build PASS; `npm audit --omit=dev` bloqueado por endpoint npm |
| `specs/168-wow-production-polish/` | Registro historico del over-delivery: `AuditLog`, constancias, credenciales y toasts verificados. Su plan Google SSO fue reemplazado por Microsoft Entra en Spec 197 |
| `specs/167-production-readiness-hardening/` | Hardening de produccion: middleware de correlation id, logging estructurado de metodo/path/status/duracion, metricas GraphQL sociales con DataLoaders para evitar N+1, smoke runtime GraphQL HTTP 200 con `X-Correlation-ID`, metric smoke admin y backend tests 34/34; build host PASS con cache NuGet local y warnings `NU1900` por metadata de vulnerabilidades inaccesible |
| `specs/166-roadmap-quality-closure/` | Cierre de calidad roadmap/docs: tests backend de auth/feed agregados y pasando 34/34, bug de login con usuario inactivo corregido, busqueda social normalizada, workflow `quality-gates.yml` agregado, workflows Azure actualizados a .NET/actions vigentes, README/project_docs/academic/runbook alineados; build frontend y `git diff --check` verificados, build final del host .NET bloqueado por NuGet/red tras intento de EF restore |
| `specs/165-academic-hub-hardening/` | Cierre de brechas de Specs 163/164: upload academico convertido a modal, busqueda local instantanea por titulo, mutaciones de recursos con Apollo cache update, alias GraphQL `resourcesBySubject`, feed social con `AsSplitQuery` y respuestas anidadas; tests backend 16/16, backend Release, frontend build, schema smoke y `git diff --check` verificados |
| `specs/164-academic-hub-resources/` | Hub academico de recursos implementado: `AcademicResource` agrega categoria/version, filtros GraphQL por materia/busqueda/categoria, `uploadAcademicResource`, `deleteResource` soft-delete, UI `/academic` con sidebar/filtros/grid/upload y migracion `AddAcademicResourceCategoryVersion`; tests backend 16/16, backend Release, frontend build, migracion aplicada y schema GraphQL temporal validados |
| `specs/163-zero-debt-audit/` | Deuda tecnica acotada: Apollo agrega key policies para entidades principales y cache scope de `academicResources`, el servicio academico usa graph loading explicito con `AsSplitQuery`, Vite conserva vendor split y no se eliminaron dependencias sin evidencia fuerte; builds backend/frontend verificados |
| `specs/162-session-boundary-header-fix/` | Bleed de sesion en Header corregido: `/logout` usa `AuthContext.logout()`, login/logout limpian Apollo en frontera de sesion, `Query.me` y notificaciones tienen policies de reemplazo, y Header/GlobalSearch/Profile Edit ignoran `me` si no coincide con `auth.id`; build frontend y checks estaticos verificados, QA manual usuario A -> usuario B pendiente |
| `specs/161-session-cache-search-avatar-hardening/` | Session bleed mitigado con `clearStore()` en logout/expiracion, Apollo type policies para feed/mensajes, busqueda de perfiles por email, registro institucional/copy de contrasena y export de avatar 1:1 con preview; builds backend/frontend verificados, smoke GraphQL bloqueado por certificado HTTPS dev local ausente/vencido |
| `specs/160-registration-avatar-chat-search-hardening/` | Registro con rol/carreras, retencion de avatar, canvas clamp, chat con avatares/no leidos/sin presencia falsa y filtros inteligentes implementados; builds backend/frontend verificados, runtime/browser QA pendiente |
| `specs/159-auth-guard-search-scope-avatar-math/` | Guardias anonimos, selector `Todas`, scoping cross-career backend, metricas de perfil acotadas, contactos de CV unificados y editor de avatar con crop cuadrado/zoom 0.1/drag-to-pan; builds backend/frontend verificados |
| `specs/158-masterization-navigation-search-cv-avatar/` | Masterizacion UX: navegacion activa estricta por ruta, notificaciones iluminadas al abrirse, busqueda global multi-filtro con materias por codigo/nombre, publicaciones por autor/comentarios con `careerIds`, resultados paginados de 15, contactos de CV semanticos y editor de avatar canvas compacto; builds backend/frontend verificados |
| `specs/157-core-ux-session-header-constraints/` | Core UX/session/header constraints: active glow por `useLocation`, logo estatico, omni-search como popover, Light Mode por defecto anonimo/no-preferencia, toggles de password y expiracion JWT interceptada; build frontend verificado |
| `specs/156-header-omni-search-print-stabilization/` | Header/omni-search/print estabilizados: logo estatico, overlay sin doble input, perfiles publicos buscables con query segura, filtros por carreras de `me`, avatar real hidratado y modal de impresion CV; builds backend/frontend verificados |
| `specs/155-ux-master-polish-grid-layout/` | UX master polish: Header reordenado con buscador expansible, active glow por ruta, perfil en grid responsivo, WhatsApp link, `/profile/edit` con Tech Noir y CV print unificado; build frontend verificado |
| `specs/154-ui-consistency-theme-polish/` | Pulido de consistencia UI: Header brand oscuro restaurado, glow homogéneo, widget de chat compacto, comentarios/academico/admin con Tech Noir y CV print limpio; build frontend verificado |
| `specs/153-tech-noir-clean-tech-theming/` | Sistema visual Clean Tech / Tech Noir implementado con ThemeContext, bootstrap anti-FOUC, selector en Header y build frontend verificado |
| `specs/152-master-quality-interconnectivity-fixes/` | Master quality fixes: rutas reales de perfil auditadas, archivo fantasma eliminado, metricas normalizadas, avatares defensivos, print A4 puro y spotlight header; builds backend/frontend verificados |
| `specs/149-cv-component-abstraction-ux-polish/` | Impresion formal del CV desde `/profile` abstraida en template reutilizable; build frontend verificado |
| `specs/148-profile-data-binding-fixes/` | Avatar persistente, carreras editables desde perfil y normalizacion de identidad verificados por migracion, build y runtime REST/GraphQL |
| `specs/151-ux-fixes-cancel-avatar-metrics-print/` | UX fixes en perfiles y avatars en el nav/header y posts |
| `specs/150-ux-print-polish/` | UX polish: Portfolio Social print:hidden, fallback imagen rota, botón cerrar comentarios, métricas '—'; build verificado |
| `specs/147-profile-cv-print-styles/` | Estilos @media print para UserProfile.tsx: header blanco, layout 1 col, botones ocultos, URLs textuales; build verificado |
| `specs/146-data-normalization/` | Normalizacion a Title Case de Nombres/CV y de Email a lower case verificada |
| `specs/146-enterprise-profile-cv-normalization/` | Perfil/CV enterprise normalizado en tablas relacionales; migracion con traslado desde JSON, builds y runtime GraphQL verificados |
| `specs/145-profile-cv-schema-normalization/` | Transicion MVP con `CvDataJson`; supersedida por spec 146 para persistencia final |
| `specs/144-profile-cv-consolidation/` | Edicion de perfil/CV consolidada sobre query `me`; build backend/frontend verificados, browser runtime pendiente |
| `specs/143-login-error-handling/` | Crash de login por `data.login` indefinido documentado y reconciliado; build frontend verificado |
| `specs/142-profile-as-cv/` | Perfil redisenado como CV institucional; build frontend verificado, browser runtime pendiente |
| `specs/141-auth-ux-fixes/` | F5 en rutas protegidas y errores de login documentados y reconciliados; builds backend/frontend verificados |
| `specs/140-nullability-strict-fix/` | Implementada; backend build limpio (0 warnings) validado sin usar supresiones `<NoWarn>` |
| `specs/139-quick-wins/` | Implementada; advertencias de compilacion frontend/backend silenciadas (Vite chunk size, CS nullability) |
| `specs/138-p2-closure-qa/` | Diagramas Mermaid academicos actualizados; xUnit/Moq para `AcademicService` y `NotificationService` pasando 12/12 |
| `specs/137-siu-notifications/` | SIU mock, upsert de notas, notificaciones persistentes, preferencias y subscription privada verificados contra Docker SQL |
| `specs/136-academic-module/` | Recursos por materia y progreso/notas implementados; runtime GraphQL contra Docker SQL verificado |
| `specs/099-social-admin-ecosystem/` | Feed social, seed y administracion verificados end-to-end |
| `specs/104-realtime-private-messaging/` | Mensajeria persistente y tiempo real verificados |
| `specs/118-end-to-end-subjects-module/` | Implementada; migracion/build verificados, runtime reciente bloqueado |
| `specs/119-superadmin-security/` | Implementada; builds verificados, runtime reciente bloqueado |
| `specs/121-file-upload-inquiries/` | Implementada; migracion/build verificados, runtime reciente bloqueado |
| `specs/122-rich-media-comment-files/` | Implementada; migracion/build/parser verificados, runtime reciente bloqueado |
| `specs/123-link-preview/` | Implementada; endpoint/build verificados, runtime reciente bloqueado |
| `specs/129-console-runtime-cleanup/` | Implementada; builds/schema/seguridad verificados, chat y preview publico pendientes en entorno normal |
| `specs/130-presentation-runtime-baseline/` | Implementada; puerto/DataProtection/CORS/media estáticos verificados, feed autenticado bloqueado por SQL SSPI y certificado HTTPS |
| `specs/131-media-embed-console-contract/` | Implementada; YouTube click-to-load y build frontend verificados, feed autenticado bloqueado por SQL SSPI y certificado HTTPS |
| `specs/132-realtime-chat-console-contract/` | Draft; consolidado posteriomente en estabilizacion general y quick-wins |
| `specs/133-media-preview-stabilization/` | Implementada; miniaturas YouTube, resolucion de imagenes upload y builds verificados |
| `specs/134-local-backend-runtime-unblock/` | Implementada; backend local, HTTPS y GraphQL smoke test verificados |
| `specs/135-core-stabilization-sprint/` | Paginacion feed, cleanup uploads, auditoria persistente y runtime local Docker SQL verificados end-to-end |

---

## 8. Política de mantenimiento documental

### 8.1 Cuándo actualizar cada fuente

| Evento | Documentos obligatorios |
|---|---|
| Feature o corrección cerrada | Spec/evidence, `DEVELOPMENT_LOG.md` y roadmap si cambia un estado contabilizado |
| Cambio de contrato o requisito | Scope, arquitectura, tests/contratos y memoria derivada |
| Cambio de modelo EF o integración | Arquitectura, runbook, migraciones y diagramas afectados |
| Nuevo hallazgo o remediación | Informe final, roadmap si genera trabajo y development log al cerrarse |
| Cambio de comandos, puertos, secretos o Docker | Runbook, `.env.example`/compose cuando corresponda y README si afecta el ingreso |
| Gate de aceptación final | Roadmap, informe final, estado documental, memoria y presentación con el mismo SHA/métricas |
| Alta o baja de un documento | Este índice, README y enlaces internos afectados |

### 8.2 Checklist de consistencia

Antes de declarar normalizado un documento se debe comprobar:

1. Nombre, ruta y propósito únicos; ausencia de duplicado canónico.
2. Roles, términos y nombres GraphQL coherentes con el código actual.
3. Métricas asociadas a fecha, spec y SHA/corte, sin sumar suites de ejecuciones distintas.
4. Estados `[V]`, `[I]` y `[B]` utilizados con el mismo criterio que el roadmap.
5. Ausencia de secretos, credenciales reales, enlaces absolutos locales o datos personales.
6. Enlaces relativos válidos y encabezados jerárquicos sin numeración duplicada.
7. UTF-8, tablas Markdown y bloques Mermaid/código sintácticamente válidos.
8. Riesgos y límites escritos en presente; historia conservada como historia.
9. Terminología institucional: “Bolsa de Trabajo” y “Gestor de Ofertas y
   Postulaciones”, sin denominaciones que sobreprometan el producto.
10. `git diff --check` sin errores y cambios acotados al documento auditado.

### 8.3 Orden de normalización restante

El recorrido recomendado, un documento por vez, es:

1. `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`.
2. `docs/entrega_final/GUIA_MAQUETACION_FINAL.md`.
3. `README.md` y, después, `core-web/` como paquete derivado final.

La secuencia parte de contratos y arquitectura, continúa con operación/evidencia y solo
después actualiza resúmenes y entregables. Así se evita perfeccionar una copia derivada
antes de estabilizar su fuente.

### 8.4 Definition of Done documental global

1. Todos los documentos de la sección 3 figuran como **Normalizados**.
2. Los derivados de la sección 5 coinciden con sus fuentes o se eliminan si no aportan
   valor suficiente para justificar su mantenimiento.
3. La memoria, los diagramas, DOCX, PDF y presentación cumplen `DF-01` a `DF-08`.
4. Roadmap, auditoría, memoria y presentación citan el mismo SHA, fecha, métricas y
   limitaciones.
5. README enlaza únicamente archivos existentes y explica cuál es canónico.
6. No hay secretos, temporales, prompts de trabajo ni outputs personales en el corte.
7. La copia impresa y los respaldos digitales cumplen `LG-01` a `LG-05`.
