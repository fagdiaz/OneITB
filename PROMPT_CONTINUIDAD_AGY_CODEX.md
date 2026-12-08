# Continuidad de OneITB23 · Orquestación 3-Pools (Local AGY + Codex + Fallback Cross-Family)

Este protocolo rige el trabajo coordinado entre **Local AGY (`Pool B`, `Gemini 4 Neon · Alto`)**, **Codex (`Pool A`, `6.2 Astra` / `6.2 Sol`)** y el **fallback cross-family (`Pool C`, `Claude Opus` / `Claude Sonnet`)**, bajo **Constitución `v2.1.0` §X**, `AGENTS.md`, `docs/project_docs/MULTI_AGENT_FRAMEWORK.md` y el Code Freeze funcional vigente.

## Ciclo de trabajo

1. **Elegí un lote acotado y verificable.** Indicá el Handoff ID (`GOB-YYYYMMDD-NN`), la rama y SHA base, los archivos alcanzados, el resultado esperado y la comprobación reproducible. Consultá `docs/project_docs/ROADMAP.md` para ordenar prioridades y verificá el estado real antes de repetir trabajo.
2. **Integración local única en disco.** `Local AGY` (`Pool B · Gemini 4 Neon · Alto`) es el único integrador autorizado para escribir en disco, conservar cambios ajenos del worktree, ejecutar las compuertas locales y mantener la trazabilidad sin alterar evidencia histórica ni `specs/` cuando esté excluido.
3. **Revisión y arbitraje independiente (`Pool A` primario).** Despachá handoffs saneados y acotados (1–2 módulos o checklist exacto del diff) a **Codex (`Pool A`)**:
   - **Canal 1 (`6.2 Astra`, `Alto`; `Muy Alto` solo seguridad profunda):** arquitectura, gobernanza, contratos y ratificaciones.
   - **Canal 2 / 3 (`6.2 Sol`, `Medio`/`Alto`):** pruebas, concurrencia, scripts/docs y re-verificaciones `R2`.
   - Invocación CLI no-interactiva en solo lectura: `codex exec -m gpt-6.2-astra -s read-only --ephemeral -c 'model_reasoning_effort="high"' -o <salida>.md -` (o `gpt-6.2-sol` según alcance). Pedí respuesta con el mismo Handoff ID y veredicto explícito (`RATIFICADO`, `REQUIERE AJUSTE` o `BLOQUEADO`).
4. **Iterá hasta cerrar observaciones.** Ante `REQUIERE AJUSTE`, aplicá el ajuste mínimo, verificá localmente y reenviá solo el delta a `R2`. Si un bloqueo requiere decisión humana, acceso o credencial externa, informá exactamente cuál.
5. **Cierre y autoridad sobre Git.** Aplicá las compuertas de estabilización exigidas (`speckit-stabilize`, `git diff --check`, validación de enlaces/scripts). Informá **«Listo para commit/push»** con alcance, archivos, pruebas ejecutadas y salvedades. **No ejecutes `git commit` ni `git push` sin autorización explícita del titular.**

## Continuidad no bloqueante ante agotamiento de cuota de Codex (Constitución `v2.1.0` §X)

El agotamiento de la cuota de 5 horas o semanal de **Codex (`Pool A`) no detiene el avance del proyecto**:

1. **Fallback primario cross-family (`Pool C`, cuota independiente):** derivar auditorías `read-only` y re-verificaciones `R2` a **`Claude Opus` (`Alto`)** (equivalente a `6.2 Astra`) o **`Claude Sonnet` (`Alto`)** (equivalente a `6.2 Sol`).
2. **Fallback secundario aislado (`Pool B`, contexto limpio):** si `Pool A` y `Pool C` no están disponibles en la estación local, continuar la integración controlada desde `Local AGY` y ejecutar la verificación independiente en un **subagente o sesión limpia aislada** (`Gemini 4 Carbon` / `Neon`, `Alto`) — jamás autorratificando en el mismo turno productor — y dejar la ratificación cross-family en `Pool A` lista para la ventana de restablecimiento.
3. **Persistencia serializada de `prompt.txt`:** únicamente **Local AGY (Orquestador)** escribe `prompt.txt` con el Handoff ID, SHA base, validaciones completadas y próximo paso exacto. Los agentes `read-only` devuelven el bloque de continuidad en texto y nunca escriben en el repositorio.

## Orden, límites y disciplina de modelos

- **Línea base técnica vigente:** `837/837` core (`417` xUnit Release + `420` Vitest en `72` suites) + `11/11` `GOB12SqlConcurrency` (`305fe2b`/`55156ca`), Memoria `v3.2` (`882a797`), instalador guiado/offline (`7ca8fb6`/`e3d1421`), mesa oficial **viernes 11/12/2026, 18:00–22:00**.
- **Prohibiciones estrictas:** esfuerzo `Bajo`/`Low` y modelos retirados/legados (`Gemini 3.8 Flash`, `6 Luna`, `6.1 Terra`, serie `5.6`).
- **Prioridad actual:** mantener sincronización documental/SpecKit limpia, completar ensayos `DF-08` y logística presencial `LG-01..05`; mantener los gates externos `PR-*` separados y honestamente marcados como bloqueados por dependencias externas.

**Bloque operativo estándar:** `Local AGY [Pool B]` · **`Gemini 4 Neon` (`Alto`)** para integración y validación local; **`Pool A · Canal 1 Codex`** · **`6.2 Astra` (`Alto`)** (o `Canal 2 · 6.2 Sol · Alto`, con fallback cross-family `Pool C · Claude Opus/Sonnet · Alto`) para auditoría y ratificación independiente.
