# GUÍA DE MAQUETACIÓN FINAL

**Proyecto:** OneITB23<br>
**Documento fuente:** `docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` (con 30 marcadores `<!-- FIGURE_SLOT:... -->`)<br>
**Toolchain reproducible:** `scripts/docs-build/` (`build-all.ps1`, `configure-reference.ps1`, `build-docx.mjs`, `finalize-word-pdf.ps1`, `build-master-packet.mjs`, `sync-defense-deck.ps1`)<br>
**Resultado esperado:** archivo `.docx` editable, `.pdf` de imprenta, `.provenance.json`, presentación `OneITB23-Defensa.pptx`/`OneITB23-Diapositivas.pdf` y `OneITB23-Paquete-maestro.pdf`<br>
**Versión de la guía:** 4.2 — procedimiento modular actualizado al 7 de diciembre de 2026 (`v3.2`, mesa oficial `11/12/2026`)<br>
**Inventario de la memoria:** **30 figuras APA 7** (`Figura 1`–`Figura 30` en `diagramas_fuente/FIGURE_MANIFEST.md` v3.2: 1 infografía 300 DPI + 12 Mermaid `3x` + 6 `.drawio` `DF-04` cubriendo 39 entidades/67 FKs + 11 capturas reales incluyendo `Figura 19 mockup-05b-cv-ats-ejemplo.png`)<br>
**Paquete técnico complementario:** 13 vistas Mermaid en `docs/academic/04-design-diagrams.md`<br>
**Criterio editorial:** APA 7.ª edición (márgenes `25,4 mm`, A4, ≥300 DPI efectivos en diagramas e infografía), sujeto a las convenciones del Instituto Tecnológico Beltrán

> El documento Markdown (`DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`) y el manifiesto declarativo (`scripts/docs-build/figures.manifest.json`) son la fuente canónica. Nunca corregir cifras únicamente en el DOCX/PDF.

> **Estado de entrada reconciliado (7 de diciembre de 2026 — Constitución v2.1.0).** La memoria fuente se encuentra consolidada en **`v3.2`** (`882a797`, `84` págs., `30` figuras APA 7, `38` referencias, portada con logo OneITB y coautores) con **39 entidades (`DbSet`) / 67 FKs / 38 migraciones** (0 deriva EF Core), línea base certificada sobre árbol limpio `305fe2b`/`55156ca` de **`837/837` pruebas core** (`417` xUnit + `420` Vitest en `72` suites) + **`11/11` `GOB12SqlConcurrency`** en SQL Server 2022 + smoke HTTP `6/6`, auditoría manual en vivo de los **6 roles institucionales** (`MOD-00`) y **11 capturas reales** (`mockup-01..10.png` + `mockup-05b-cv-ats-ejemplo.png`). Los 16 binarios legados huérfanos ya fueron retirados (`5ea6b18`). La defensa original del 7 de agosto de 2026 no se realizó (antecedente histórico); la **mesa oficial quedó aceptada en SIU Guaraní para el viernes 11 de diciembre de 2026, de 18:00 a 22:00** (*Tercer Turno Diciembre 2026 · PP3 Regular TN · ISFT N.º 197 Sede Avellaneda*).

---

## 1. PREPARACIÓN Y HERRAMIENTAS

Todas las opciones indicadas en esta guía disponen de una modalidad completamente gratuita.

