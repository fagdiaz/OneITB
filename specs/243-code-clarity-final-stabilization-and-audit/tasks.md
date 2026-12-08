# Tasks: Spec 243 — Estabilización Final y Recertificación Same-SHA

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)
**Auditor `R2`**: `gpt-6.2-astra` (cierre integral de programa)

## Phase 1: Activación y Verificación de Cierre de Specs 230–242
- [ ] T001 Activar `specs/243-code-clarity-final-stabilization-and-audit` en `.specify/feature.json` sobre `feature/2026-12-08-code-clarity-final-polish` y confirmar que las Specs `230–242` tienen 0 tareas abiertas y sus minutas registradas en `docs/audit/DEVELOPMENT_LOG.md`
- [ ] T002 Medir cobertura final de comentarios de 1 línea sobre los 312 archivos productivos y verificar 0 carpetas vacías/residuos

## Phase 2: Reconciliación de Citas, Diagramas y Documentación Canónica
- [ ] T003 Verificar y actualizar números de línea citados en `docs/academic/defense/SIMULACRO_TRIBUNAL_EXPLICADO_DESDE_CERO.md` y cualquier diagrama afectado
- [ ] T004 Sincronizar métricas/evidencia del SHA final en `docs/project_docs/ROADMAP.md`, `docs/audit/CANDIDATE_MANIFEST_RC.md` y `docs/audit/DOCUMENTATION_STATUS.md`
- [ ] T005 **MINUTA OBLIGATORIA:** registrar el cierre integral de **Spec 243** (y del programa 230–243) en el tope de `docs/audit/DEVELOPMENT_LOG.md`

## Phase 3: Validación Pre-Commit y Cierre de Checklist (Gate 9)
- [ ] T006 Ejecutar validación pre-commit completa (builds, 417 xUnit, 420 Vitest, `oxlint@1.94.0` 0/0, EF 0 drift, `git diff --check = 0`), confirmar `T001`–`T006` en `[x]` y solicitar autorización explícita del titular para crear el commit del SHA candidato limpio

## Hitos Post-Commit sobre SHA Limpio (fuera del conteo `- [ ]` de Gate 9)
1. **Certificación same-SHA (`WorkingTreeClean: true`):** sobre el SHA recién commiteado con `0` tareas abiertas en este archivo, ejecutar `preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"` (9/9 PASS) y ejecutar por separado `GOB12SqlConcurrency` (11/11 PASS con `$env:ONEITB_RUN_GOB12_SQL = 'true'` y `ONEITB_GOB12_SQL_ADMIN` desde secretos), archivando los recibos en `docs/audit/evidencias/`.
2. **Ratificación final *cross-family*:** ejecutar auditoría `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el SHA limpio y los recibos archivados, guardar acta en `docs/audit/ratificaciones/`, ejecutar `/compact` preventivo y presentar al titular para merge/push final hacia `release/2026-11-19-etapa-final-code-freeze`.