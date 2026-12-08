# Lista de Control de Exportación y Paquete de Entrega Académica Único (OneITB23)

- **Documento de Control:** Cierre Editorial `MOD-06` / `MOD-07` / `MOD-08` y Actualización `v3.2` (evolución de Spec 227)
- **Fecha de Emisión / Reconciliación:** 8 de diciembre de 2026
- **Línea Base Técnica Certificada (`c629460` / `7e7a1f9`, heredada de `305fe2b`/`55156ca`):** `release/2026-11-19-etapa-final-code-freeze` (`WorkingTreeClean: true`, **`837/837` core** = `417` xUnit + `420` Vitest en `72` suites + **`11/11` SQL**, `oxlint 0/0`, `39` entidades / `67` FKs / `38` migraciones, Constitución `v2.2.0`)
- **Estado de Entrega:** Release Candidate Académico — Memoria Técnica consolidada en edición **`v3.2`** (`882a797`, `84` págs., `30` figuras APA 7, `38` referencias, portada con logo OneITB, coautores y **mesa oficial viernes 11/12/2026, 18:00–22:00**), **auditada visualmente al 100 % (`114/114` páginas oficiales: `84/84` Memoria + `16/16` Paquete Maestro + `14/14` Diapositivas — `PASS CON OBSERVACIONES MENORES`, `0` bloqueantes, APTO IMPRENTA `LG-01`)** en [MOD-06_ACTA_VISUAL_V3_OFICIAL.md](./modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md). Permanecen abiertos únicamente los ensayos presenciales (`DF-08`), la logística física (`LG-01..05`) y los gates externos productivos (`PR-*`).

---

## 1. Cadena de Procedencia Editorial y Fuente Maestra

| Componente | Archivo Canónico | Versión / Estado | Rol en la Cadena Editorial |
|---|---|:---:|---|
| **Fuente Maestra de Contenido** | `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` | `v3.2` (`SHA-256: B6EF0102...841A`) | **Única fuente de verdad textual**. 48 RF, 12 BR, 12 RNF, 39 entidades EF Core / 67 FKs / 38 migraciones, 30 `FIGURE_SLOT`, 38 referencias APA 7, mesa `11/12/2026` y Manual de Usuario integrado. |
| **Manifiesto Declarativo de Figuras** | `scripts/docs-build/figures.manifest.json` | `v3.2` (`SHA-256: BC354564...`) | Inventario de **30 figuras APA 7** (`Figura 1`–`Figura 30`, incluyendo `Figura 19 mockup-05b-cv-ats-ejemplo.png`) y 3 logos de portada con rutas, anchos A4 y notas. |
| **Plantilla Institucional Reference** | `docs/entrega_final/plantillas_y_memoria/OneITB23_Pandoc_Reference.docx` | `2026` (`SHA-256: FC2C0946...0093DD2`) | Plantilla APA 7 (`Times New Roman 12 pt`, interlineado doble, márgenes `25,4 mm`) generada por `scripts/docs-build/configure-reference.ps1`. |
| **Toolchain Reproducible** | `scripts/docs-build/` (`build-all.ps1`, `build-docx.mjs`, `finalize-word-pdf.ps1`, `generate-df04-diagrams.mjs`, `sync-defense-deck.ps1`, `build-master-packet.mjs`) | Versionado en Git | Pipeline parametrizado cero-hardcodeo con limpieza COM verificada y recibo `.provenance.json`. |
| **Guía y Catálogo** | `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` (`v4.2`) y `docs/entrega_final/diagramas_fuente/FIGURE_MANIFEST.md` (`v3.2`) | Vigente | Procedimiento reproducible y trazabilidad 1:1 de las **30 figuras** + 13 vistas técnicas complementarias. |

---

## 2. Inventario de Entregables Oficiales y Registro de Hashes (`v3.2` / `2026-12-08`)

Conforme a la regla de procedencia de Spec 227 y Constitución `v2.2.0` §IX, ningún binario se declara apto solo por su nombre: cada entregable se identifica por su huella SHA-256 verificada en disco y su acta visual vinculada ([MOD-06_ACTA_VISUAL_V3_OFICIAL.md](./modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md)):

