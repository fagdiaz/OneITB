# Revisión Editorial y de Defensa (`Pool C · Claude Sonnet 5.5 · Alto · READ-ONLY`)

- **Fecha:** 2026-12-02
- **Pool / Modelo / Modo:** `Pool C · Anthropic` (`claude-sonnet-5-5-high` vía `agy --model claude-sonnet-5-5-high --mode plan --sandbox --print`, solo lectura)
- **Corte revisado:** `b71fb43` (`release/2026-11-19-etapa-final-code-freeze`)
- **Alcance:** Revisión de `docs/academic/defense/defense-content.json` (`23` bloques `speech` + `20` `qa`) desde la perspectiva de un presidente de mesa exigente, propuesta de 3 preguntas difíciles adicionales y chequeo operativo de `docs/entrega_final/EXPORT_CHECKLIST.md` para `LG-01` / `LG-03`.

## 1. Hallazgos Verificados contra Código por `Local AGY` y Remediados

1. **`Q18` (`defense-content.json:358`) citaba `CloseJobOffer` (inexistente):** Confirmado por `Local AGY` en `Mutation.cs` y `JobService.cs`: solo existen `CreateJobOffer` (`Mutation.cs:1228`), `UpdateApplicationStatus` (`Mutation.cs:1348`, valida rol + `EmployerId == actorId`) y `myJobOffers` (`JobService.cs:36`). **Corregido** en `defense-content.json`.
2. **`Q16` (`defense-content.json:348`):** Precisado que `MaxExecutionDepth = 15`, `MaxFieldCost/MaxTypeCost = 200.000` y `ParserOptions` son **valores por defecto configurables vía `GraphQL:*`** e incorporado `MaxPageSize = 50` (`Startup.cs:166-182`). **Corregido** en `defense-content.json`.
3. **Bloque 10 (`speech`, `defense-content.json:103`):** Precisada la distinción entre rechazo en servicio ante versión ausente/vencida (`InvalidOperationException`, `AcademicService.cs:628-642`) y conflicto de concurrencia SQL (`DbUpdateConcurrencyException` mapeada a `CONCURRENCY_CONFLICT`, `Mutation.cs:1128-1138`). **Corregido** en `defense-content.json`.
4. **`EXPORT_CHECKLIST.md` (`L36`, `L61–64`, `LG-01`/`LG-03`):** Corregidas referencias rezagadas de `71 págs.` / `101/101` a **`72 págs.` / `102 págs. vigentes (`101/101` base + `16/16` delta R2)`** y agregada la sección §5 con especificación de impresión (`LG-01`, muestra de 2 páginas indicando vistas DER `p. 27`/`29`/`31`) y manifiesto verificable del pendrive (`LG-03` con `.provenance.json` y `Get-FileHash`).

## 2. Tres Preguntas Difíciles Adicionales Propuestas para Ensayo (`DF-08`)

1. **Privacidad en grafo `User` (`Startup.cs:261,281` vs `getPublicProfile`):** `getPublicProfile` enmascara datos sensibles (`CanViewSensitiveProfileAsync`, `Query.cs:1021-1043`), pero el tipo GraphQL `User` resuelve `email` y `phone` sin máscara por campo (`Startup.cs:261,281`) cuando se navega desde `Inquiry.User` (`SocialService.cs:937-938`). *Acción bajo Code Freeze:* **NO se modificó `API Graphql/`**; queda registrado transparentemente para decisión del titular (responder con honestidad como brecha acotada de hardening post-defensa o evaluar una spec futura si se levanta el congelamiento).
2. **Concurrencia de denuncias simultáneas (`ReportCommentAsync`):** `SocialService.cs:984-1023` combina verificación idempotente previa con captura de `DbUpdateException` respaldada por el índice filtrado único en SQL Server (verificable en la migración `20261109001432` y en la suite SQL 11/11).
3. **Límites contra registro masivo (`PublicRegistrationRateLimiter` + política global):** 20/IP y 5/email cada 60 min con huellas HMAC + 100 req/min global por IP (`Startup.cs:102-117`); en entornos distribuidos multi-instancia requiere Redis compartido (`PR-02`) y `KnownProxies` configurado (`Startup.cs:801-852`).
