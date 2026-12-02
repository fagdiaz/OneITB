# Dictamen de Ratificación y Certificación — Auditoría Manual Rol Estudiante

- **Fecha:** 2026-11-19
- **Canal Auditor:** Canal 1 `[OneITB] Auditoría & Arquitectura`
- **Modelo Auditor:** `6.2 Astra` (Razonamiento: Alto)
- **Rama:** `release/2026-11-19-etapa-final-code-freeze`
- **Base HEAD:** `a80581ccc4e9ebcc3e76edec6ad11a522a3681d3`
- **Estado:** **APROBADO Y CERTIFICADO FORMALMENTE (9/9 Compuertas speckit-stabilize PASS)**

---

## 1. Resumen Ejecutivo y Alcance del Lote

El presente dictamen formaliza la auditoría de seguridad, arquitectura y estabilización de las correcciones implementadas en respuesta a las observaciones de la auditoría manual del rol **Estudiante** en OneITB23.

A lo largo de cinco rondas de revisión técnica e iteración estricta entre Local AGY (`Gemini 3.8 Flash High`) y Canal 1 (`6.2 Astra` · Alto), se depuraron y verificaron de forma falsable todos los componentes afectados en el frontend, manteniendo el Code Freeze de backend inmutable (0 modificaciones en `API Graphql/`, `Services/`, `Data/` ni modelos de EF Core).

---

## 2. Matriz de Resoluciones — Auditoría Manual Estudiante

| Ítem | Observación Original | Componente | Resolución Arquitectónica Implementada |
|---|---|---|---|
| **1** | Botones sin sombreado y cursor flecha en header y autor | `index.css`, `Nav.jsx`, `Header.jsx`, `NotificationBell.jsx`, `Feed.jsx` | Se configuró `cursor: pointer` en selectores base interactivos; se incorporó `cursor-pointer` en botones de navegación, campana y perfiles. El nombre y avatar del autor en las publicaciones ahora son enlaces clicables directos a `/profile/:id`. |
| **2** | Error 404 en consola al cargar avatar/imagen JPG de prueba | `API Graphql/OneITB/wwwroot/uploads/` | Se aprovisionó el recurso local `47aab6d84a40482aa75c1081cce21da7.jpg`, erradicando el 404 de consola (HTTP 200 OK verificado). |
| **3** | Subtítulo "X de Y publicaciones" inconsistente y paginación confusa | `Feed.jsx`, `FeedPaginationControls.jsx` | Se eliminó el subtítulo que contrastaba el conteo local de carrera con el total institucional. Al agotarse las publicaciones o cuando el servidor no entrega más elementos, el botón de carga transiciona al estado terminal «No hay más publicaciones para mostrar.» |
| **4** | Publicación recién creada no aparecía primera para su autor | `Feed.jsx` | Soporte reactivo inmediato mediante `promotedPostIds`. La publicación creada se promueve al tope local del muro en la sesión activa sin alterar el orden persistido del backend en recargas. |
| **5 & 6** | Enlaces de YouTube en texto y múltiples links | `RichPublicationText.jsx` (NUEVO), `MediaViewerModal.jsx` | Se implementó transformación reactiva de URLs de YouTube mediante oEmbed público, mostrando título real, ícono de YouTube y enlace externo seguro (`target="_blank" rel="noopener noreferrer"`). En el modal se añadió `enablejsapi=0` y `clipboard-write` para suprimir ruidos de consola. |
| **7** | Header se perdía al hacer scroll hacia abajo | `Header.jsx` | Header permanentemente fijo (`sticky top-0`) con blur dinámico y sombra sutil al escrolear. Se removió el ocultamiento automático `-translate-y-full`. |
| **8** | Burbuja grisada en selector de filtros de avatar | `AvatarEditorModal.jsx` | Se implementó previsualización interactiva con miniatura circular de la imagen real del usuario renderizada con el filtro CSS (`grayscale`, `sepia`, `contrast`, `cool`, `warm`) y tinte aplicados. |

---

## 3. Dictámenes Forenses de Canal 1 (Astra 6.2) y Remediaciones R1 a R5

### R1 & R2: Desacople de Datos y Estados de Paginación (EST-01 y EST-02)
- **EST-01 (Media):** Astra detectó que `createdPosts` en `Feed.jsx` conservaba una copia snapshot de los datos del post creado, causando resurrección zombie al eliminar la publicación o datos desactualizados en ediciones.
  * *Solución:* Se eliminó `createdPosts` y se adoptó `promotedPostIds`. Los datos de renderizado derivan de forma estricta de la caché normalizada de Apollo (`posts`). Se purga el ID inmediatamente en `handleTogglePost` y ante cambios de sesión/filtros.
