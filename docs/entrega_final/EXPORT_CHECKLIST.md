# Lista de Control de Exportación y Paquete de Entrega Académica Único (OneITB23)

- **Documento de Control:** Cierre Editorial `MOD-06` / `MOD-07` / `MOD-08` (evolución de Spec 227)
- **Fecha de Emisión:** 2 de diciembre de 2026
- **SHA Limpio de Compilación (`v3.0` post-Hardening GraphQL y `A1–A3`):** `8952144ca96f36ac2c5a8c32c32df80b3b1e9251` (`release/2026-11-19-etapa-final-code-freeze`, `WorkingTreeClean: true`)
- **Estado de Entrega:** Release Candidate Académico — Paquete Editorial `v3.0` Compilado y Auditado Visualmente (`101/101` base + `16/16` `R2` + `21/21` GraphQL + `9/9` delta `837` sobre `103` págs. vigentes), con auditorías modulares `A1–A3` y ratificación *cross-family* de `Pool A · 6.2 Astra` (`RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md` y `AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md`); restan únicamente ensayos presenciales (`DF-08`, reforzados con `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`), logística física (`LG-01..05`) y gates externos (`PR-*`).

---

## 1. Cadena de Procedencia Editorial y Fuente Maestra

| Componente | Archivo Canónico | Versión / Estado | Rol en la Cadena Editorial |
|---|---|:---:|---|
| **Fuente Maestra de Contenido** | `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` | `v3.0` (`SHA-256: 0160C7B1...E399237B5`) | **Única fuente de verdad textual**. 48 RF, 12 BR, 12 RNF, 39 entidades EF Core / 67 FKs / 38 migraciones, 11 tablas APA 7, 40 referencias y Manual de Usuario integrado. |
| **Manifiesto Declarativo de Figuras** | `scripts/docs-build/figures.manifest.json` | `v2.0` (`SHA-256: 7D2C1B1D...EEB08A37`) | Inventario de **29 figuras APA 7** (`Figura 1`–`Figura 29`) con rutas, anchos A4 y notas. |
| **Plantilla Institucional Reference** | `docs/entrega_final/plantillas_y_memoria/OneITB23_Pandoc_Reference.docx` | `2026` (`SHA-256: FC2C0946...0093DD2`) | Plantilla APA 7 (`Times New Roman 12 pt`, interlineado doble, márgenes `25,4 mm`) generada por `scripts/docs-build/configure-reference.ps1`. |
| **Toolchain Reproducible** | `scripts/docs-build/` (`build-all.ps1`, `build-docx.mjs`, `finalize-word-pdf.ps1`, `generate-df04-diagrams.mjs`, `sync-defense-deck.ps1`, `build-master-packet.mjs`) | Versionado en Git | Pipeline parametrizado cero-hardcodeo con limpieza COM verificada y recibo `.provenance.json`. |
| **Guía y Catálogo** | `docs/entrega_final/GUIA_MAQUETACION_FINAL.md` (`v4.1`) y `docs/entrega_final/diagramas_fuente/FIGURE_MANIFEST.md` (`v2.0`) | Vigente | Procedimiento reproducible y trazabilidad 1:1 de las 29 figuras + 13 vistas complementarias. |

---

## 2. Inventario de Entregables Oficiales y Registro de Hashes (`v3.0`)

Conforme a la regla de procedencia de Spec 227 y Constitución `v2.1.0` §IX, ningún binario se declara apto solo por su nombre: cada entregable se identifica por su huella SHA-256 y su acta visual vinculada ([MOD-06_ACTA_VISUAL_V3_OFICIAL.md](./modulos/MOD-06_ACTA_VISUAL_V3_OFICIAL.md)):

