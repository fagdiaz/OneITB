# Lista de Control de Exportación y Paquete de Entrega Académica Único (OneITB23)

- **Documento de control** · Memoria técnica `v3.7` y materiales de defensa
- **Revisión del inventario de entrega** · 10 de diciembre de 2026
- **Línea base técnica** · En `c629460` se recertificaron `837/837` pruebas core (`417` xUnit Release y `420` Vitest en `72` suites). Por separado, `11/11` pruebas de concurrencia SQL en el mismo SHA. Alcance `117/117`, `39` entidades, `67` FKs, `38` migraciones y `6` roles.
- **Validación pre-commit del 11/12/2026** · Pass 2 aprobó `904/904` pruebas en el árbol de trabajo sobre `f5acf56` (`427` xUnit Release y `477` Vitest en `80` suites). La certificación por SHA corresponde al corte anterior. [Minuta de ejecución](../audit/DEVELOPMENT_LOG.md).
- **Memoria vigente** · Edición `v3.7` del 10/12/2026, 86 páginas A4 y 31 figuras APA 7. Se verificaron las huellas del PDF y del DOCX contra el recibo de compilación. La revisión visual de esta edición figura pendiente en el recibo. La mesa oficial es el viernes 11/12/2026 de 18:00 a 22:00.

---

## 1. Cadena de Procedencia Editorial y Fuente Maestra

| Componente | Archivo Canónico | Versión / Estado | Rol en la Cadena Editorial |
|---|---|:---:|---|
| **Fuente Maestra de Contenido** | `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` | `v3.7` (`SHA-256: 6D212296A6E1E1AB40D565C56CD5171137CCF5CD5742449886E5D38D7BDD8815`) | Fuente textual de la memoria y del manual de usuario integrado. |
| **Manifiesto Declarativo de Figuras** | `scripts/docs-build/figures.manifest.json` | Manifiesto `3.3` (`SHA-256: A2CE2724CC4D86CED0A27C1DAA21012F3D664654D7B0983197967A7BDD916F15`) | Manifiesto utilizado para insertar las 31 figuras de la memoria `v3.7`. |
| **Plantilla Institucional Reference** | `docs/entrega_final/plantillas_y_memoria/OneITB23_Pandoc_Reference.docx` | `2026` (`SHA-256: FC2C09463DA7D508B99A6C15E4934EDBACF31CA95CA5A49169DE9D47C0093DD2`) | Plantilla APA 7 (`Times New Roman 12 pt`, interlineado doble, márgenes `25,4 mm`) generada por `scripts/docs-build/configure-reference.ps1`. |
| **Toolchain Reproducible** | `scripts/docs-build/` (`build-all.ps1`, `build-docx.mjs`, `finalize-word-pdf.ps1`, `generate-df04-diagrams.mjs`, `sync-defense-deck.ps1`, `build-master-packet.mjs`) | Versionado en Git | Pipeline parametrizado cero-hardcodeo con limpieza COM verificada y recibo `.provenance.json`. |
| **Guía y catálogo** | `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` y `scripts/docs-build/figures.manifest.json` | Memoria `v3.7` | Orden de las 31 figuras APA 7. Las 13 vistas de `docs/academic/04-design-diagrams.md` forman el paquete técnico complementario. |

---

## 2. Inventario de entregables y huellas SHA-256

El recibo de compilación del 10/12/2026 identifica las fuentes y los binarios de la memoria `v3.7`. El [acta visual MOD-06](./modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md) corresponde a la edición anterior de 84 páginas y a los materiales de defensa allí identificados.

