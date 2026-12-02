# Marco de Trabajo Multi-Agente — OneITB23 (Release Candidate)

**Fecha de Ratificación Inicial:** 2026-11-08
**Última Actualización (Enrutamiento 3-Pools & Resiliencia Cross-Family):** 2026-12-01
**Estado:** VIGENTE EN ENMIENDA MINOR `v2.1.0` (`GOB-20261201-03`; base `v2.0.0` ratificada en `GOB-20261201-01-R2` y peer review inicial en `GOB-20261108-07`)
**Repositorio:** `https://github.com/fagdiaz/OneITB.git`
**Doctrina Constitucional:** Principios IX y X (Constitución `2.1.0`)
**Dictamen de Peer Review:** Ratificado formalmente en GOB-20261108-07 (`docs/audit/evidencias/PEER_REVIEW_MULTI_AGENTE_2026-11-07.md`)

---

## 1. Visión General del Ecosistema (Arquitectura de 3 Pools Independientes)

Para maximizar la calidad técnica, blindar la seguridad y sostener continuidad operativa **incluso cuando se agota la cuota de un proveedor**, OneITB23 opera bajo una **arquitectura multi-agente de tres pools de cuota independientes** con separación estricta entre productor y auditor:

```mermaid
flowchart TD
    subgraph PoolB["POOL B · ANTIGRAVITY GEMINI 4 (Orquestación, Integración y Escaneos)"]
        direction TB
        ORCH["Orquestador & Integrador Maestro\nGemini 4 Neon (High)\nÚnico escritor local, gates dual-stack y prompt.txt"]
        HYD["Escaneos & Subagentes Rápidos\nGemini 4 Hydrogen (Medio/Alto) · browser (flash)\nRelevamientos masivos, logs y capturas HD"]
        CARB["Frontera Profunda Local\nGemini 4 Carbon (Alto; xHigh restringido)\nArbitraje complejo y fallback aislado si falta Pool A/C"]
        ORCH --- HYD
        ORCH --- CARB
    end

    subgraph PoolA["POOL A · CODEX CLI / CHATGPT PLUS (Auditoría & Hardening Primario)"]
        direction TB
        CH1["Canal 1: Auditoría & Arquitectura\n6.2 Astra (Alto; Muy Alto solo seguridad)"]
        CH2["Canal 2: Hardening & Testing\n6.2 Sol (Medio / Alto)"]
        CH3["Canal 3: Implementador Core\n6.2 Sol (Alto; propuestas acotadas)"]
    end

    subgraph PoolC["POOL C · ANTIGRAVITY ANTHROPIC (Cuota Independiente · Fallback Cross-Family)"]
        direction TB
        OPUS["Auditoría & Arquitectura Cross-Family\nClaude Opus (Alto; máx. solo seguridad/crisis)"]
        SONNET["Re-verificación R2, Código y Editorial APA 7\nClaude Sonnet (Medio / Alto)"]
    end

    ORCH ==>|"Handoff Quirúrgico Acotado (Pool A primario)"| PoolA
    ORCH ==>|"Fallback Cross-Family sin bloqueo (cuota separada)"| PoolC
    PoolA -.->|"Dictámenes Adversariales y Ratificaciones"| ORCH
    PoolC -.->|"Re-auditorías Independientes y Revisiones"| ORCH
```

---

## 2. Catálogo Oficial de Pools, Modelos y Skills

El Integrador (`Local AGY`) es el **único escritor autorizado en disco** y tiene prohibido acaparar tareas que correspondan a subagentes aislados o a pools de revisión independiente.

