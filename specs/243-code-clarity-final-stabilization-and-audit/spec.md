# Feature Specification: Spec 243 — Estabilización Final, Recertificación Same-SHA y Cierre del Programa (Specs 230–242)

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Compuerta final del programa de claridad de código)*
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Recertificación dual-stack completa sobre el SHA final limpio (Priority: P1)
Como titular, quiero confirmar que tras completar las Specs 230–242 el sistema entero mantiene intacta su línea base certificada (**837/837** core = **417** xUnit + **420** Vitest en 72 suites, `oxlint@1.94.0` 0/0, 0 drift EF Core y **11/11** `GOB12SqlConcurrency` por separado en SQL Server 2022).

**Why this priority**: Garantiza bajo Constitución §IX que el programa completo de comentarios y reordenamiento introdujo **0** regresiones.
**Independent Test**: Tras completar las tareas de cierre y marcar `tasks.md` en `[x]`, ejecutar `preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"` sobre el SHA limpio (`WorkingTreeClean: true`) y ejecutar `GOB12SqlConcurrency` por separado con `ONEITB_RUN_GOB12_SQL='true'` y `ONEITB_GOB12_SQL_ADMIN` desde el almacén de secretos.

### User Story 2 — Reconciliación de citas de línea, diagramas afectados y cierre documental (Priority: P1)
Como expositor, quiero que cualquier referencia a números de línea desplazados en `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`, diagramas afectados y la documentación canónica quede exactamente sincronizada con el SHA final antes de la presentación.

## Requirements *(mandatory)*
- **FR-001**: Activar `specs/243-code-clarity-final-stabilization-and-audit` en `.specify/feature.json` y verificar cierre `[x]` + minutas en `DEVELOPMENT_LOG.md` de las Specs `230–242`.
- **FR-002**: Actualizar números de línea desplazados en `SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md`, diagramas si corresponde, y sincronizar `ROADMAP.md`, `CANDIDATE_MANIFEST_RC.md` y `DOCUMENTATION_STATUS.md`.
- **FR-003**: Registrar la minuta final en `docs/audit/DEVELOPMENT_LOG.md`, cerrar todas las tareas en `tasks.md` y ejecutar la corrida oficial de `speckit-stabilize` (9/9, `-AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"`) sobre árbol limpio (`WorkingTreeClean: true`).
- **FR-004**: Ejecutar por separado `GOB12SqlConcurrency` (11/11 PASS) con `ONEITB_RUN_GOB12_SQL='true'` y `ONEITB_GOB12_SQL_ADMIN` (desde almacén de secretos, sin imprimirla), archivar recibos y obtener ratificación final *cross-family* de **Codex (`gpt-6.2-astra`, `high`)**.

## Success Criteria *(mandatory)*
- **SC-001**: 9/9 compuertas `speckit-stabilize` (`WorkingTreeClean: true`) + 837/837 core + 11/11 SQL PASS en el mismo SHA limpio.
- **SC-002**: 0 enlaces rotos, 0 citas de línea desfasadas, `git diff --check = 0` y dictamen final `RATIFICADO` de Codex `6.2 Astra`.