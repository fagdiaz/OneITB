# Feature Specification: Spec 237 — Frontend F1 — Núcleo de Arranque, Auth, Contextos, Hooks, Router y Utilidades

**Feature Branch**: `feature/2026-12-08-code-clarity-final-polish`
**Created**: 2026-12-08
**Status**: Draft *(Planificada bajo Single-Spec Execution Invariant; sin cambios de código hasta activación secuencial)*
**Module ID**: `F1` · **Stack**: `Frontend` · **Archivos exactos**: **21** · **Modo**: `L` · **Auditor `R2`**: `gpt-6.2-astra`
**Índice maestro**: [MASTER_INDEX.md](../230-code-clarity-governance-and-hygiene/MASTER_INDEX.md)

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Lectura clara de flujo sin alterar comportamiento (Priority: P1)
Como desarrollador y estudiante presentando OneITB23, quiero que cada función/método con lógica no trivial dentro del módulo **F1** cuente con un comentario breve de una línea (`origen -> acción -> destino`, `<= 110` caracteres), manteniendo 100 % idéntico el comportamiento en runtime.

**Why this priority**: Permite recorrer el dominio **F1** de punta a punta sin adivinar orígenes, responsabilidades ni efectos, con cero sobrecarga en compilado/bundle.
**Independent Test**: Ejecutar compilación de producción + suite focalizada del módulo + ``oxlint@1.94.0`` + `git diff --check` + auditoría `R2` en Codex `gpt-6.2-astra` + `speckit-stabilize`.

**Acceptance Scenarios**:
1. **Given** los 21 archivos del módulo **F1**, **When** Codex `gpt-6.2-sol` aplica el estándar en micro-lotes de 1–3 archivos, **Then** cada símbolo elegible posee un comentario de 1 línea claro (`<= 110` chars) sin comentar getters/DTOs/POCOs triviales.
2. **Given** el módulo completado, **When** se ejecuta el gate local del stack, **Then** la compilación y las pruebas focalizadas pasan al 100 % sin advertencias ni regresiones.
3. **Given** el cierre del módulo, **When** Codex `gpt-6.2-astra` audita el diff en `read-only`, **Then** se ratifica `0` cambios funcionales, se registra la minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` y pasa `speckit-stabilize`.

### Edge Cases & Restricciones del Módulo
- Modo L estricto: bootstrap MSAL/Entra, `AuthContext`, límites de sesión y hooks críticos. No reordenar `const` ni Hooks (prevención estricta de TDZ y reglas de React Hooks).
- Preservar intactos firmas, contratos GraphQL/REST, atributos, directivas de compilador/lint, orden de middleware/DI y orden de React Hooks.
- Prohibido introducir `TDZ` (no mover `const`/`let` ni convertir arrow functions en `function` para forzar orden visual).
- Prohibido editar archivos fuera del inventario de esta spec.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Aplicar Modo **L** (estrictamente comentarios de 1 línea `// <origen> -> <acción> -> <destino>`; **0** reordenamientos de declaraciones) exclusivamente sobre los **21 archivos** listados en el inventario de esta spec.
- **FR-002**: Respetar el formato `// <origen> -> <verbo + decisión> -> <destino>` (`<= 110` caracteres, español con identificadores técnicos en inglés) y omitir declaraciones puramente triviales.
- **FR-003**: Dividir la ejecución en micro-lotes de **1 a 3 archivos** para evitar deriva de contexto y errores de edición.
- **FR-004**: Aprobar el gate técnico del módulo (build + tests focalizados + ``oxlint@1.94.0`` + `git diff --check`) antes del cierre.
- **FR-005**: Obtener auditoría breve `read-only` (módulo crítico de seguridad/contratos/realtime — auditoría `R2` en `Pool A · Canal 1 (gpt-6.2-astra, high)`), registrar la **minuta obligatoria** en `docs/audit/DEVELOPMENT_LOG.md` y aprobar `speckit-stabilize` antes de activar la siguiente spec.

## Inventario Exacto de Archivos del Módulo (21 archivos)

- `FrontEnd/OneItb-FE/src/App.jsx`
- `FrontEnd/OneItb-FE/src/ApplicationRoot.jsx`
- `FrontEnd/OneItb-FE/src/auth/microsoftEntra.js`
- `FrontEnd/OneItb-FE/src/auth/microsoftEntraConfig.js`
- `FrontEnd/OneItb-FE/src/auth/MicrosoftIdentityProvider.jsx`
- `FrontEnd/OneItb-FE/src/auth/microsoftRedirectFlow.js`
- `FrontEnd/OneItb-FE/src/bootstrap.jsx`
- `FrontEnd/OneItb-FE/src/context/AuthContext.jsx`
- `FrontEnd/OneItb-FE/src/context/AuthProvider.jsx`
- `FrontEnd/OneItb-FE/src/context/ThemeContext.jsx`
- `FrontEnd/OneItb-FE/src/hooks/useAuth.jsx`
- `FrontEnd/OneItb-FE/src/hooks/useCvAtsPrint.ts`
- `FrontEnd/OneItb-FE/src/hooks/useForm.jsx`
- `FrontEnd/OneItb-FE/src/hooks/useInquiryPage.js`
- `FrontEnd/OneItb-FE/src/hooks/usePointerSpotlight.js`
- `FrontEnd/OneItb-FE/src/main.jsx`
- `FrontEnd/OneItb-FE/src/router/Routing.jsx`
- `FrontEnd/OneItb-FE/src/types/resume.ts`
- `FrontEnd/OneItb-FE/src/utils/mediaParser.js`
- `FrontEnd/OneItb-FE/src/utils/safeInternalPath.js`
- `FrontEnd/OneItb-FE/src/utils/uploadFile.js`

## Success Criteria *(mandatory)*
- **SC-001**: 100 % de los símbolos elegibles en los 21 archivos cumplen el estándar de 1 línea (`0` cambios de lógica).
- **SC-002**: Gate técnico del módulo en `PASS`, auditoría `R2` (`gpt-6.2-astra`) en `RATIFICADO` y `speckit-stabilize` aprobado sobre `feature/2026-12-08-code-clarity-final-polish`.
- **SC-003**: Minuta de **Spec 237** registrada en el tope de `docs/audit/DEVELOPMENT_LOG.md` y `/compact` ejecutado antes de la siguiente spec.