| Pool de Cuota | Motor / Modelo | Razonamiento Estándar | Cuándo Seleccionarlo (Uso Inteligente de Cuota) | Restricción de Tope |
| :--- | :--- | :--- | :--- | :--- |
| **Pool B** *(Antigravity Gemini 4)* | **`Gemini 4 Neon`** *(Orquestador `agent-orchestrator`)* | **`Alto`** *(default)* / `Medio` *(acotado)* | Integración en disco, síntesis arquitectónica, `speckit-stabilize`, pipelines de documentación, coordinación de subagentes y escritura serializada de `prompt.txt`. | No usar `xHigh` en tareas rutinarias; nunca `Bajo`. |
| **Pool B** *(Antigravity Gemini 4)* | **`Gemini 4 Hydrogen`** | **`Medio`** / **`Alto`** | Relevamientos de alto volumen, parseo de logs, inventarios repetitivos y verificaciones mecánicas de archivos (reemplaza al retirado `3.8 Flash` en gama ágil). | Nunca `Bajo`; no usar para arbitraje de seguridad. |
| **Pool B** *(Antigravity Gemini 4)* | **`Gemini 4 Carbon`** | **`Alto`** | Depuración raíz muy compleja, arbitraje arquitectónico pesado o **fallback secundario de auditoría en sesión limpia aislada** cuando Pool A y Pool C no están disponibles. | `xHigh` reservado estrictamente para problemas de complejidad exclusiva. |
| **Pool C** *(Antigravity Anthropic · cuota independiente)* | **`Claude Sonnet`** | **`Medio`** / **`Alto`** | **Re-verificación independiente cross-family (`R2`)** de diffs y hallazgos cuando Codex agotó cuota; revisión quirúrgica React/C#, tests y auditoría editorial APA 7. | Nunca `Bajo`; acotar siempre al diff o a 1–2 módulos. |
| **Pool C** *(Antigravity Anthropic · cuota independiente)* | **`Claude Opus`** | **`Alto`** | **Fallback primario cross-family de Canal 1 (`6.2 Astra`)** cuando Codex está sin cuota: auditorías adversariales, arquitectura mayor y ratificación independiente sin gastar cuota Gemini. | Razonamiento máximo/extendido reservado solo para seguridad crítica o crisis arquitectónica. |
| **Pool A** *(Codex CLI / ChatGPT Plus)* | **`6.2 Astra`** *(Canal 1 · `agent-auditor-architect`)* | **`Alto`** *(arquitectura/cierre)* / **`Muy Alto`** *(seguridad)* | Threat modeling, RBAC/GraphQL/Entra ID, arbitraje constitucional y ratificación final de entregas críticas. | `Muy Alto` es fulminante en tokens: reservarlo estrictamente a seguridad/criptografía; `Ultra` solo crisis. |
| **Pool A** *(Codex CLI / ChatGPT Plus)* | **`6.2 Sol`** *(Canales 2 y 3 · `agent-hardening-tester`)* | **`Medio`** *(tests/docs)* / **`Alto`** *(concurrencia/R2)* | Suites de pruebas extremas, WebSockets, Apollo Cache, re-verificación de diffs y propuestas acotadas de implementación bajo Single-Spec. | Nunca `Bajo`; evitar enviar múltiples módulos y binarios en un solo disparo. |
| **Subagentes AGY** | `research` / `browser` (`flash`) / `image-generator` | `Medio` / `Alto` | Lecturas extensas e inspección visual PNG/PDF (`research`), QA en vivo y capturas HD (`browser`), activos gráficos (`image-generator`). | Protegen el contexto principal del Integrador; `read-only` en `research`. |

### Skills Especializadas Registradas (`.agents/skills/`)
- **`agent-orchestrator`**: Orquestación, integración en disco, validación dual-stack y enrutamiento entre Pools A/B/C.
- **`agent-auditor-architect`**: Auditoría adversarial y arquitectura (`Pool A: 6.2 Astra` · fallback `Pool C: Claude Opus` · secundario aislado `Pool B: Gemini 4 Carbon`).
- **`agent-hardening-tester`**: Concurrencia, testing y validación documental (`Pool A: 6.2 Sol` · fallback `Pool C: Claude Sonnet` · secundario aislado `Pool B: Gemini 4 Neon`).
- **`agent-debugger`**: Diagnóstico DevTools/UUIDs (`Gemini 4 Neon` / `Claude Sonnet` / `6.2 Sol`).
- **`agent-ui-ux`**: Maquetación A4, APA 7, WCAG AA y diagramas (`Gemini 4 Neon` / `Claude Sonnet` / `6.2 Sol`).
- **`agent-notebook-sync`**: Portabilidad `.wslconfig` y sincronización segura PC ↔ Laptop.

