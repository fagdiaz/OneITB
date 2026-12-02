# Ratificación Cross-Family (`Pool A · Canal 1 · 6.2 Astra · Alto`) — Hardening Quirúrgico de Privacidad GraphQL (`15a7ecd..73dd80a`)

- **Fecha:** 2026-12-02
- **Canal / Pool / Modelo:** `Pool A · Canal 1 [OneITB] Auditoría & Arquitectura` · `gpt-6-astra` (`6.2 Astra`) · Razonamiento: `high` (`Alto`) · Modo: `read-only` (`codex exec -s read-only --ephemeral`)
- **Rama auditada:** `release/2026-11-19-etapa-final-code-freeze`
- **Rango auditado:** `15a7ecd..73dd80a50c93704c9b90340bedc73c9c80a6a726`
- **Dictamen oficial:** **`APROBADO CON OBSERVACIONES`**

---

## Dictamen Íntegro de `6.2 Astra` (`Pool A`, `read-only`)

**Dictamen: APROBADO CON OBSERVACIONES.**

Ratificación independiente de Pool A sobre `15a7ecd..73dd80a50c93704c9b90340bedc73c9c80a6a726`, rama `release/2026-11-19-etapa-final-code-freeze`, realizada el **2026-12-02**, en una pasada y estrictamente `read-only`. Texto listo para archivar como `RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md`; no se modificaron archivos.

No identifiqué regresiones nuevas bloqueantes en el diff revisado:

- Las listas explícitas de `User` y `Account` eliminan las navegaciones sensibles. Las claves proyectadas sostienen las comprobaciones de identidad y privacidad.
- `email` exige propietario o administrador **antes** de consultar el DataLoader. Su lectura agrupada, asincrónica y con cancelación no introduce una consulta por usuario.
- Los contadores de reportes quedan restringidos a Administrador/Moderador; `Subject.academicResources` queda excluido.
- Ambos resolvers laborales utilizan los filtros y ordenamientos explícitos, conservando las restricciones del servicio.
- HTTP y WebSocket comparten la configuración de tipos; no encontré una ruta alternativa que omita estos controles.
- Las eliminaciones en los documentos Apollo conservan identificadores y campos consumidos. No cambian las políticas de caché ni las fronteras de sesión.

La revisión corresponde a `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs:22`, `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs:7` y sus consumidores.

| ID | Severidad | Componente / resolver | Vector o condición | Riesgo |
|---|---|---|---|---|
| OBS-01 | Menor | Roadmap | Cabecera e indicadores aún muestran 816 core, 396 backend, 101 páginas e inmutabilidad respecto de `37ed360` | Contradicción con el corte vigente |
| OBS-02 | Media, evidencia | Pruebas de privacidad | Los 13 casos usan consultas del executor con EF InMemory; no ejercitan subscriptions, `Comment.reportCount` ni `email` junto con `account { createdAt }` | Esas variantes no quedan demostradas por esta suite |
| OBS-03 | Media, preexistente | Búsqueda por email / sesión WS | Persisten búsquedas mediante `Account.Email.Contains` y validación de identidad activa durante el handshake | Inferencia indirecta de email y revocación posterior al handshake siguen siendo límites conocidos |

OBS-01 consta en `docs/project_docs/ROADMAP.md:3`. OBS-02 se desprende de `API Graphql/Tests/Services.Tests/GraphQL/UserGraphQlPrivacyHardeningTests.cs:447`. OBS-03 ya está reconocido en `docs/audit/ratificaciones/AUDITORIA_PRIVACIDAD_USER_GRAPHQL_2026-12-02.md:52`; no fue introducido por este diff.

El mecanismo residual de inferencia consiste en variar un fragmento de email y observar cambios en los resultados, aunque el campo devuelto esté enmascarado. Esta aprobación del delta **no certifica ausencia absoluta de fugas preexistentes**.

La evidencia numérica y los artefactos resultaron concordantes:

| Comprobación | Resultado |
|---|---|
| Preflight | `409 + 420 = 829`; 9/9 gates, cero fallidas/omitidas, árbol limpio |
| SQL independiente | 11/11, mismo SHA completo `1b92b588f7c9474f809d4a6f7b0e217eeeb4a867` |
| Árboles de producto | Idénticos en `d715598`, `1b92b58` y `HEAD` |
| Memoria oficial | PDF: 73 páginas; DOCX: metadatos de 73 páginas |
| Presentación y maestro | PPTX: 14 diapositivas; PDF: 14 páginas; maestro: 16 páginas |
| SHA-256 | **5/5 calculados coinciden íntegramente con los suministrados** |
| Estado final | Worktree limpio; `git diff --check 15a7ecd..HEAD` sin incidencias |

Los resultados están respaldados por `docs/audit/evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json:6`, `docs/audit/evidencias/SQL_CONCURRENCY_MOD08_2026-12-02.md:5` y `docs/audit/DOCUMENTATION_STATUS.md:137`.

Para cerrar las observaciones, corresponde sincronizar los indicadores del roadmap, conservar explícitos los riesgos preexistentes y ampliar las variantes de prueba indicadas. No propongo cambios de producción sin un defecto nuevo demostrado.

**Límite de esta ratificación:** no ejecuté builds, suites, servidores ni una nueva auditoría visual. Contrasté los recibos archivados; no encontré un TRX del corte ni una transcripción SQL cruda enlazada. El smoke HTTP 6/6 carece de SHA explícito en su acta, por lo que no lo certifico como ejecutado sobre `1b92b58`. La comprobación de WebSocket fue estática.

---

## Seguimiento de Integración (`Local AGY · Pool B`)

- **OBS-01:** Cerrada en el commit de archivado actualizando la cabecera e indicadores de `docs/project_docs/ROADMAP.md` (`829/829` core = `409` xUnit + `420` Vitest, `11/11` SQL, `103` páginas vigentes y delta quirúrgico GraphQL sin cambios EF Core).
- **OBS-02 y OBS-03:** Conservadas explícitamente documentadas como límites de cobertura y deuda residual preexistente post-defensa (sin cambios de producción adicionales conforme a la recomendación de `6.2 Astra`).
