# Dictamen de Ratificación Cross-Family R1 (`Pool A · 6.2 Astra`) — `GOB-20261201-02-R2` + `v2.1.0` + `MOD-08`

- **Fecha:** 2026-12-02
- **Registro:** `Pool A · Canal 1 · 6.2 Astra · Alto` (con revisión auxiliar `6.2 Sol · Alto`) vía `codex exec -s read-only --ephemeral -c 'model_reasoning_effort="high"'`
- **Corte inspeccionado:** `6037b80fbfd46f7ddd5062cfc178c2b4a51c8f35` (`release/2026-11-19-etapa-final-code-freeze`)
- **Veredicto R1:** **`BLOQUEADO`** *(bloqueo estrictamente documental y probatorio; backend `API Graphql/` 100 % idéntico a `37ed360`, 9 huellas SHA-256 coincidentes, `git diff --check` PASS, `0` credenciales expuestas)*

## Veredicto Textual Recibido

**BLOQUEADO** para la ratificación conjunta de `GOB-20261201-02-R2`, `GOB-20261201-03` y cierre `MOD-08`.

| Bloque | Resultado del contraste | Evidencia exacta |
|---|---|---|
| **1. R2 10/10** | **No ratificable como 10/10.** Persisten discrepancias en diagramas y en la acreditación del preflight de capturas. | `07c-diagrama-clases-dominio.mmd:118`, `06-secuencia-inicio-sesion.mmd:46`, `MOD-04_GUION_CAPTURAS_HD.md:53` |
| **2. Constitución v2.1.0** | Los tres pools, prohibición de Low y separación productor/revisor concuerdan. Falta precisar el fallback de hardening conforme a §X. | `constitution.md:208`, `agent-hardening-tester/SKILL.md:12` |
| **3. MOD-08** | Los recibos acreditan `9/9`, `396+420` y `11/11 SQL` sobre **el mismo `5b09284` limpio**. Coinciden las huellas y las **71+14+16 páginas**. Persisten afirmaciones editoriales incompatibles con gates pendientes. | `PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json:6`, `SQL_CONCURRENCY_MOD08_2026-12-02.md:5`, `MOD-06_ACTA_VISUAL_V3_OFICIAL.md:14`, `defense-content.json:368` |

## Observaciones Remanentes a Remediar en R2 (`2 Altas` + `4 Medias`)

1. **Alta (`R1-01`) — Preflight incompleto declarado verificado:** `MOD-04_GUION_CAPTURAS_HD.md:25,53` marca `[x]` el preflight §2 mientras reconoce que la subida de adjunto privado quedó detenida en aprobación.
2. **Alta (`R1-02`) — Contingencias y copia física sobreafirmadas:** `defense-content.json:368` (`P20` / Paquete Maestro p. 16) declara contingencias "probadas" y copia impresa anillada disponible cuando `DF-08`, `LG-01` y `LG-03` siguen pendientes en `ROADMAP.md:693,727`.
3. **Media (`R1-03`) — Diagramas divergentes del código:** `07c-diagrama-clases-dominio.mmd:118-119` exigía padre obligatorio en `Comment` y `Inquiry` obligatorio en `SocialAttachment` (contrariando `ParentCommentId` opcional y XOR en `OneItbContext.cs:834`); `06-secuencia-inicio-sesion.mmd:46` terminaba siempre en `/feed` mientras `EmployerLogin.jsx:123` navega a `/empleos/mis-ofertas`.
4. **Media (`R1-04`) — Legibilidad física DER vs criterio documentado:** `generate-df04-diagrams.mjs:13` declara `6,85 pt` de atributos frente al piso `9–10 pt` en `MOD-03_MATRIZ_39_ENTIDADES.md:17`.
5. **Media (`R1-05`) — Fallback ambiguo en skill hardening:** `.agents/skills/agent-hardening-tester/SKILL.md:12` no delimitaba tareas de `Sonnet Alto/Medio` y `Neon/Carbon` según `constitution.md:208`.
6. **Media (`R1-06`) — Sincronización documental incompleta:** `EXPORT_CHECKLIST.md:67` omitía pendientes productivos `PR-*` (preservando `PR-05` verificado en `ROADMAP.md:744-748`); `CANDIDATE_MANIFEST_RC.md:95` mantenía `407/407` en la tabla de compuertas §3.