| Entregable Oficial | Ubicación Canónica | Formato / Páginas | Hash SHA-256 de Integridad | Estado de Aceptación |
|---|---|:---:|---|:---:|
| **Memoria técnica editable (`v3.7`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` | DOCX / 86 págs. | `203C25E8A9A9978CA6F284764084B95B5CC4B6732B368AE48C4C363846677555` | Huella y paginación verificadas contra el recibo. |
| **Memoria técnica digital e impresión (`v3.7`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` | PDF / 86 págs. A4 | `DA4282C93A7D2F28CFD1D4A5FD45C493D5CA73C27F7AD7C9913EC92B5DA4A730` | 31 figuras APA 7 y 0 páginas en blanco. Revisión visual integral pendiente según el recibo. |
| **Recibo de procedencia (`v3.7`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json` | JSON / 10-12-2026 | `5449C139C4FF6D39BC760CFFCF8894029BEB460E019393B53BD54781DAEFC60F` | Compilación en `7313fa9` con árbol modificado. Estado `PENDIENTE_ACTAS_VISUALES_MOD06`. |
| **Presentación editable** | `docs/academic/defense/OneITB-Defensa.pptx` | 18 diapositivas, 16:9 | `47247F2FD31A375313951C1BDFDEB7E992C93E979C68623C04A3907D42DF8632` | 18 notas de orador. |
| **Presentación compatible** | `docs/academic/defense/OneITB-Defensa.ppt` | 18 diapositivas | `402F87328336C86F0081F4795DED5BDE8B1EA04B8C839ECB34F0000720DC99C2` | PowerPoint 97–2003, formato binario. |
| **Presentación para proyección** | `docs/academic/defense/OneITB-Diapositivas.pdf` | 18 páginas, 960 × 540 pt | `A4B46400A158128CB58031D3C672C7FC1B1E6FCB39B68775DDDD321B3C2AE651` | 0 páginas en blanco. |
| **Paquete Maestro** | `docs/academic/defense/OneITB-Paquete-maestro.pdf` | 18 páginas A4 | `AF6091D52066F221BA1CF83FB90E2060A6D7B6D3AFD341E5F249C9FD30511370` | 0 páginas en blanco. Incluye la infografía `v3`, el guion de las 18 diapositivas y las 20 preguntas con sus respuestas. |
| **Fuente de defensa** | `docs/academic/defense/defense-content.json` | JSON | `D86B0ABD9DE016A73A9BDBE66B364D922547A4FDE173E898B225B281FFA79E12` | 18 diapositivas, 18 bloques de guion, 24 min y 20 preguntas con sus respuestas. |

> **Antecedentes históricos** · Las memorias `v2_OFICIAL_IMPRENTA` (63 páginas), `v3.0` (73) y `v3.2` (84) preceden a la edición `v3.7` (86). Excluir archivos temporales de Word (`~$*.docx`) y carpetas `scratch/` del paquete distribuible.

---

## 3. Figuras de la Memoria Técnica `v3.7`

1. **Grupo A — Cuerpo Principal de la Memoria (31 figuras APA 7 en `scripts/docs-build/figures.manifest.json`):**
   - **Infografía e interacción (`Figuras 1–2`):** `assets/oneitb-infografia-v3.png` (`2480×3508 px`, 300 DPI HTML/CSS) y `diagramas/01-infografia-interaccion-alumno.png` (`3x`).
   - **Casos de uso modularizados por actor (`Figuras 3–7`):** `02a-casos-uso-estudiante.png`, `02b-casos-uso-profesor.png`, `02c-casos-uso-egresado.png`, `02d-casos-uso-administracion.png`, `02e-casos-uso-empleador.png` (`3x`).
   - **Secuencias autenticadas (`Figuras 8–9`):** `05-secuencia-registro.png` y `06-secuencia-inicio-sesion.png` (BCrypt, Magic Link `loginWithMagicLink` y Entra ID PKCE, `3x`).
   - **DER Crow's Foot 39 entidades / 67 FKs + Clases (`Figuras 10–13`):** `07a-der-identidad-cv-empleabilidad.png`, `07b-der-social-mensajeria-moderacion.png`, `07c-der-academico-comisiones-auditoria.png` (`2720×3440 px`, ~446 DPI, fuentes `.drawio` editables en `diagramas_fuente/drawio/`) y `07d-diagrama-clases-dominio.png` (`3x`).
   - **Capturas de interfaz (figuras 14–25)**. Las figuras 14–24 muestran los flujos en Clean Tech y el ejemplo de CV ATS (figura 19). La figura 25 compara el inicio público en Clean Tech y Tech Noir (`assets/mockups/mockup-11-temas-home.png`).
   - **Arquitectura y Gantt (`Figuras 26–28`):** `08-arquitectura-componentes.png`, `09-arquitectura-despliegue.png`, `10-calendarizacion-gantt.png` (`3x`).
   - **Gráficos de gestión `DF-04` en Anexo §7.10 (`Figuras 29–31`):** `11-cronograma-macro-2023-2026.png`, `12-calendario-scrum-dos-semanas.png`, `13-red-pert-ruta-critica.png` (`2400×1500 px`, fuentes `.drawio` editables).
   - *Los 16 binarios legados huérfanos y el checklist duplicado fueron retirados con `git rm` en el commit `5ea6b18`.*

2. **Grupo B — Paquete Técnico Complementario (13 Vistas de Ingeniería):**
   - Mantenido en `docs/academic/04-design-diagrams.md` (sincronizado con 39 `DbSet`s / 67 FKs) como referencia arquitectónica sin solaparse con `Figura 1`–`Figura 31`.

---

## 4. Lista de Control de Calidad Preflight (APA 7 y A4)

Los controles editoriales marcados a continuación documentan el corte `v3.2` del 08/12/2026.

- [x] **Portada Institucional (`DF-01` / `v3.2`):** Logos Beltrán + BA Educación + OneITB (`logo-oneitb.png`), carrera (TSAS), PP III, alumnos (**Díaz, Francisco Agustín**; Díaz, Leandro Dante; Enríquez, Rodrigo), mesa evaluadora y mesa oficial **viernes 11/12/2026 (18:00–22:00)** consolidados en `882a797`.
- [x] **Consistencia de Fecha:** La mesa oficial vigente es el **11/12/2026, 18:00–22:00** (SIU Guaraní); el antecedente del 07/08/2026 no se presenta como defendido.
- [x] **Higiene de Secretos:** Ausencia absoluta de credenciales reales, contraseñas demo literales, tokens JWT o URIs `file:///` verificada.
- [x] **Formato de Página y Tipografía (`DF-05`/`DF-06`):** Tamaño A4 estricto con márgenes de `25,4 mm`, `Times New Roman 12 pt` e interlineado doble aplicados por `OneITB23_Pandoc_Reference.docx` (`73/73` págs. auditadas en `v3.0`; `84` págs. en `v3.2`).
- [x] **Referencias Bibliográficas (`APA-01`):** **38 entradas APA 7** válidas en `v3.2` (en `882a797` se depuraron las 2 entradas secundarias retiradas en revisión editorial) con sangría francesa de `1,27 cm` y orden alfabético estricto.
- [x] **Eliminación de Bloques Crudos (`DF-03`/`DF-04`/`DF-05`):** 0 bloques `mermaid` remanentes; **30 figuras APA 7** (`12` Mermaid `3x`, `6` `.drawio`, `1` infografía 300 DPI, `11` capturas reales) insertadas en `v3.2`.
- [x] **Tablas APA 7 (`DF-05`/`DF-06`):** Tablas numeradas con encabezados repetidos automáticos en saltos de página y cero páginas en blanco previstas por plantilla.
- [x] **[COMPLETADO CROSS-FAMILY R2 + HARDENING GRAPHQL + `A1–A3`]** Ratificación `APROBADO CON OBSERVACIONES` en [RATIFICACION_FINAL_MOD08_2026-12-02_R2.md](../audit/ratificaciones/RATIFICACION_FINAL_MOD08_2026-12-02_R2.md), [RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md](../audit/ratificaciones/RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md) y [AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md](../audit/ratificaciones/AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md), más preflight certificado **`837/837` + `11/11` SQL** sobre `305fe2b` (`55156ca`).
- [x] **[COMPLETADO AUDITORÍA VISUAL 100 % `v3.2` (`MOD-06`/`MOD-07` — `2026-12-08`)]** Inspección visual completa en 5 subagentes `research` aislados (`84/84` Memoria `v3.2` + `16/16` Paquete Maestro `v3.2`, más `14/14` Diapositivas = **`114/114` páginas oficiales**, `0` bloqueantes, `0` páginas en blanco, portada con logo OneITB y mesa `11/12/2026`, `30/30` figuras incl. `Figura 19` CV ATS y `38/38` referencias APA 7) registrada en [MOD-06_ACTA_VISUAL_V3_OFICIAL.md](./modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md) y `.provenance.json` (`APROBADO_CON_OBSERVACIONES_MOD06_V3_2`).
- [x] **Memoria `v3.7`** · Verificadas las huellas de las fuentes, del DOCX y del PDF, el formato A4 y las páginas de inicio de los ocho capítulos del índice.
- [ ] **Memoria `v3.7`** · Registrar el resultado de la revisión visual de las 86 páginas en el acta de `MOD-06`.
- [ ] **[PENDIENTE `DF-08`]** Ejecutar y cronometrar al menos dos ensayos orales reales (objetivo 22–25 min).
- [ ] **[PENDIENTE `LG-01`–`LG-05`]** Auditoría de muestra impresa (2 páginas, verificando contraste y atributos `6,85 pt` de vistas DER `07a–07c`), impresión color encuadernada (`86` págs.), notebook Dell/HDMI, pendrive saneado con kit offline (`Preparar-Kit-Offline.cmd`) y snapshot offline.
- [ ] **[PENDIENTE EXTERNO `PR-01`–`PR-04`, `PR-06`, `PR-07`]** Gates productivos externos fuera de bloqueo para defensa controlada según `ROADMAP.md §6.5`: SMTP público (`PR-01`), Redis administrado (`PR-02`), Cloudinary productivo (`PR-03`), cierre de tenant Microsoft Entra (`PR-04`), observabilidad central (`PR-06`) y antivirus/CDR (`PR-07`). *(Nota: `PR-05` benchmark BCrypt ya se encuentra verificado `[x] [V]` con dictamen `PASS_SCREENING`.)*

---

## 5. Especificación Operativa de Impresión (`LG-01`) y Manifiesto de Pendrive (`LG-03`)

### 5.1 Impresión Física (`LG-01`)

- **Ejemplar requerido:** **1 copia impresa a color**, formato **A4 (`210 × 297 mm`)**, papel obra `80–90 g/m²`, impresión a simple faz (recomendada para evitar transparencia en diagramas a color) o doble faz si el gramaje es ≥`90 g/m²`, anillada o encuadernada con tapas transparentes/duras.
- **Prueba previa obligatoria de 2 páginas:** antes de mandar a encuadernar las `86` páginas completas de `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` (`v3.7`), imprimir y revisar en mano:
  1. Una página de cuerpo narrativo y tabla, verificando márgenes `25,4 mm` y encabezados.
  2. Una vista DER Crow's Foot (`Figura 10`, `Figura 11` o `Figura 12`), verificando nitidez y legibilidad de atributos (`6,85 pt` a `446 DPI`).

### 5.2 Manifiesto de Pendrive de Contingencia (`LG-03`, no se entrega)

Copiar en una carpeta limpia `OneITB23_Defensa_2026/` y contrastar cada archivo copiado con `Get-FileHash -Algorithm SHA256`:

1. `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` y su editable `.docx` (`v3.7`, 86 páginas), junto con `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json`. Verificar las tres huellas de la sección 2.
2. `OneITB-Defensa.pptx`, `OneITB-Defensa.ppt` y `OneITB-Diapositivas.pdf` (18 diapositivas). Incluir `OneITB-Paquete-maestro.pdf` (18 páginas A4), `defense-content.json` y `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`. Contrastar las huellas de la sección 2.

3. Kit offline generado con `scripts/Preparar-Kit-Offline.cmd` + snapshot/bundle offline del repositorio (`git bundle create OneITB23_repo.bundle release/2026-11-19-etapa-final-code-freeze`) y respaldo sanitizado de base demo (`LG-04`, sin incluir secretos en texto plano).
4. **Exclusiones estrictas:** NO copiar binarios históricos `v2_OFICIAL_IMPRENTA.*`, temporales `~$*.docx`, carpeta `scratch/`, archivos `.env`, `secrets.json`, buzones `.eml` ni contraseñas en texto plano.

Para `LG-03`, copiar los documentos de los puntos 1 y 2 al pendrive junto al kit de instalación y verificar los archivos copiados con las huellas de la sección 2. El generador del kit usa `git archive` sobre un árbol limpio y los binarios académicos ignorados por Git requieren esa copia aparte.