- **EST-02/R2-A & R2-B (Media):** En `useInquiryPage.js`, `updateQuery` utilizaba una firma incompatible con Apollo (`(previous, { fetchMoreResult })`), y el bloqueo de concurrencia utilizaba la clave del filtro, permitiendo carreras entre `refetch()` y peticiones previas.
  * *Solución:* Se adaptó la firma a `{ fetchMoreResult }`, se introdujo guarda estricta pre-fusión por generación (`generationRef`), y se asignó un token exclusivo por petición (`inFlightTokenRef = Symbol('loadMoreToken')`).

### R3 & R4: Deduplicación de Queries y Falsabilidad Foco (EST-02/R3-A, EST-01/R3-T)
- **EST-02/R3-A (Media):** Astra demostró que Apollo Client reutilizaba transportes en vuelo entre peticiones con igual cursor de offset tras un `refetch()`.
  * *Solución:* Se desactivó quirúrgicamente la deduplicación en `fetchMore`: `context: { queryDeduplication: false }`.
- **EST-01/R3-T (Menor):** Se requirió probar que la purga de promoción es falsable e independiente de la exclusión del backend.
  * *Solución:* En `Feed.interactions.test.jsx`, se mantuvo pendiente la mutación de baja mientras Apollo conservaba ambos posts; se demostró que el orden visual revertía de inmediato a `[post-other, post-mine]` antes del refetch. Se verificó que al omitir la purga de `promotedPostIds`, la prueba fallaba exactamente en esa aserción.

### R5: Ratificación Técnica Plena
Canal 1 (`6.2 Astra`) ratificó el diseño de la prueba falsable y la resolución integral de EST-01, EST-02 y EST-03, condicionando el cierre a la ejecución y registro de los gates oficiales de estabilización.

---

## 4. Evidencia Oficial de Estabilización Dual-Stack (Constitution §IX)

La corrida oficial se ejecutó mediante `.agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1`:

```powershell
& ".agents/skills/speckit-stabilize/scripts/preflight_stabilize.ps1" -RunTests $true -Certify -ExpectedBackendBaseline 396 -ExpectedFrontendBaseline 420 -AuthorizedBranch "release/2026-11-19-etapa-final-code-freeze"
```

### Resultados de las 9 Compuertas (9/9 PASS):

1. **`git-diff-check` (PASS):** Árbol de trabajo con formato limpio y consistencia de saltos de línea.
2. **`secret-leak-and-untracked-configs` (PASS):** Cero secretos, tokens JWT o variables de entorno expuestas.
3. **`backend-dotnet-build` (PASS):** `API Graphql/OneITB/GraphQL.csproj` compilado en **Release (.NET 8)** con **0 errores y 0 advertencias**.
4. **`frontend-vite-build` (PASS):** Producción compilada en **Vite v8.0.16** en **688 ms** (0 errores, 0 advertencias).
5. **`backend-regression-suite` (PASS):** **396 pasadas de 396 tests totales** (0 fallos, 0 omitidos). Categorías opt-in GOB12SqlConcurrency (11), GOB15BcryptBenchmark (1) y VendorAdvisoryGHSA (1) informadas por separado conforme a Roadmap.
6. **`frontend-regression-suite` (PASS):** **420 pasadas de 420 tests totales en 72 suites** (0 fallos, 0 omitidos). Conciliación: +13 tests (+1 suite `RichPublicationText.test.jsx`, +2 tests de generación/concurrencia en `useInquiryPage.test.js`, +2 tests de promoción/purga en `Feed.interactions.test.jsx`).
7. **`frontend-oxlint-check` (PASS):** `oxlint 1.94.0` ejecutado sobre 222 archivos: **0 errores, 0 advertencias**.
8. **`ef-pending-model-changes` (PASS):** Verificación con `dotnet ef migrations has-pending-model-changes --configuration Release --no-build`: *"No changes have been made to the model since the last migration."*
9. **`speckit-dod-compliance` (PASS):** Rama `release/2026-11-19-etapa-final-code-freeze` autorizada y alineada con la especificación activa.

* **Acta JSON de Certificación:** [`docs/audit/evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json`](../evidencias/PREFLIGHT_CERTIFIED_AUDITORIA_ESTUDIANTE_2026-11-19.json) (`Status: PASS`, `Certified: true`).

---

## 5. Dictamen Final y Cierre

El lote de correcciones de la Auditoría Manual del Rol Estudiante queda **FORMALMENTE APROBADO Y CERTIFICADO**.
Los servicios locales permanecen activos y saludables:
- **Backend Kestrel (.NET 8):** `http://localhost:5000/graphql` -> HTTP 200 OK.
- **Frontend Vite (React 18):** `http://localhost:5173` -> HTTP 200 OK.

Conforme a la regla de gobernanza y AGENTS.md §8, no se realizan commits ni operaciones de red (push) automáticas sin la instrucción explícita del usuario.