---

## 3. Matriz Unificada de Esfuerzo de Razonamiento (Todos los Pools)

1. **`Bajo` / `Low` ➔ TERMINANTEMENTE PROHIBIDO:**
   Nunca degradar el razonamiento en ningún modelo ni pool; introduce omisiones y falsos positivos/negativos.
2. **`Medio` / `Medium` ➔ EFICIENCIA CONTROLADA:**
   Permitido para escaneos mecánicos (`Hydrogen`), suites unitarias estándar, scripts auxiliares y chequeos acotados donde el contrato ya está cerrado (`Sol`, `Sonnet`, `Neon`).
3. **`Alto` / `High` ➔ ESTÁNDAR OPERATIVO RECOMENDADO:**
   Nivel por defecto para integración (`Neon`), concurrencia (`Sol`), revisiones cross-family (`Sonnet`/`Opus`), arquitectura profunda (`Carbon`/`Astra`) y ratificaciones de fase.
4. **`Muy Alto` / `xHigh` / `Máximo Extendido` ➔ USO EXCLUSIVO RESTRINGIDO:**
   Reservado estrictamente a escenarios que lo exijan de manera exclusiva: auditorías profundas de seguridad/RBAC/criptografía/Entra ID, condiciones de carrera circulares o arbitrajes críticos de arquitectura. **Prohibido** en documentación rutinaria, barridos multi-módulo o re-verificaciones `R2`.
5. **`Ultra` ➔ RESERVADO PARA CRISIS TERMINAL:**
   Solo en Canal 1 tras intento documentado fallido en `Muy Alto`.

*Modelos Prohibidos:* `6 Luna`, `6.1 Terra`, toda la serie `5.6` y el retirado `Gemini 3.8 Flash` (veto constitucional ratificado).

---

## 4. Política de Cuotas, Resiliencia Cross-Pool y Contexto Preventivo

1. **Continuidad No Bloqueante ante Agotamiento de Codex (`Pool A`):**
   - El agotamiento de la cuota de 5 horas o semanal en Codex **no detiene el avance del proyecto**.
   - Orden determinista de fallback para auditorías `read-only` y re-verificaciones `GOB-*-R2`:
     1. **Fallback Primario (Cross-Family + Cuota Independiente — `Pool C`):** Despachar en sesión limpia `read-only` a **`Claude Sonnet` (`Alto`)** para re-verificaciones de diff/docs/tests o a **`Claude Opus` (`Alto`)** para auditorías críticas de arquitectura/seguridad/ratificación. Conserva independencia real entre familias de modelos (Anthropic auditando a Gemini) sin tocar cuota de Gemini ni de Codex.
     2. **Fallback Secundario (Misma Plataforma en Contexto Limpio Aislado — `Pool B`):** Si Pool A y Pool C no están disponibles, ejecutar en una **sesión o subagente aislado independiente** con **`Gemini 4 Carbon` (`Alto`)** (arquitectura/adversarial) o **`Gemini 4 Neon` (`Alto`)** (diff acotado), registrando explícitamente `Fallback: Pool B (Contexto Aislado)`.
   - **Prohibición de Auto-Ratificación:** La misma sesión productora de Local AGY jamás auto-ratifica sus propios cambios. Toda acta emitida en fallback registra Pool, Modelo, Nivel de Razonamiento y alcance verificado; el cierre final de Release Candidate (`MOD-08`) debe contar al menos con una verificación cross-family (`Pool A` o `Pool C`).
2. **Dosificación de Alcance (Prevención de Quema de Cuota):**
   - Acotar cada invocación externa o cross-family a **1–2 módulos o al checklist exacto del diff** (nunca enviar 6 módulos + binarios pesados en un único disparo).
