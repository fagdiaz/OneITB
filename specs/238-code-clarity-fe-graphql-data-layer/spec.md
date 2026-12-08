# Feature Specification: Spec 238 — Frontend F2 — Capa de Datos Apollo Client, Queries y Mutations GraphQL

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Planificada bajo Single-Spec Execution Invariant; sin cambios de código hasta activación secuencial)*
**Module ID**: `F2` · **Stack**: `Frontend` · **Archivos exactos**: **29** · **Modo**: `L` · **Auditor `R2`**: `gpt-6.2-sol`
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Lectura clara de flujo sin alterar comportamiento (Priority: P1)
Como desarrollador y estudiante presentando OneITB23, quiero que cada función/método con lógica no trivial dentro del módulo **F2** cuente con un comentario breve de una línea (`origen -> acción -> destino`, `<= 110` caracteres), manteniendo 100 % idéntico el comportamiento en runtime.

**Why this priority**: Permite recorrer el dominio **F2** de punta a punta sin adivinar orígenes, responsabilidades ni efectos, con cero sobrecarga en compilado/bundle.
**Independent Test**: Ejecutar compilación de producción + suite focalizada del módulo + ``oxlint@1.94.0`` + `git diff --check` + auditoría `R2` en Codex `gpt-6.2-sol` + `speckit-stabilize`.

**Acceptance Scenarios**:
1. **Given** los 29 archivos del módulo **F2**, **When** Codex `gpt-6.2-sol` aplica el estándar en micro-lotes de 1–3 archivos, **Then** cada símbolo elegible posee un comentario de 1 línea claro (`<= 110` chars) sin comentar getters/DTOs/POCOs triviales.
2. **Given** el módulo completado, **When** se ejecuta el gate local del stack, **Then** la compilación y las pruebas focalizadas pasan al 100 % sin advertencias ni regresiones.
3. **Given** el cierre del módulo, **When** Codex `gpt-6.2-sol` audita el diff en `read-only`, **Then** se ratifica `0` cambios funcionales, se registra la minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` y pasa `speckit-stabilize`.

### Edge Cases & Restricciones del Módulo
- Modo L estricto: en `GraphqlProvider.js` y documentos `gql` solo agregar comentarios breves de 1 línea indicando pantalla origen -> operación GraphQL -> caché/efecto. No alterar campos ni nombres de operación.
- Preservar intactos firmas, contratos GraphQL/REST, atributos, directivas de compilador/lint, orden de middleware/DI y orden de React Hooks.
- Prohibido introducir `TDZ` (no mover `const`/`let` ni convertir arrow functions en `function` para forzar orden visual).
- Prohibido editar archivos fuera del inventario de esta spec.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Aplicar Modo **L** (estrictamente comentarios de 1 línea `// <origen> -> <acción> -> <destino>`; **0** reordenamientos de declaraciones) exclusivamente sobre los **29 archivos** listados en el inventario de esta spec.
- **FR-002**: Respetar el formato `// <origen> -> <verbo + decisión> -> <destino>` (`<= 110` caracteres, español con identificadores técnicos en inglés) y omitir declaraciones puramente triviales.
- **FR-003**: Dividir la ejecución en micro-lotes de **1 a 3 archivos** para evitar deriva de contexto y errores de edición.
- **FR-004**: Aprobar el gate técnico del módulo (build + tests focalizados + ``oxlint@1.94.0`` + `git diff --check`) antes del cierre.
- **FR-005**: Obtener auditoría breve `read-only` (módulo rutinario de bajo riesgo — auditoría `R2` dosificada en `Pool A · Canal 2 (gpt-6.2-sol, high)`), registrar la **minuta obligatoria** en `docs/audit/DEVELOPMENT_LOG.md` y aprobar `speckit-stabilize` antes de activar la siguiente spec.

## Inventario Exacto de Archivos del Módulo (29 archivos)

- `FrontEnd/OneItb-FE/src/data/GeneralDataProvider.js`
- `FrontEnd/OneItb-FE/src/data/graphql/chat.js`
- `FrontEnd/OneItb-FE/src/data/graphql/employerRequests.js`
- `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js`
- `FrontEnd/OneItb-FE/src/data/graphql/jobs.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/academic.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/addUser.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/admin.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/authenticateUser.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/careers.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/employer.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/inquiries.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/moderation.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/subjects.js`
- `FrontEnd/OneItb-FE/src/data/graphql/mutations/updateProfile.js`
- `FrontEnd/OneItb-FE/src/data/graphql/notifications.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/academic.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/admin.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/careers.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/certificates.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/getUserProfile.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/getUsers.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/inquiries.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/linkPreview.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/publicProfile.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/searchPublicProfiles.js`
- `FrontEnd/OneItb-FE/src/data/graphql/queries/subjects.js`
- `FrontEnd/OneItb-FE/src/data/graphql/social.js`
- `FrontEnd/OneItb-FE/src/data/mockData.js`

## Success Criteria *(mandatory)*
- **SC-001**: 100 % de los símbolos elegibles en los 29 archivos cumplen el estándar de 1 línea (`0` cambios de lógica).
- **SC-002**: Gate técnico del módulo en `PASS`, auditoría `R2` (`gpt-6.2-sol`) en `RATIFICADO` y `speckit-stabilize` aprobado sobre `feature/2026-12-08-code-clarity-final-polish`.
- **SC-003**: Minuta de **Spec 238** registrada en el tope de `docs/audit/DEVELOPMENT_LOG.md` y `/compact` ejecutado antes de la siguiente spec.