| Herramienta | Uso principal | Modalidad gratuita |
|---|---|---|
| [Visual Studio Code](https://code.visualstudio.com/) | Revisar el Markdown y abrir su vista previa | Aplicación gratuita para Windows, Linux y macOS |
| [Pandoc](https://pandoc.org/installing.html) | Convertir Markdown a `.docx` | Software libre y gratuito |
| [Mermaid Live Editor](https://mermaid.live/) | Renderizar y exportar los diagramas Mermaid | Aplicación web gratuita, sin cuenta obligatoria |
| [Markdown Preview Mermaid Support](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-mermaid) | Visualizar bloques Mermaid cuando la vista previa instalada no los renderiza | Extensión gratuita y opcional; comprobar primero la vista previa nativa |
| [Draw.io / diagrams.net](https://app.diagrams.net/) | Recrear diagramas con control visual completo | Aplicación web gratuita |
| [LibreOffice Writer](https://www.libreoffice.org/download/download-libreoffice/) | Editar `.docx` y exportar a PDF sin licencia comercial | Suite de escritorio libre y gratuita |
| [Word para la Web](https://www.microsoft365.com/launch/word) | Editar `.docx` desde el navegador | Versión web gratuita con una cuenta Microsoft |

### 1.1 Preparar el espacio de trabajo

1. Abrir una terminal de PowerShell en la raíz del repositorio `OneITB23`.
2. Confirmar que el documento fuente existe:

```powershell
Test-Path ".\docs\entrega_final\DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md"
```

3. Confirmar la estructura de carpetas de fuentes editables, renders y salida:

```powershell
Test-Path ".\docs\entrega_final\diagramas_fuente\memoria"
Test-Path ".\docs\entrega_final\diagramas_fuente\drawio"
Test-Path ".\docs\entrega_final\diagramas"
Test-Path ".\docs\entrega_final\assets\mockups"
Test-Path ".\scripts\docs-build\build-all.ps1"
```

4. La copia transitoria `DOCUMENTO_MAQUETACION.md` ya **no se copia ni edita manualmente**: la genera de forma determinista `scripts/docs-build/build-docx.mjs` resolviendo las **30 directivas `<!-- FIGURE_SLOT:<slot> -->`** desde `scripts/docs-build/figures.manifest.json`, manteniendo intacto `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`.
5. Comprobar disponibilidad de herramientas locales (`node`, `pandoc` y Microsoft Office Word/PowerPoint COM):

```powershell
node -v
pandoc --version | Select-Object -First 1
```

### 1.2 Catálogo Canónico de 30 Figuras APA 7 (`FIGURE_MANIFEST.md` v3.2)

`DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` v3.2 ya **no incrusta código Mermaid**; en su lugar utiliza exactamente **30 marcadores `<!-- FIGURE_SLOT:<slot> -->`** mapeados 1:1 en `scripts/docs-build/figures.manifest.json` y documentados en `docs/entrega_final/diagramas_fuente/FIGURE_MANIFEST.md`:

- **Infografía institucional y de interacción (Figuras 1–2):**
  1. `assets/oneitb-infografia-v3.png` (fuente editable `assets/fuentes/oneitb-infografia-v3.html`, `2480×3508 px`, 300 DPI A4)
  2. `diagramas/01-infografia-interaccion-alumno.png` (`.mmd` + `.svg`, `3x`)
- **Casos de uso modularizados por actor (Figuras 3–7 — 5 vistas Mermaid `3x`):**
  3. `diagramas/02a-casos-uso-estudiante.png`
  4. `diagramas/02b-casos-uso-profesor.png`
  5. `diagramas/02c-casos-uso-egresado.png`
  6. `diagramas/02d-casos-uso-administracion.png`
  7. `diagramas/02e-casos-uso-empleador.png`
- **Secuencias autenticadas (Figuras 8–9 — 2 vistas Mermaid `3x`):**
  8. `diagramas/05-secuencia-registro.png`
  9. `diagramas/06-secuencia-inicio-sesion.png` (ramas separadas: BCrypt, Magic Link `loginWithMagicLink(token)` y Microsoft Entra ID PKCE)
- **Modelo de datos EF Core (39 `DbSet`s / 67 FKs) y Clases de Dominio (Figuras 10–13):**
  10. `diagramas/07a-der-identidad-cv-empleabilidad.png` (`.drawio` editable + PNG Crow's Foot `2720×3440 px` vía `scripts/docs-build/generate-df04-diagrams.mjs`)
  11. `diagramas/07b-der-social-mensajeria-moderacion.png` (`.drawio` + PNG Crow's Foot `2720×3440 px`)
  12. `diagramas/07c-der-academico-comisiones-auditoria.png` (`.drawio` + PNG Crow's Foot `2720×3440 px`)
  13. `diagramas/07d-diagrama-clases-dominio.png` (Mermaid `07c-diagrama-clases-dominio.mmd`, `3x`)
- **11 capturas reales de interfaz en Clean Tech Light (Figuras 14–24 — `MOD-04` + `v3.2`):**
  14–18. `assets/mockups/mockup-01-landing.png` a `mockup-05-perfil.png`
  19. `assets/mockups/mockup-05b-cv-ats-ejemplo.png` *(ejemplo impreso CV ATS A4 incorporado en `v3.2`)*
  20–24. `assets/mockups/mockup-06-academico.png` a `mockup-10-admin.png`
- **Arquitectura y calendarización (Figuras 25–27 — 3 vistas Mermaid `3x`):**
  25. `diagramas/08-arquitectura-componentes.png`
  26. `diagramas/09-arquitectura-despliegue.png`
  27. `diagramas/10-calendarizacion-gantt.png`
- **Gráficos de gestión en Anexo §7.10 (Figuras 28–30 — 3 fuentes `.drawio` `DF-04`):**
  28. `diagramas/11-cronograma-macro-2023-2026.png` (`2400×1500 px`, reconstrucción histórica)
  29. `diagramas/12-calendario-scrum-dos-semanas.png` (`2400×1500 px`, cadencia metodológica de referencia)
  30. `diagramas/13-red-pert-ruta-critica.png` (`2400×1500 px`, planificación de cierre hacia la mesa)

> **No mezclar inventarios.** Los diagramas técnicos de `docs/academic/04-design-diagrams.md` constituyen la referencia arquitectónica del repositorio y se mantienen sincronizados con las 39 entidades / 67 FKs, mientras el orden oficial de inserción en la Memoria Técnica es estrictamente `Figura 1` a `Figura 30` según `scripts/docs-build/figures.manifest.json`. Los 16 binarios heredados previos fueron retirados en `5ea6b18`.

### 1.3 Actualizaciones técnicas incorporadas

La versión `v3.2` del documento ya incluye las siguientes decisiones. No deben revertirse durante la maquetación:

| Actualización | Criterio de cierre |
|---|---|
| Líneas UML normalizadas | Los diagramas Mermaid utilizan conectores ortogonales y tema base de alto contraste exportado a `3x` (≥300 DPI) |
| Casos de uso modularizados por actor | 5 vistas independientes por rol institucional (`Figuras 3–7`), sin sobrecarga visual |
| Interacciones autenticadas | Secuencias separadas para registro (`Figura 8`) e inicio de sesión (`Figura 9`: BCrypt, Magic Link `loginWithMagicLink` y Microsoft Entra ID PKCE) |
| DER normalizado (39 entidades / 67 FKs) | 3 vistas de 13 entidades (`Figuras 10–12`) con conectores visuales ortogonales Crow's Foot y `.drawio` equivalentes generados por `scripts/docs-build/generate-df04-diagrams.mjs` + Diagrama de Clases (`Figura 13`) |
| Capturas reales intercaladas (`MOD-04` + `v3.2`) | **11 capturas reales** en Clean Tech Light (`Figuras 14–24`, incluyendo `Figura 19 mockup-05b-cv-ats-ejemplo.png`) integradas en §3.5 |
| Calendarización y gestión honestas | Gantt con contraste WCAG AA (`Figura 27`) + Cronograma Macro, Calendario Scrum y Red PERT en §7.10 (`Figuras 28–30`) |
| Rigor académico APA 7 | Tablas numeradas APA 7 y **38 referencias bibliográficas** exactas 1:1 en `v3.2` (`882a797`) |
| Cierre de autorización Spec 201 y brechas `GAP-*` | Registro Student-only, Profesor acotado por carrera, privacidad Follow y brechas abiertas `GAP-FILE-01`, `GAP-INFRA-01`, `GAP-OPS-01` explícitas |
| Infraestructura verificable | Cadena SQL productiva externa sin trust bypass predeterminado, probes separados live/ready y corrida `GOB12SqlConcurrency` separada |

### 1.4 Plan de trabajo y compuertas modulares (`PLAN_MODULAR_DOCUMENTACION_FINAL.md`)

Las estimaciones presuponen congelamiento funcional (`Code Freeze`). Los identificadores vinculan los módulos `MOD-00` a `MOD-08` con las compuertas `DF-01` a `DF-08` de `docs/project_docs/ROADMAP.md`:

| Orden | ID | Trabajo | Estimación | Salida verificable |
|---:|---|---|---:|---|
| 1 | `DF-01` | Confirmar portada y datos institucionales precargados | 20-30 min | Portada centrada APA 7 con `logo-beltran-oficial.jpg`, `logo-ba-educacion.jpg`, `logo-oneitb.png`, coautores y mesa oficial `11/12/2026` |
| 2 | `DF-03` | Exportar los 12 diagramas Mermaid a `3x` + infografía HTML/CSS 300 DPI | 2-3 h | 12 SVG/PNG `3x` + infografía `2480×3508 px` verificados visualmente |
| 3 | `DF-04` | Generar 6 `.drawio` editables y PNGs ≥300 DPI (3 vistas DER + 3 gráficos de gestión) | 4-6 h | `scripts/docs-build/generate-df04-diagrams.mjs` + 6 `.drawio` + 6 PNGs |
| 4 | `MOD-04` | Capturar pantallas reales en Clean Tech Light | 2-3 h | 11 PNGs reales (`mockup-01..10.png` + `mockup-05b-cv-ats-ejemplo.png`) |
| 5 | `DF-05` | Compilar Memoria `v3.2` DOCX + plantilla APA 7 vía `build-all.ps1` | 1-2 h | `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` + `.provenance.json` |
| 6 | `DF-06` | Auditar 100 % de páginas del PDF en 4 pasadas por rango | 2-3 h | `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf` + actas vinculadas a SHA-256 |
| 7 | `DF-07` | Sincronizar presentación PPTX/PDF y regenerar Paquete Maestro | 2-3 h | `OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf` (14/14) y `OneITB23-Paquete-maestro.pdf` |
| 8 | `DF-08` | Preparar guion, contingencia y 2 ensayos cronometrados | 1-2 h | Dos ensayos reales (22-25 min) registrados por el expositor |

**Ruta crítica documental:** `MOD-00 (SHA limpio) -> MOD-04 -> MOD-05 -> MOD-06 -> MOD-07 -> MOD-08`.
Los 12 diagramas Mermaid y los 6 gráficos `DF-04` (`MOD-02`/`MOD-03`) se producen en paralelo y se reconcilian en la compuerta previa a `MOD-06`.

### 1.5 Orden de congelamiento y aprobación

No avanzar por fecha solamente. Cada gate debe estar aprobado antes de producir el siguiente artefacto:

| Gate | Condición de entrada | Evidencia de salida |
|---|---|---|
| A. Contenido | Memoria Markdown `v3.2` normalizada | Portada confirmada (`11/12/2026`), cifras contrastadas (`837/837` + `11/11` SQL) y `git diff --check` limpio |
| B. Figuras | Gate A aprobado | **30 figuras** APA 7 numeradas (`Figura 1`–`30`), ≥300 DPI efectivos en diagramas, legibles en A4, con fuentes editables `.mmd`/`.drawio`/`.html` |
| C. DOCX | Gates A y B aprobados | Índice actualizado, estilos APA 7 (`configure-reference.ps1`), tablas `tblHeader`/`cantSplit`, 0 slots residuales y 0 fugas editoriales |
| D. PDF e imprenta | Gate C aprobado | PDF auditado en pasadas por rangos (delta visual `v3.2` completo), `.provenance.json` con SHA-256, copia abierta en otro visor y orden de impresión (`LG-01`) |

La fecha objetivo original de agosto 2026 quedó vencida y la mesa del 7 de agosto no se realizó (antecedente histórico). La **mesa oficial vigente aceptada en SIU Guaraní es el viernes 11 de diciembre de 2026, de 18:00 a 22:00**.

---

## 2. GESTIÓN DE DIAGRAMAS (`DF-03` y `DF-04`)

El cuerpo canónico `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` ya no contiene bloques ` ```mermaid ` incrustados: cada gráfico se administra como fuente editable bajo `docs/entrega_final/diagramas_fuente/` y se inyecta mediante su marcador `<!-- FIGURE_SLOT:<slot> -->`. La descripción exhaustiva debajo de cada familia de diagramas se conserva íntegra para accesibilidad y trazabilidad académica.

### 2.1 Pipeline Reproducible de Diagramas (Método Canónico)

1. **Diagramas Mermaid (12 fuentes `.mmd` en `diagramas_fuente/memoria/`):**
   - Compilar siempre a escala `3x` con fondo blanco (`-s 3 -b white`) en SVG + PNG hacia `docs/entrega_final/diagramas/`.
   - Aplicar `fix_mermaid_zorder` en `08-arquitectura-componentes.svg` antes de rasterizar para garantizar etiquetas opacas por encima de las flechas.
2. **Diagramas `DF-04` editables en Draw.io (6 fuentes `.drawio` + PNG ≥300 DPI):**
   - Ejecutar `node scripts/docs-build/generate-df04-diagrams.mjs` (acepta `--dry-run`).
   - Genera de forma equivalente tanto los 6 archivos `.drawio` (`diagramas_fuente/drawio/`) como los 6 PNGs de alta resolución (`07a`–`07c` a `2720×3440 px` con conectores ortogonales Crow's Foot y `11`–`13` a `2400×1500 px`).
3. **Infografía institucional A4 (Figura 1):**
   - Fuente editable `docs/entrega_final/assets/fuentes/oneitb-infografia-v3.html` rasterizada vía Chrome Headless a `2480×3508 px` (`assets/oneitb-infografia-v3.png`).
4. **11 capturas reales (Figuras 14–24):**
   - Ejecutadas siguiendo `docs/entrega_final/modulos/MOD-04_GUION_CAPTURAS_HD.md` en Clean Tech Light (incluyendo `Figura 19 mockup-05b-cv-ats-ejemplo.png` incorporada en `v3.2`).

### 2.2 Controles UML y visuales obligatorios

| Familia | Control requerido antes de compilar el DOCX |
|---|---|
| Infografía y arquitectura (`Fig. 1–2, 25–26`) | Conectores limpios, 6 roles en español, versiones exactas del stack y `z-order` sin solapamientos |
| Casos de uso (`Fig. 3–7`) | 5 vistas desacopladas por actor, límites de sistema claros y sin cruces innecesarios |
| Secuencias (`Fig. 8–9`) | Orden vertical, activaciones, respuestas discontinuas y ramas separadas en login (BCrypt, Magic Link `loginWithMagicLink` y Microsoft Entra ID PKCE) |
| DER y Clases (`Fig. 10–13`) | 39 entidades / 67 FKs exactas contra `OneItbContextModelSnapshot.cs`, Crow's Foot visual ortogonal, cero recortes de texto, restricción XOR de `SocialAttachments` y `Subject.Id : int` |
| Capturas HD (`Fig. 14–24`) | Correspondencia 1:1 ruta ↔ archivo (incl. `Fig. 19 mockup-05b-cv-ats-ejemplo.png`), 0 errores consola, 0 secretos/JWTs, Clean Tech Light |
| Gantt y Gestión (`Fig. 27–30`) | Contraste WCAG AA, reconstrucción histórica 2023–2026, Scrum de referencia y PERT de cierre |

### 2.3 Reglas de inyección APA 7 (`<!-- FIGURE_SLOT:<slot> -->`)

`scripts/docs-build/build-docx.mjs` reemplaza automáticamente los **30 marcadores `<!-- FIGURE_SLOT:<slot> -->`** siguiendo `scripts/docs-build/figures.manifest.json`:

1. Numeración continua e ininterrumpida de **Figura 1** a **Figura 30** (incluyendo §7.10).
2. **Figura N** en negrita y título en cursiva sobre la imagen; `*Nota.*` inmediatamente debajo.
3. Compilación con `--from=markdown-implicit_figures` para impedir subtítulos duplicados debajo de imágenes o logos.
4. Ningún bloque `mermaid` ni marcador `FIGURE_SLOT` residual puede sobrevivir en el DOCX/PDF final (control *fail-fast* en `build-docx.mjs`).

---

## 3. CONVERSIÓN DE MARKDOWN A WORD (.docx)

La conversión se ejecuta de forma automatizada mediante `scripts/docs-build/build-all.ps1`, que genera `DOCUMENTO_MAQUETACION.md`, resuelve las **30 figuras**, invoca Pandoc con la plantilla APA 7 y ejecuta el posprocesamiento Word COM + exportación PDF + `.provenance.json`.

### Alternativa A: Pipeline Automatizado Versionado (`scripts/docs-build/` — Método Canónico)

**Recomendada siempre** para reproducibilidad criptográfica y cumplimiento APA 7 determinista (`MOD-05A` / `MOD-06`). Reemplaza las corridas manuales y scripts efímeros previos:

```powershell
# 1. Validación en seco (verifica 30/30 activos, 0 Mermaid, 0 fugas meta-editoriales)
& "scripts/docs-build/build-all.ps1" `
  -Version "3.2" `
  -CutoffDate "Diciembre de 2026" `
  -OutName "OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL" `
  -DryRun

# 2. Compilación oficial completa (reconstruye plantilla APA 7 + DOCX + Word COM + PDF + provenance.json)
& "scripts/docs-build/build-all.ps1" `
  -Version "3.2" `
  -CutoffDate "Diciembre de 2026" `
  -OutName "OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL" `
  -RebuildReference

# 3. Sincronización de defensa y Paquete Maestro (MOD-07)
& "scripts/docs-build/sync-defense-deck.ps1"
node scripts/docs-build/build-master-packet.mjs --version "3.2" --cutoff-date "Diciembre de 2026" --sha "<SHA_LIMPIO>"
```

Para pruebas de maquetación en staging sin sobrescribir `docs/entrega_final/salida/`, suministrar `-OutDir`, `-MaquetacionPath` y `-ReferencePath` apuntando a `scratch/preview_v3/`. Pandoc se invoca siempre con `--from=markdown-implicit_figures` para impedir subtítulos duplicados debajo de imágenes y logos.

**Ventajas:**

- Automatiza el 100 % de las 30 figuras APA 7, márgenes `25,4 mm`, tablas `tblHeader`/`cantSplit`, sangría francesa `1,27 cm` en §8 y TOC nativo.
- Emite hashes SHA-256 reproducibles en `<OutName>.provenance.json`.
- Permite pre-auditar las páginas renderizadas vía `pdftoppm` antes de tocar binarios oficiales.

**Desventajas:**

- Requiere Node.js, Pandoc y Microsoft Office (Word/PowerPoint COM) en Windows.
- Los diagramas deben haberse convertido previamente en imágenes.

### Alternativa B: Método de copiado estructurado

**Recomendada cuando:** se prefiere controlar visualmente cada sección o no se desea instalar Pandoc.

1. Abrir `DOCUMENTO_MAQUETACION.md` en Visual Studio Code.
2. Presionar `Ctrl+Shift+V` para abrir la vista previa renderizada.
3. Crear un documento vacío en LibreOffice Writer o Word para la Web.
4. Copiar el documento por secciones desde la vista previa, no todo de una vez.
5. Pegar conservando el formato de origen.
6. Asignar explícitamente los estilos:
   - título principal: `Título`;
   - secciones numeradas: `Título 1`;
   - subsecciones: `Título 2`;
   - apartados menores: `Título 3`;
   - desarrollo: `Texto del cuerpo` o `Normal`.
7. Insertar manualmente las **30 figuras** (`Figura 1`–`30`) siguiendo `FIGURE_MANIFEST.md` mediante **Insertar > Imagen**.
8. Volver a aplicar las leyendas y notas de cada figura.
9. Insertar una tabla de contenido automática basada en los estilos de título.

**Ventajas:**

- No requiere herramientas adicionales fuera del editor y la suite ofimática.
- Permite revisar el aspecto visual mientras se incorpora cada sección.

**Desventajas:**

- Es más lento y propenso a inconsistencias.
- El copiado puede introducir tamaños, espacios o fuentes diferentes.
- Las tablas y los enlaces requieren una revisión individual.

---

## 4. APLICACIÓN ESTRICTA DE NORMAS APA 7 EN WORD

Estas reglas deben aplicarse al `.docx` resultante. Si la plantilla oficial del Instituto Tecnológico Beltrán establece una condición diferente, la exigencia institucional prevalece y la excepción debe mantenerse de forma consistente.

### 4.1 Configurar la página

1. Seleccionar papel **A4**.
2. Establecer márgenes de **2,54 cm** en los cuatro lados.
3. Mantener orientación vertical para el documento.
4. Usar orientación horizontal solo en páginas aisladas donde un DER o diagrama técnico resulte ilegible en vertical.
5. Insertar el número de página en el margen superior derecho.
6. Evitar encabezados decorativos, bordes de página y fondos de color salvo exigencia institucional.

### 4.2 Configurar tipografía y estilos

Elegir una sola combinación y mantenerla en todo el documento:

- **Times New Roman, 12 puntos**, o
- **Arial, 11 puntos**.

Procedimiento:

1. Modificar el estilo `Normal` o `Texto del cuerpo`.
2. Asignar la fuente elegida.
3. Establecer alineación a la izquierda. No justificar si la institución no lo exige.
4. Configurar interlineado **doble (2,0)**.
5. Establecer espaciado anterior y posterior en **0 puntos** para los párrafos de desarrollo.
6. Evitar líneas en blanco utilizadas manualmente para separar párrafos.
7. Modificar los estilos `Título 1`, `Título 2` y `Título 3` sin alterar la numeración institucional de las secciones.

### 4.3 Sangría de los párrafos

1. Seleccionar los párrafos narrativos de desarrollo.
2. Abrir las opciones avanzadas de **Párrafo**.
3. Elegir **Sangría especial > Primera línea**.
4. Establecer **1,27 cm**.
5. No aplicar esta sangría a:
   - títulos y subtítulos;
   - tablas y leyendas de figuras;
   - citas en bloque;
   - entradas de la bibliografía;
   - listas con viñetas o numeración.

### 4.4 Sangría francesa en referencias

1. Ir a `8. REFERENCIAS BIBLIOGRÁFICAS`.
2. Seleccionar solamente las referencias, sin incluir el título de la sección ni la nota editorial.
3. Abrir las opciones de **Párrafo**.
4. Elegir **Sangría especial > Francesa**.
5. Establecer **1,27 cm**.
6. Mantener interlineado doble y cero puntos de espacio adicional entre referencias.
7. Verificar que la lista permanezca en orden alfabético y sin viñetas ni numeración.
8. Confirmar que las URL funcionen y no terminen con signos de puntuación ajenos al enlace.

### 4.5 Insertar y revisar figuras

1. Eliminar del documento final cualquier bloque de código Mermaid residual.
2. Insertar los PNG exportados en el lugar correspondiente.
3. Conservar los SVG y archivos `.drawio` como fuentes editables, aunque no se inserten en Word.
4. Mantener cada imagen dentro de los márgenes y bloquear su relación de aspecto.
5. No estirar una imagen de manera independiente en ancho y alto.
6. Aplicar el formato APA definido en la sección 2.3: número, título, imagen y nota.
7. Activar la opción **Mantener con el siguiente** para que el número y el título no queden separados de la figura.
8. Agregar texto alternativo a cada imagen para mejorar la accesibilidad.
9. Comprobar la legibilidad al 100 % de zoom y en una impresión de prueba.

### 4.6 Portada, índice y saltos

1. Completar la portada con los datos oficiales requeridos por la institución: título, estudiante, carrera, asignatura, docente y fecha.
2. Insertar un salto de página después de la portada.
3. Colocar la tabla de contenido en una página propia.
4. Actualizar la tabla completa después de cualquier cambio de títulos o paginación.
5. Usar saltos de página reales; no acumular líneas vacías.
6. Evitar títulos aislados al final de una página mediante las opciones **Mantener con el siguiente** y **Control de líneas viudas y huérfanas**.
7. Revisar que tablas y figuras no se corten entre páginas.

### 4.7 Exportar a PDF

#### Opción A: Exportación desde el editor

- En LibreOffice Writer: **Archivo > Exportar como > Exportar como PDF**.
- En Word para la Web: **Archivo > Guardar como > Descargar como PDF**.

**Ventaja:** conserva enlaces y estructura con mayor fidelidad.<br>
**Desventaja:** cualquier defecto del `.docx` también aparecerá en el PDF.

#### Opción B: Impresión virtual a PDF

1. Elegir **Archivo > Imprimir**.
2. Seleccionar una impresora PDF del sistema, por ejemplo **Microsoft Print to PDF**.
3. Usar papel A4 y escala del 100 %.

**Ventaja:** reproduce con precisión la salida de impresión.<br>
**Desventaja:** puede perder marcadores de navegación, enlaces internos o metadatos.

La opción A es la recomendada para la entrega digital. La opción B resulta útil como control de impresión.

### 4.8 Lista de control final

Antes de entregar, comprobar:

- [ ] La portada contiene datos personales e institucionales correctos.
- [ ] El índice coincide con los títulos y números de página.
- [ ] El documento usa A4 y márgenes de 2,54 cm.
- [ ] La fuente y el tamaño son uniformes.
- [ ] Los párrafos tienen interlineado doble y sangría de primera línea de 1,27 cm.
- [ ] Las referencias tienen sangría francesa de 1,27 cm.
- [ ] No quedan bloques `mermaid`, rutas locales ni instrucciones editoriales visibles.
- [ ] Las **30 figuras** (`Figura 1`–`30`) están numeradas, tituladas, citadas en el texto y son legibles en A4.
- [ ] Los diagramas Mermaid y `DF-04` usan conectores limpios y exportación ≥300 DPI.
- [ ] Los casos de uso permanecen divididos en **5 vistas por actor** (`Figuras 3–7`) y sin cruces innecesarios.
- [ ] Las secuencias conservan activaciones, respuestas discontinuas y ramas separadas en login (BCrypt, Magic Link `loginWithMagicLink` y Microsoft Entra ID PKCE).
- [ ] El DER (3 vistas de 13 entidades = 39 entidades / 67 FKs) utiliza Crow's Foot visual ortogonal, PK/FK exactas contra EF Core y restricción XOR de `SocialAttachments`.
- [ ] El Gantt conserva contraste claro y la Red PERT destaca correctamente la ruta crítica.
- [ ] Water-Scrum-Fall, Cascada y Scrum tienen su cita y referencia bibliográfica correspondiente.
- [ ] Las tablas no se cortan y repiten su encabezado cuando ocupan más de una página.
- [ ] Todos los enlaces funcionan.
- [ ] No aparecen comentarios, control de cambios ni metadatos personales innecesarios.
- [ ] El corrector ortográfico está configurado en español.
- [ ] Cada figura tiene texto alternativo y una nota de elaboración propia cuando corresponde.
- [ ] Las imágenes mantienen nitidez al 100 % y no fueron deformadas al redimensionarlas.
- [ ] El PDF conserva acentos, símbolos, imágenes y numeración.
- [ ] El PDF fue revisado página por página al 100 % de zoom.
- [ ] Se conservaron el Markdown fuente, el `.docx`, el PDF y los archivos editables de los diagramas.

### 4.9 Auditoría final en cuatro pasadas

No intentar revisar todo simultáneamente. Ejecutar cuatro recorridos independientes:

1. **Contenido y trazabilidad:** comparar títulos, requisitos, cifras, nombres de módulos, citas y referencias contra `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`. La maquetación no debe introducir funcionalidades ni cambiar afirmaciones técnicas.
2. **UML y gráficos:** comprobar conectores, cardinalidades, actores, límites de sistema, secuencias, ruta crítica y correspondencia entre cada figura y su descripción exhaustiva.
3. **APA y edición:** revisar portada, jerarquía de títulos, tipografía, interlineado, sangrías, figuras, tablas, citas y bibliografía.
4. **PDF y defensa:** revisar página por página, probar enlaces, buscar texto, verificar índice, marcadores, calidad de imágenes, peso del archivo y legibilidad proyectada en pantalla.

Usar nombres de entrega estables conforme a [EXPORT_CHECKLIST.md](EXPORT_CHECKLIST.md):

```text
OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx
OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf
OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json
```

Evitar nombres como `final_final`, `nuevo`, `corregido2` o equivalentes. La huella criptográfica SHA-256 de entradas, plantilla, DOCX y PDF junto con `WorkingTreeClean`, versión de Office y estado de limpieza COM se genera automáticamente en `<OutName>.provenance.json` mediante `scripts/docs-build/build-all.ps1` (verificable independientemente con `Get-FileHash -Algorithm SHA256`).

La huella no necesita adjuntarse salvo solicitud institucional; se conserva como evidencia de que el archivo revisado coincide con el archivo entregado.

### 4.10 Preflight de imprenta

Antes de enviar el PDF:

1. Abrirlo en un segundo visor y, si es posible, en otro equipo.
2. Confirmar tamaño A4, orientación correcta de páginas especiales y ausencia de hojas
   en blanco no intencionales.
3. Verificar que las fuentes estén incrustadas o sustituidas de forma consistente desde
   las propiedades del PDF.
4. Revisar las figuras al 200 %: no deben pixelarse, cortarse ni invadir márgenes.
5. Imprimir dos páginas de muestra: una con texto/tablas y otra con el DER o una figura
   compleja. Comprobar contraste tanto a color como en escala de grises.
6. Confirmar con la imprenta: impresión preferentemente a color, simple o doble faz,
   gramaje disponible, tipo de tapa, anillado o encuadernación y hora de retiro.
7. Enviar exclusivamente el PDF cuyo SHA-256 fue registrado; no enviar el DOCX como
   fuente de impresión porque puede repaginarse en otro equipo.
8. Al retirar la copia, verificar portada, orientación, orden de páginas, encuadernación
   y legibilidad de al menos tres figuras antes de abandonar la imprenta.

La elección entre simple y doble faz no fue fijada por la cátedra. Debe decidirse por
legibilidad, espesor y recomendación de la imprenta, sin alterar márgenes ni numeración.

### Archivos finales sugeridos

```text
docs/entrega_final/
|-- DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md
|-- GUIA_MAQUETACION_FINAL.md
|-- EXPORT_CHECKLIST.md
|-- plantillas_y_memoria/
|   `-- OneITB23_Pandoc_Reference.docx
|-- assets/
|   |-- logo-beltran-oficial.jpg
|   |-- logo-ba-educacion.jpg
|   |-- logo-oneitb.png
|   |-- oneitb-infografia-v3.png
|   |-- fuentes/oneitb-infografia-v3.html
|   `-- mockups/mockup-01-landing.png .. mockup-10-admin.png + mockup-05b-cv-ats-ejemplo.png (11 capturas reales)
|-- diagramas_fuente/
|   |-- FIGURE_MANIFEST.md
|   |-- memoria/ (12 fuentes .mmd)
|   `-- drawio/  (6 fuentes .drawio: 07a..07c, 11..13)
|-- diagramas/   (renders SVG + PNG >=300 DPI de las 18 vistas técnicas)
`-- salida/
    |-- OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx
    |-- OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf
    `-- OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json
```

El `.docx` debe considerarse el archivo de edición final; el PDF es la versión de entrega. El Markdown permanece como respaldo técnico reproducible.

---

## 5. CIERRE, ENTREGA Y DEFENSA OFICIAL (11/12/2026)

### 5.1 Condiciones oficiales y requisitos de cátedra

La mesa originalmente comunicada para el **viernes 7 de agosto de 2026 a las 09:00** no se realizó (antecedente histórico). La **mesa oficial vigente quedó aceptada en SIU Guaraní para el viernes 11 de diciembre de 2026, de 18:00 a 22:00** (*Tercer Turno Diciembre 2026 · Prácticas Profesionalizantes III Regular TN · ISFT N.º 197 Sede Avellaneda*), manteniendo la duración oficial de **20 a 30 minutos** (exposición, demo y preguntas).

La cátedra confirmó los siguientes requisitos:

1. llevar una presentación en PowerPoint, PDF o formato equivalente;
2. entregar **una copia impresa** de la documentación técnica, preferentemente a color,
   anillada o encuadernada;
3. disponer del sistema, documentación y presentación en formato digital;
4. mantener actualizado y disponible el repositorio;
5. llevar notebook propia con el sistema instalado, configurado y probado, aunque exista
   una computadora institucional;
6. llevar adaptador HDMI compatible porque la disponibilidad institucional no está
   garantizada;
7. llevar un pendrive de contingencia que no deberá entregarse.

El Manual de Usuario no constituye un entregable separado: está integrado en la sección
6 de `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`, conforme a la indicación del presidente
de mesa. No existe otra plantilla institucional obligatoria.

Confirmar el aula y realizar pruebas de proyección/HDMI al llegar el viernes **11/12/2026** dentro del turno **18:00–22:00**.

### 5.2 Paquete mínimo entregable

El paquete académico se considera completo cuando contiene:

1. una copia impresa, preferentemente a color, anillada o encuadernada, de la memoria aprobada (`LG-01`);
2. `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx`, editable, sin comentarios y tras aprobar figuras, campos y revisión visual;
3. `OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf`, idéntico al DOCX aprobado y auditado al **100 % de sus páginas en 4 pasadas** (`MOD-06`);
4. presentación `docs/academic/defense/OneITB23-Defensa.pptx`, su exportación `OneITB23-Diapositivas.pdf` (14 láminas verificadas) y `OneITB23-Paquete-maestro.pdf` regenerado desde `defense-content.json`;
5. las **30 figuras APA 7** (`Figura 1`–`Figura 30`, incluyendo las 11 capturas reales de `MOD-04`/`v3.2` y las 6 fuentes editables `.drawio` de `DF-04`) y sus fuentes editables;
6. el Markdown canónico (`DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md`) y el archivo de procedencia `<OutName>.provenance.json` con hashes SHA-256;
7. registro en `docs/entrega_final/EXPORT_CHECKLIST.md` con el SHA limpio final del candidato integrado (`WorkingTreeClean: true`), sin denominarlo "presentado" antes de una defensa real.

No incluir en el paquete contraseñas demo, secretos, cadenas de conexión, archivos `.env`, buzones SMTP capturados ni datos personales que no sean necesarios.

### 5.3 Control de coherencia con el software

Antes de congelar el DOCX definitivo, contrastar como mínimo estas afirmaciones:

| Afirmación documental | Fuente de comprobación |
|---|---|
| 100 % global y 117/117 ítems | `docs/project_docs/ROADMAP.md` |
| Separación exacta de cortes por SHA y estado del árbol (`37ed360` `785`, `6cd5295` `803`, `5b09284` `816`, `1b92b58` `829`, corte integrado final `release/2026-11-19-etapa-final-code-freeze` `837` con `WorkingTreeClean: true`) + corrida independiente `GOB12SqlConcurrency` (`11/11`) en mismo SHA | Constitución `v2.1.0` §IX, `CANDIDATE_MANIFEST_RC.md`, `ROADMAP.md` y preflight certificado |
| 39 entidades (`DbSet`) / 39 tablas / 67 FKs / 38 migraciones fuente sin drift | `OneItbContext.cs`, `OneItbContextModelSnapshot.cs` y `dotnet ef migrations has-pending-model-changes` |
| Backup, migraciones canónicas, seed doble idempotente y seis roles | evidencia de Spec 196, Runbook y auditoría final |
| Redis local y SMTP Mailpit verificados (`CF-03`), 6 roles (`CF-04`) y realtime multi-sesión (`CF-05`) | evidencias `CF-03`–`CF-06` y regresión post-`MOD-00` |
| Microsoft Entra aceptado hasta onboarding/muro; cierre integral y `PR-*` externos pendientes | Roadmap y `FINAL_AUDIT_REPORT.md` |
| 6 brechas `GAP-*` explícitas (`GAP-AUTH-01/02`, `GAP-PRIV-01`, `GAP-FILE-01`, `GAP-INFRA-01`, `GAP-OPS-01`) | `AGENTS.md §3` y §5.3 de la memoria |
| Release Candidate académico y `core-web/` regenerado tras cierre | §7.8 de la memoria y `AGENTS.md §8` |

Si una nueva ejecución cambia una cifra, actualizar primero el Roadmap y la evidencia,
después la memoria y por último el DOCX/PDF. Nunca corregir solo el archivo Word.

### 5.4 Ensayo técnico de la defensa

La duración oficial es de **20 a 30 minutos**. Preparar un recorrido interno de
**22 a 25 minutos** para conservar margen de transición y evitar excederse antes de las
preguntas:

1. **Problema institucional y objetivo (2 min):** fragmentación académica y propuesta
   OneITB23.
2. **Alcance, actores y módulos (2 min):** roles, límites y recorrido general.
3. **Arquitectura y seguridad (3 min):** React/Apollo, GraphQL/Hot Chocolate, EF
   Core/SQL Server, autenticación y
   adaptadores externos.
4. **Demostración funcional (10-12 min):** identidad, muro multimedia, módulo académico,
   chat/notificaciones, moderación y Bolsa de Trabajo.
5. **Calidad y evidencia (3 min):** autorización declarativa, uploads, paginación,
   aislamiento de sesión, pruebas y auditoría.
6. **Estado y evolución (2 min):** Release Candidate académico, gates externos y
   próximos pasos.

Ejecutar al menos un ensayo con cronómetro y otro utilizando únicamente el material de
respaldo. La demostración debe poder continuar si falla Internet.

### 5.5 Plan de contingencia

Preparar la notebook propia con cargador y adaptador HDMI. La computadora institucional
se considera respaldo y no entorno principal. Conservar localmente y en un pendrive, en
una carpeta separada de los secretos:

- PDF final y una copia en almacenamiento removible;
- presentación en PPTX y PDF;
- capturas de los flujos por rol;
- evidencia resumida de tests/builds;
- exportación de los diagramas;
- instrucciones para restaurar Docker SQL y ejecutar el seeder;
- salida sanitizada de `scripts/validate-demo-database.ps1`;
- una copia del commit o tag presentado;
- snapshot offline del repositorio.

Estructura recomendada:

```text
OneITB23_Defensa/
|-- Presentacion/
|   |-- OneITB23-Defensa.pptx
|   |-- OneITB23-Diapositivas.pdf
|   `-- OneITB23-Paquete-maestro.pdf
|-- Documentacion/
|   |-- OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.pdf
|   |-- OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx
|   `-- OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json
|-- Evidencia/
|   |-- EXPORT_CHECKLIST.md
|   `-- capturas-demo/
|-- Repositorio/
|   `-- OneITB23-source.zip
`-- LEEME_DEFENSA.txt
```

No depender de la disponibilidad externa de Microsoft Entra, SMTP público, Cloudinary ni
Redis administrado durante la defensa. La demo controlada debe utilizar cuentas locales,
fallbacks y contenedores ya verificados. El pendrive no se entrega y no debe contener `.env`, secretos, contraseñas,
tokens, cadenas de conexión ni datos personales innecesarios.

El día anterior a una futura mesa y nuevamente en el equipo que se llevará, ejecutar
`scripts/validate-demo-database.ps1`. Conservar el backup verificado en la notebook,
pero **no** copiar archivos `.bak` al pendrive académico ni al repositorio: pueden
contener datos y hashes locales. La contingencia debe apoyarse en el runbook, el código,
las migraciones y capturas de la demostración, no en distribuir la base.

### 5.6 Definition of Done documental

- [ ] Portada e información institucional completadas.
- [ ] **30 figuras** APA 7 (`Figura 1`–`30`) exportadas, numeradas y revisadas visualmente.
- [ ] DER y gráficos de gestión conservan fuentes editables.
- [ ] Documento de maquetación generado desde el Markdown canónico.
- [ ] DOCX validado con estilos APA 7 e índice actualizado.
- [ ] PDF revisado en las cuatro pasadas y sin instrucciones editoriales visibles.
- [ ] Gates A-D aprobados en orden y sin cambios posteriores sobre una fuente ya congelada.
- [ ] Cifras de pruebas, estado y pendientes coinciden con el Roadmap.
- [ ] SHA-256 del PDF generado después de la última corrección.
- [ ] PDF abierto en un segundo equipo y páginas de muestra verificadas antes del tiraje completo.
- [ ] Una copia impresa, preferentemente a color, anillada o encuadernada, preparada para la mesa.
- [ ] Presentación disponible en PPTX y PDF.
- [ ] Notebook, cargador y adaptador HDMI probados.
- [ ] SQL Docker saludable y `scripts/validate-demo-database.ps1` en PASS con seis roles.
- [ ] Pendrive verificado, sin secretos y con sistema, documentación, presentación y snapshot.
- [ ] Repositorio remoto actualizado y futuro corte candidato identificado por SHA.
- [ ] Ensayo cronometrado de 22-25 minutos realizado dentro del rango oficial de 20-30.
- [ ] Horario oficial confirmado (**viernes 11/12/2026, 18:00–22:00**); aula y equipamiento verificados al llegar.
- [ ] Límites externos y plan de contingencia explicados correctamente.

Solo después de completar esta lista debe utilizarse la palabra **final** en el nombre
del paquete institucional.