3. **Aislamiento de Subagentes y Compactación Preventiva:**
   - Delegar lecturas extensas (>300 líneas), auditorías de PDF por página e inspecciones de PNG a subagentes aislados (`research`, `browser`, `image-generator`).
   - Como criterio preventivo cualitativo (sin inventar porcentajes no expuestos), recomendar `/compact` o relevo limpio vía `prompt.txt` antes de presión de contexto o al cierre de cada módulo.
   - **Persistencia serializada de `prompt.txt`:** Únicamente **Local AGY (Orquestador)** escribe `prompt.txt`; los agentes `read-only` devuelven el bloque de continuidad en texto.

### 4.1 Invocación CLI No-Interactiva de Pools `A` y `C` (Verificada en Estación Local)

Cuando el Orquestador (`Local AGY · Pool B`) necesite ejecutar auditorías o revisiones `read-only` en otro Pool directamente desde terminal sin intervención manual:

- **Pool A (`codex-cli`):** `codex exec -s read-only --ephemeral -c 'model_reasoning_effort="high"' -o scratch/<salida>.md -` *(soporta `medium` / `high` / `xhigh`; usar `high` por defecto para auditorías/ratificaciones y nunca `low`)*.
- **Pool C (`agy.exe` CLI — cuota independiente Anthropic):** `agy models` expone tanto el flag `--effort (medium|high|xhigh|max)` como los IDs de modelo con razonamiento incorporado:
  - `claude-sonnet-5-5-medium` / `claude-sonnet-5-5-high`
  - `claude-opus-5-5-medium` / `claude-opus-5-5-high`
  - Invocación `read-only` recomendada: `agy --model claude-sonnet-5-5-high --mode plan --sandbox --print "<prompt>"` (o `claude-opus-5-5-high` para arbitrajes críticos de arquitectura/seguridad).

---

## 5. Contrato de Handoff y Protocolo de Entrega

Para evitar divergencias de ramas, falsos estados y filtraciones de información:

1. **Estructura del Despacho:**
   - **Handoff ID:** Identificador unívoco (`GOB-YYYYMMDD-NN`).
   - **Rama Activa y SHA:** Rama local real (`git rev-parse --abbrev-ref HEAD`) y SHA completo (`git rev-parse HEAD`).
   - **Puntero de Spec:** Directorio activo en `.specify/feature.json`.
   - **Material Saneado:** Prohibido enviar JWTs reales, cookies, contraseñas, connection strings o volcados sensibles.
2. **Respuesta del Revisor Independiente (`Pool A`, `Pool C` o `Pool B Aislado`):**
   - Referencia el mismo Handoff ID, declara su Pool/Modelo/Razonamiento y devuelve dictamen falsable (`CERRADO` / `OBSERVADO` / parche quirúrgico).
3. **Integración Local y Ledger Persistente:**
   - La estación local (Orquestador) es el **único escritor autorizado** en el repositorio, ejecuta las suites oficiales según Constitución §IX y el runbook, registra resultados en el manifiesto del SHA y mantiene la exclusión mutua atómica en `docs/audit/evidencias/handoff_ledger.json` (`.lock`), resiliencia ante corrupción y prohibición de simulaciones para `Certified=true`.
4. **Autoridad sobre Git:**
   - Prohibidos los commits o pushes automáticos. El USUARIO conserva la autoridad exclusiva para ordenar `git commit` y `git push`.

---

## 6. Protocolo Obligatorio de Notificación en Consola

Al final de **CADA** respuesta de cualquier agente del sistema, debe incorporarse el bloque formal de continuidad:

```markdown
---
### 📌 Protocolo de Continuidad Operativa
* **Canal / Pool / Agente:** `[Local AGY (Pool B) | Subagente (research/browser/image-generator) | Pool A · Canal 1/2/3 Codex | Pool C · Anthropic Read-Only]`
* **Modelo Sugerido:** `[Gemini 4 Hydrogen | Gemini 4 Neon | Gemini 4 Carbon | Claude Sonnet | Claude Opus | 6.2 Astra | 6.2 Sol]`
* **Nivel de Razonamiento:** `[Medio | Alto | Muy Alto / xHigh (exclusivo, §3) | Ultra (crisis Canal 1)]`
* **Estado de Contexto:** `[Saludable | Recomendar /compact | Relevo preventivo a nueva sesión]`
* **Objetivo Inmediato:** `<Descripción concisa de la acción>`
---
```