| Entregable Oficial | Ubicación Canónica | Formato / Páginas | Hash SHA-256 de Integridad | Estado de Aceptación |
|---|---|:---:|---|:---:|
| **Memoria Técnica Editable (`v3_OFICIAL`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` | DOCX / 73 págs. | `E95C89D33A278C3D81941F7E8A67825648BEC8F92151950CA183B87FFD2EFE09` | **Editable Oficial `v3.0` (`837` core)** (`417` xUnit + `420` Vitest + `11/11` SQL, `39` entidades, `29` figs.) |
| **Memoria Técnica Digital e Impresión (`v3_OFICIAL`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` | PDF / 73 págs. | `CEB1F2D3FCFE9F34D4E468C9A1BBB621F58EB3182DEAA0938899EEAB8F53D964` | **Auditado Visualmente PASS** (`0` bloq.; `MOD-06_ACTA_VISUAL_V3_OFICIAL.md`) |
| **Recibo de Procedencia (`v3_OFICIAL`)** | `docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json` | JSON versionado | `B9D1275F7BDB00B1E69364FC55906FB7FE29AF21A26061EE60391647673404CF` (`WorkingTreeClean: true`, SHA `8952144...`) | **Verificado** (`Mode: OFFICIAL`, `EditorialAuditStatus: AUDITADO_VISUALMENTE_PASS`) |
| **Presentación Editable (`MOD-07`)** | `docs/academic/defense/OneITB23-Defensa.pptx` | PPTX / 14 slides | `6561C7B26F95C67DA8A502A5C74531E8385C83F8B3FF7983ECAC07A2F8D57425` | **Sincronizado `v3.0` (`837` core / `417` xUnit)** (14 notas + 5 formas KPI S11/S14) |
| **Presentación Proyección (`MOD-07`)** | `docs/academic/defense/OneITB23-Diapositivas.pdf` | PDF / 14 slides | `D19922722C38F3AC320B21E7C6225BA7C96FFE2D75A6BAAF5B025A8D41949D85` | **Auditado Visualmente (`14/14` + delta S11 `417/417`)** (`0` bloq.) |
| **Paquete Maestro de Mesa (`MOD-07`)** | `docs/academic/defense/OneITB23-Paquete-maestro.pdf` | PDF / 16 págs. | `6DFF9B10FA6097C9683BD87DC58EE80275E07BEFEF470543D101F0C6F017C268` | **Auditado Visualmente PASS** (`0` bloq., SHA `8952144`) |
| **Fuente de Defensa JSON (`MOD-07`)** | `docs/academic/defense/defense-content.json` | JSON versionado | `F476A48D640B44867B56EFB592AE2C9709DD9D645338B74405130E04FAE314CA` | **Fuente Estructurada Tracked (`v3.0`, `837` core, `Constitución v2.1.0`)** |

> **Clasificación de Antecedentes Históricos:** Los binarios previos `OneITB23_Memoria_Tecnica_PP3_2026_v2_OFICIAL_IMPRENTA.{docx,pdf}` (63 págs., corte `6cd5295` / 803 core) quedan archivados formalmente como *antecedentes históricos* y son reemplazados por el paquete `v3_OFICIAL` (73 págs., 29 figuras, 39 entidades, 837 core + 11/11 SQL). Los archivos de bloqueo temporal de Word (`~$*.docx`) y carpetas `scratch/` quedan excluidos del paquete distribuible.

---

## 3. Trazabilidad y Mapeo de Figuras (`Figura 1` a `Figura 29` — `FIGURE_MANIFEST.md` v2.0)

1. **Grupo A — Cuerpo Principal de la Memoria (29 Figuras APA 7 en `scripts/docs-build/figures.manifest.json`):**
   - **Infografía e interacción (`Figuras 1–2`):** `assets/oneitb-infografia-v3.png` (`2480×3508 px`, 300 DPI HTML/CSS) y `diagramas/01-infografia-interaccion-alumno.png` (`3x`).
   - **Casos de uso modularizados por actor (`Figuras 3–7`):** `02a-casos-uso-estudiante.png`, `02b-casos-uso-profesor.png`, `02c-casos-uso-egresado.png`, `02d-casos-uso-administracion.png`, `02e-casos-uso-empleador.png` (`3x`).
   - **Secuencias autenticadas (`Figuras 8–9`):** `05-secuencia-registro.png` y `06-secuencia-inicio-sesion.png` (BCrypt, Magic Link `loginWithMagicLink` y Entra ID PKCE, `3x`).
   - **DER Crow's Foot 39 entidades / 67 FKs + Clases (`Figuras 10–13`):** `07a-der-identidad-cv-empleabilidad.png`, `07b-der-social-mensajeria-moderacion.png`, `07c-der-academico-comisiones-auditoria.png` (`2720×3440 px`, ~446 DPI, fuentes `.drawio` editables en `diagramas_fuente/drawio/`) y `07d-diagrama-clases-dominio.png` (`3x`).
   - **10 capturas reales de interfaz en vivo (`Figuras 14–23`):** `assets/mockups/mockup-01-landing.png` .. `mockup-10-admin.png` (Clean Tech Light, QA visual 10/10 PASS; techo técnico `1024×640 px` / `958×800 px` de `webview_browser`, recapturable opcionalmente a `2880×1800 px` en Chrome local).
   - **Arquitectura y Gantt (`Figuras 24–26`):** `08-arquitectura-componentes.png`, `09-arquitectura-despliegue.png`, `10-calendarizacion-gantt.png` (`3x`).
   - **Gráficos de gestión `DF-04` en Anexo §7.10 (`Figuras 27–29`):** `11-cronograma-macro-2023-2026.png`, `12-calendario-scrum-dos-semanas.png`, `13-red-pert-ruta-critica.png` (`2400×1500 px`, fuentes `.drawio` editables).
   - *Los 16 binarios legados huérfanos (`02/03/04/07`, `07a/b/c` antiguos, `infografia-oneitb-oficial.png`, `oneitb-infografia.png`) y el checklist duplicado fueron retirados con `git rm` en el commit `5ea6b18`.*

2. **Grupo B — Paquete Técnico Complementario (13 Vistas de Ingeniería):**
   - Mantenido en `docs/academic/04-design-diagrams.md` (sincronizado con 39 `DbSet`s / 67 FKs) como referencia arquitectónica sin solaparse con `Figura 1`–`Figura 29`.

---

## 4. Lista de Control de Calidad Preflight (APA 7 y A4)

- [x] **Portada Institucional (`DF-01`):** Logos Beltrán + BA Educación, carrera (TSAS), PP III, alumno (Francisco Díaz), mesa evaluadora y ciclo 2026 verificados en `p. 01` (`MOD-06`).
- [x] **Consistencia de Fecha:** La defensa original del 07/08/2026 figura explícitamente como no realizada; no se inventan fechas futuras de reemplazo.
- [x] **Higiene de Secretos:** Ausencia absoluta de credenciales reales, contraseñas demo literales, tokens JWT o URIs `file:///` verificada en el paquete vigente (`101/101` págs. base + `16/16` delta R2 + `21/21` delta Hardening sobre `103` págs. vigentes).
- [x] **Formato de Página (`DF-05`/`DF-06`):** Tamaño de papel A4 estricto con márgenes de `25,4 mm` (1 pulgada), encabezados y pies verificados en las `73` páginas vigentes (`71/71` base + `14/14` delta R2 + `11/11` delta Hardening).
- [x] **Tipografía y Párrafos (`DF-05`/`DF-06`):** `Times New Roman 12 pt`, interlineado doble y jerarquía APA 7 verificados en las `73` páginas vigentes.
- [x] **Referencias Bibliográficas (`APA-01`):** 40 entradas APA 7 con sangría francesa de `1,27 cm`, orden alfabético estricto y paridad 1:1 (`Seth, G. (2023)` y `Microsoft (2023)` verificados en `pp. 69–73`, con `p. 73` poblada al ~55 % con 8 referencias completas).
- [x] **Eliminación de Bloques Crudos (`DF-03`/`DF-04`/`DF-05`):** 0 bloques `mermaid` remanentes; las 29 figuras APA 7 (`12` Mermaid `3x`, `6` `.drawio`, `1` infografía 300 DPI, `10` capturas reales) insertadas y verificadas visualmente.
- [x] **Tablas APA 7 (`DF-05`/`DF-06`):** 11 tablas numeradas con encabezados repetidos automáticos en saltos de página (`Tablas 2, 3, 6, 8 y 11` verificadas) y cero páginas en blanco.
- [x] **[COMPLETADO CROSS-FAMILY R2 + HARDENING GRAPHQL]** Ratificación formal `APROBADO CON OBSERVACIONES` emitida por `Pool A · Canal 1 · 6.2 Astra · Alto` en [RATIFICACION_FINAL_MOD08_2026-12-02_R2.md](../audit/ratificaciones/RATIFICACION_FINAL_MOD08_2026-12-02_R2.md) y re-ratificación formal del delta de hardening GraphQL (`15a7ecd..73dd80a`, 5/5 hashes SHA-256 verificados y `829/829` + `11/11` SQL concordantes sobre `1b92b58`) en [RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md](../audit/ratificaciones/RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md) (`OBS-01` cerrada en `ROADMAP.md`; `OBS-02`/`OBS-03` registradas como límites conocidos post-defensa).
- [ ] **[PENDIENTE `DF-08`]** Ejecutar y cronometrar al menos dos ensayos orales reales (objetivo 22–25 min).
- [ ] **[PENDIENTE `LG-01`–`LG-05`]** Auditoría de muestra impresa (2 páginas, verificando contraste y atributos `6,85 pt` de vistas DER `07a–07c`), impresión color encuadernada, notebook/HDMI, pendrive saneado y snapshot offline.
- [ ] **[PENDIENTE EXTERNO `PR-01`–`PR-04`, `PR-06`, `PR-07`]** Gates productivos externos fuera de bloqueo para defensa controlada según `ROADMAP.md §6.5`: SMTP público (`PR-01`), Redis administrado (`PR-02`), Cloudinary productivo (`PR-03`), cierre de tenant Microsoft Entra (`PR-04`), observabilidad central (`PR-06`) y antivirus/CDR (`PR-07`). *(Nota: `PR-05` benchmark BCrypt ya se encuentra verificado `[x] [V]` con dictamen `PASS_SCREENING`.)*

---

## 5. Especificación Operativa de Impresión (`LG-01`) y Manifiesto de Pendrive (`LG-03`)

### 5.1 Impresión Física (`LG-01`)

- **Ejemplar requerido:** **1 copia impresa a color**, formato **A4 (`210 × 297 mm`)**, papel obra `80–90 g/m²`, impresión a simple faz (recomendada para evitar transparencia en diagramas a color) o doble faz si el gramaje es ≥`90 g/m²`, anillada o encuadernada con tapas transparentes/duras.
- **Prueba previa obligatoria de 2 páginas:** antes de mandar a encuadernar las `73` páginas completas de `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf`, imprimir y revisar en mano:
  1. Una página de cuerpo narrativo y tabla (p. ej. `p. 15` o `p. 50`), verificando márgenes `25,4 mm` y encabezados.
  2. Una vista DER Crow's Foot (`p. 27` Figura 10, `p. 29` Figura 11 o `p. 31` Figura 12), verificando nitidez y legibilidad de atributos (`6,85 pt` a `446 DPI`).

### 5.2 Manifiesto de Pendrive de Contingencia (`LG-03`, no se entrega)

Copiar en una carpeta limpia `OneITB23_Defensa_2026/` y contrastar cada archivo copiado con `Get-FileHash -Algorithm SHA256`:

1. `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` (`73` págs.) y `.docx` + `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json` (`SHA-256: B9D1275F7BDB00B1E69364FC55906FB7FE29AF21A26061EE60391647673404CF`).
2. `OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf` (`14` slides), `OneITB23-Paquete-maestro.pdf` (`16` págs.), `defense-content.json` y `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`.
3. Snapshot/bundle offline del repositorio (`git bundle create OneITB23_repo.bundle release/2026-11-19-etapa-final-code-freeze`) y respaldo sanitizado de base demo (`LG-04`, sin incluir secretos en texto plano).
4. **Exclusiones estrictas:** NO copiar binarios históricos `v2_OFICIAL_IMPRENTA.*`, temporales `~$*.docx`, carpeta `scratch/`, archivos `.env`, `secrets.json`, buzones `.eml` ni contraseñas en texto plano.
