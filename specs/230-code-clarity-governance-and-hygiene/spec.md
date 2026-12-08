# Feature Specification: Spec 230 — Gobernanza de Claridad de Código, Higiene M0 y Pilotos

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Implemented & Stabilized *(Pilotos Modo L validados, Constitución `v2.2.0` Principio XI ratificada `R3` por `6.2 Astra`, higiene M0 verificada y `speckit-stabilize` `9/9` PASS; pendiente solo commit autorizado en rama dedicada)*
**Input**: Formalizar el estándar de comentarios breves de 1 línea (`origen -> acción -> destino`), reglas seguras de ordenamiento *top-down*, cláusula constitucional `v2.2.0` (Principio XI), minuta obligatoria automática en `docs/audit/DEVELOPMENT_LOG.md`, cierre documental de higiene M0 y dos pilotos de validación (1 frontend + 1 backend).

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Estándar único y pilotos sin regresión (Priority: P1)
Como titular/desarrollador que estudia y presenta OneITB23, quiero validar el estándar de comentario de una línea sobre un archivo pequeño de frontend y uno de backend antes de extenderlo a los 312 archivos, comprobando cero cambios de comportamiento.

**Why this priority**: Permite calibrar la regla con evidencia real antes de enmendar la Constitución y escalar a las Specs 231–242.
**Independent Test**: Comentar `FrontEnd/OneItb-FE/src/utils/safeInternalPath.js` y `API Graphql/OneITB/Controllers/MessageAttachmentsController.cs`, comparar estructura AST sin comentarios, correr builds + tests focalizados + `oxlint@1.94.0` y ratificar con Codex `6.2 Astra`.

**Acceptance Scenarios**:
1. **Given** el archivo `safeInternalPath.js`, **When** se añade el comentario de 1 línea `origen -> acción -> destino` (`<= 110` caracteres), **Then** el build Vite, `safeInternalPath.test.js` y `oxlint@1.94.0` pasan sin errores ni cambios funcionales.
2. **Given** el archivo `MessageAttachmentsController.cs`, **When** se añade comentario de 1 línea a sus acciones/helpers elegibles, **Then** `dotnet build -c Release` y `PrivateMessageAttachmentTests` pasan en verde y las citas de línea en `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md` se verifican.

---

### User Story 2 — Enmienda Constitucional `v2.2.0` y Minuta Automática Obligatoria (Priority: P1)
Como equipo multi-agente (Local AGY + Codex), quiero formalizar el **Principio XI (Claridad del flujo)** en `.specify/memory/constitution.md` y reforzar el cierre de cada spec para que **nunca se omita registrar la minuta en `docs/audit/DEVELOPMENT_LOG.md`**.

**Why this priority**: Garantiza gobernanza duradera y trazabilidad automática en cada corrida futura.
**Independent Test**: Inspeccionar `.specify/memory/constitution.md` (`v2.2.0`), `AGENTS.md` y `GUIA_SPECKIT.md`, verificando `git diff --check = 0` y ratificación `Pool A · 6.2 Astra`.

---

### User Story 3 — Cierre Documental de Higiene Estructural M0 (Priority: P2)
Como titular, quiero mantener el repositorio sin carpetas vacías duplicadas ni archivos lock temporales de Word, y dejar documentadas las decisiones sobre artefactos locales opcionales (`scripts/scratch/`, `copilot-instructions.md`).

### Edge Cases
- No alterar comportamiento en tiempo de ejecución ni firmas públicas/GraphQL/EF.
- Ejecutar sobre la rama dedicada `feature/2026-12-08-code-clarity-final-polish` para preservar `release/2026-11-19-etapa-final-code-freeze` intacta hasta la recertificación final en Spec 243.
- Verificar ausencia de usos de `CallerLineNumber` en archivos C# tocados.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Definir el formato único `// <origen> -> <verbo + decisión> -> <destino>` con tope de `110` caracteres (español + identificadores técnicos en inglés).
- **FR-002**: Definir exclusiones explícitas (DTOs/POCOs declarativos, getters triviales, `Migrations/`, `Tests/`, `*.test.*`, callbacks evidentes).
- **FR-003**: Validar dos pilotos reales (`safeInternalPath.js` y `MessageAttachmentsController.cs`) en modo `L` con criterio falsable de `0` cambios funcionales.
- **FR-004**: Enmendar `.specify/memory/constitution.md` a `v2.2.0` incorporando el **Principio XI (Claridad del flujo)** y propagar a `AGENTS.md` / `GUIA_SPECKIT.md`.
- **FR-005**: Exigir en el cierre de todas las Specs `230–243` la minuta inmediata en `docs/audit/DEVELOPMENT_LOG.md`, cierre `speckit-stabilize`, auditoría `R2` dosificada (`6.2 Sol` o `6.2 Astra`) y `/compact` preventivo.
- **FR-006**: Documentar el cierre de Módulo 0 (6 carpetas vacías y 3 locks Word retirados; política de `scripts/scratch/` y `.github/copilot-instructions.md`).

## Success Criteria *(mandatory)*
- **SC-001**: Ambos pilotos compilan y pasan sus suites focalizadas + `oxlint@1.94.0` con `0` cambios funcionales.
- **SC-002**: Constitución `v2.2.0` y guías sincronizadas con `git diff --check = 0` y ratificación `Pool A · 6.2 Astra`.
- **SC-003**: Minuta de Spec 230 registrada al inicio de `docs/audit/DEVELOPMENT_LOG.md` y `speckit-stabilize` aprobado antes de activar Spec 231.