| Entregable Oficial | Ubicación Canónica | Formato / Páginas | Hash SHA-256 de Integridad | Estado de Aceptación |
|---|---|:---:|---|:---:|
| **Memoria Técnica Editable (`v3_OFICIAL`, ed. `v3.2`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` | DOCX / 84 págs. | `7F453146866AA213B780DB6A822F1E15FA58A17A87458AAE0ED83743A92A9886` | **Editable Vigente `v3.2` (`837` core)** (`417` xUnit + `420` Vitest + `11/11` SQL, `39` entidades, `30` figs., `38` refs.) |
| **Memoria Técnica Digital e Impresión (`v3_OFICIAL`, ed. `v3.2`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` | PDF / 84 págs. | `C0E19A7C2C71B461EE8D00873DE57690220E70C1B04FFD0095C699A51E5C689B` | **Auditado Visualmente `v3.2` (`84/84` PASS — `0` bloq., APTO IMPRENTA `LG-01`)** |
| **Recibo de Procedencia (`v3_OFICIAL`, ed. `v3.2`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json` | JSON versionado | `8F98EBFE201B0638DBF1F683454CE2A591491764E00CD43CD19A18720BF5B9B2` (`WorkingTreeClean: false` al compilar en `7ca8fb6`) | **Hashes concordantes en disco** (`EditorialAuditStatus: APROBADO_CON_OBSERVACIONES_MOD06_V3_2`) |
| **Presentación Editable (`MOD-07`)** | `docs/academic/defense/OneITB23-Defensa.pptx` | PPTX / 14 slides | `6561C7B26F95C67DA8A502A5C74531E8385C83F8B3FF7983ECAC07A2F8D57425` | **Sincronizado (`837` core / `417` xUnit)** (14 notas + 5 formas KPI S11/S14) |
| **Presentación Proyección (`MOD-07`)** | `docs/academic/defense/OneITB23-Diapositivas.pdf` | PDF / 14 slides | `D19922722C38F3AC320B21E7C6225BA7C96FFE2D75A6BAAF5B025A8D41949D85` | **Auditado Visualmente (`14/14` + delta S11 `417/417`)** (`0` bloq.) |
| **Paquete Maestro de Mesa (`MOD-07`, ed. `v3.2`)** | `docs/academic/defense/OneITB23-Paquete-maestro.pdf` | PDF / 16 págs. | `8602A273637BD039E5B74FE0351DD0A760D176F4B95E5D84B7EFB384B294702D` | **Auditado Visualmente `v3.2` (`16/16` PASS — `0` bloq., portada `v3.2` y mesa `11/12/2026`)** |
| **Fuente de Defensa JSON (`MOD-07`)** | `docs/academic/defense/defense-content.json` | JSON versionado | `F476A48D640B44867B56EFB592AE2C9709DD9D645338B74405130E04FAE314CA` | **Fuente Estructurada Tracked (`837` core, `Constitución v2.1.0`)** |

> **Clasificación de Antecedentes Históricos:** Los binarios previos `v2_OFICIAL_IMPRENTA.{docx,pdf}` (63 págs., `6cd5295` / 803 core) y la compilación anterior `v3.0` (73 págs., `8952144`, `E95C89D3...`/`CEB1F2D3...`) quedan como *antecedentes históricos* reemplazados por la edición `v3.2` (`84` págs., `30` figuras, `38` referencias, mesa `11/12/2026`). Los archivos de bloqueo temporal de Word (`~$*.docx`) y carpetas `scratch/` quedan excluidos del paquete distribuible.

---

## 3. Trazabilidad y Mapeo de Figuras (`Figura 1` a `Figura 30` — `FIGURE_MANIFEST.md` v3.2)

1. **Grupo A — Cuerpo Principal de la Memoria (30 Figuras APA 7 en `scripts/docs-build/figures.manifest.json`):**
   - **Infografía e interacción (`Figuras 1–2`):** `assets/oneitb-infografia-v3.png` (`2480×3508 px`, 300 DPI HTML/CSS) y `diagramas/01-infografia-interaccion-alumno.png` (`3x`).
   - **Casos de uso modularizados por actor (`Figuras 3–7`):** `02a-casos-uso-estudiante.png`, `02b-casos-uso-profesor.png`, `02c-casos-uso-egresado.png`, `02d-casos-uso-administracion.png`, `02e-casos-uso-empleador.png` (`3x`).
   - **Secuencias autenticadas (`Figuras 8–9`):** `05-secuencia-registro.png` y `06-secuencia-inicio-sesion.png` (BCrypt, Magic Link `loginWithMagicLink` y Entra ID PKCE, `3x`).
   - **DER Crow's Foot 39 entidades / 67 FKs + Clases (`Figuras 10–13`):** `07a-der-identidad-cv-empleabilidad.png`, `07b-der-social-mensajeria-moderacion.png`, `07c-der-academico-comisiones-auditoria.png` (`2720×3440 px`, ~446 DPI, fuentes `.drawio` editables en `diagramas_fuente/drawio/`) y `07d-diagrama-clases-dominio.png` (`3x`).
   - **11 capturas reales de interfaz en vivo (`Figuras 14–24`):** `assets/mockups/mockup-01-landing.png` .. `mockup-05-perfil.png` (`Figuras 14–18`), **`mockup-05b-cv-ats-ejemplo.png` (`Figura 19` — ejemplo impreso CV ATS A4)** y `mockup-06-academico.png` .. `mockup-10-admin.png` (`Figuras 20–24`; Clean Tech Light).
   - **Arquitectura y Gantt (`Figuras 25–27`):** `08-arquitectura-componentes.png`, `09-arquitectura-despliegue.png`, `10-calendarizacion-gantt.png` (`3x`).
   - **Gráficos de gestión `DF-04` en Anexo §7.10 (`Figuras 28–30`):** `11-cronograma-macro-2023-2026.png`, `12-calendario-scrum-dos-semanas.png`, `13-red-pert-ruta-critica.png` (`2400×1500 px`, fuentes `.drawio` editables).
   - *Los 16 binarios legados huérfanos y el checklist duplicado fueron retirados con `git rm` en el commit `5ea6b18`.*

2. **Grupo B — Paquete Técnico Complementario (13 Vistas de Ingeniería):**
   - Mantenido en `docs/academic/04-design-diagrams.md` (sincronizado con 39 `DbSet`s / 67 FKs) como referencia arquitectónica sin solaparse con `Figura 1`–`Figura 30`.

---

## 4. Lista de Control de Calidad Preflight (APA 7 y A4)

- [x] **Portada Institucional (`DF-01` / `v3.2`):** Logos Beltrán + BA Educación + OneITB (`logo-oneitb.png`), carrera (TSAS), PP III, alumnos (**Díaz, Francisco Agustín**; Díaz, Leandro Dante; Enríquez, Rodrigo), mesa evaluadora y mesa oficial **viernes 11/12/2026 (18:00–22:00)** consolidados en `882a797`.
- [x] **Consistencia de Fecha:** La mesa oficial vigente es el **11/12/2026, 18:00–22:00** (SIU Guaraní); el antecedente del 07/08/2026 no se presenta como defendido.
- [x] **Higiene de Secretos:** Ausencia absoluta de credenciales reales, contraseñas demo literales, tokens JWT o URIs `file:///` verificada.
- [x] **Formato de Página y Tipografía (`DF-05`/`DF-06`):** Tamaño A4 estricto con márgenes de `25,4 mm`, `Times New Roman 12 pt` e interlineado doble aplicados por `OneITB23_Pandoc_Reference.docx` (`73/73` págs. auditadas en `v3.0`; `84` págs. en `v3.2`).
- [x] **Referencias Bibliográficas (`APA-01`):** **38 entradas APA 7** válidas en `v3.2` (en `882a797` se depuraron las 2 entradas secundarias retiradas en revisión editorial) con sangría francesa de `1,27 cm` y orden alfabético estricto.
- [x] **Eliminación de Bloques Crudos (`DF-03`/`DF-04`/`DF-05`):** 0 bloques `mermaid` remanentes; **30 figuras APA 7** (`12` Mermaid `3x`, `6` `.drawio`, `1` infografía 300 DPI, `11` capturas reales) insertadas en `v3.2`.
- [x] **Tablas APA 7 (`DF-05`/`DF-06`):** Tablas numeradas con encabezados repetidos automáticos en saltos de página y cero páginas en blanco previstas por plantilla.
- [x] **[COMPLETADO CROSS-FAMILY R2 + HARDENING GRAPHQL + `A1–A3`]** Ratificación `APROBADO CON OBSERVACIONES` en [RATIFICACION_FINAL_MOD08_2026-12-02_R2.md](../audit/ratificaciones/RATIFICACION_FINAL_MOD08_2026-12-02_R2.md), [RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md](../audit/ratificaciones/RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md) y [AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md](../audit/ratificaciones/AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md), más preflight certificado **`837/837` + `11/11` SQL** sobre `305fe2b` (`55156ca`).
- [x] **[COMPLETADO AUDITORÍA VISUAL 100 % `v3.2` (`MOD-06`/`MOD-07` — `2026-12-08`)]** Inspección visual completa en 5 subagentes `research` aislados (`84/84` Memoria `v3.2` + `16/16` Paquete Maestro `v3.2`, más `14/14` Diapositivas = **`114/114` páginas oficiales**, `0` bloqueantes, `0` páginas en blanco, portada con logo OneITB y mesa `11/12/2026`, `30/30` figuras incl. `Figura 19` CV ATS y `38/38` referencias APA 7) registrada en [MOD-06_ACTA_VISUAL_V3_OFICIAL.md](./modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md) y `.provenance.json` (`APROBADO_CON_OBSERVACIONES_MOD06_V3_2`). **Apto para envío a imprenta (`LG-01`).**
- [ ] **[PENDIENTE `DF-08`]** Ejecutar y cronometrar al menos dos ensayos orales reales (objetivo 22–25 min).
- [ ] **[PENDIENTE `LG-01`–`LG-05`]** Auditoría de muestra impresa (2 páginas, verificando contraste y atributos `6,85 pt` de vistas DER `07a–07c`), impresión color encuadernada (`84` págs.), notebook Dell/HDMI, pendrive saneado con kit offline (`Preparar-Kit-Offline.cmd`) y snapshot offline.
- [ ] **[PENDIENTE EXTERNO `PR-01`–`PR-04`, `PR-06`, `PR-07`]** Gates productivos externos fuera de bloqueo para defensa controlada según `ROADMAP.md §6.5`: SMTP público (`PR-01`), Redis administrado (`PR-02`), Cloudinary productivo (`PR-03`), cierre de tenant Microsoft Entra (`PR-04`), observabilidad central (`PR-06`) y antivirus/CDR (`PR-07`). *(Nota: `PR-05` benchmark BCrypt ya se encuentra verificado `[x] [V]` con dictamen `PASS_SCREENING`.)*

---

## 5. Especificación Operativa de Impresión (`LG-01`) y Manifiesto de Pendrive (`LG-03`)

### 5.1 Impresión Física (`LG-01`)

- **Ejemplar requerido:** **1 copia impresa a color**, formato **A4 (`210 × 297 mm`)**, papel obra `80–90 g/m²`, impresión a simple faz (recomendada para evitar transparencia en diagramas a color) o doble faz si el gramaje es ≥`90 g/m²`, anillada o encuadernada con tapas transparentes/duras.
- **Prueba previa obligatoria de 2 páginas:** antes de mandar a encuadernar las `84` páginas completas de `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` (`v3.2`), imprimir y revisar en mano:
  1. Una página de cuerpo narrativo y tabla, verificando márgenes `25,4 mm` y encabezados.
  2. Una vista DER Crow's Foot (`Figura 10`, `Figura 11` o `Figura 12`), verificando nitidez y legibilidad de atributos (`6,85 pt` a `446 DPI`).

### 5.2 Manifiesto de Pendrive de Contingencia (`LG-03`, no se entrega)

Copiar en una carpeta limpia `OneITB23_Defensa_2026/` y contrastar cada archivo copiado con `Get-FileHash -Algorithm SHA256`:

1. `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` (`v3.2`, `84` págs.) y `.docx` + `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json` (`SHA-256: 8F98EBFE201B0638DBF1F683454CE2A591491764E00CD43CD19A18720BF5B9B2`).
2. `OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf` (`14` slides), `OneITB23-Paquete-maestro.pdf` (`SHA-256: 8602A273...`), `defense-content.json` y `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`.
3. Kit offline generado con `scripts/Preparar-Kit-Offline.cmd` + snapshot/bundle offline del repositorio (`git bundle create OneITB23_repo.bundle release/2026-11-19-etapa-final-code-freeze`) y respaldo sanitizado de base demo (`LG-04`, sin incluir secretos en texto plano).
4. **Exclusiones estrictas:** NO copiar binarios históricos `v2_OFICIAL_IMPRENTA.*`, temporales `~$*.docx`, carpeta `scratch/`, archivos `.env`, `secrets.json`, buzones `.eml` ni contraseñas en texto plano.
