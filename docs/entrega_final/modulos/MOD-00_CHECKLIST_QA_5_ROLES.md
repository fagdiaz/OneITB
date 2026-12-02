# Checklist Operativo y Evidencia — `MOD-00`: Auditoría de los 5 Roles Restantes

**Fecha de ejecución:** 2026-12-01 (22:18–22:38 ART)
**Estado:** **PASS EN LOS 5 ROLES RESTANTES (6/6 roles institucionales verificados en vivo)** — 0 errores de consola, 0 errores GraphQL, 100 % de controles negativos de autorización verificados bajo Code Freeze (pendiente únicamente autorización de commits limpios por lote para `WorkingTreeClean: true`)
**Rama / Entorno:** `release/2026-11-19-etapa-final-code-freeze` · HEAD `a80581c` · `oneitb23-sql` (`healthy`) + Kestrel `https://localhost:44397` (`1.0.0+a80581ccc4e9ebcc3e76edec6ad11a522a3681d3`) + Vite `http://localhost:5173`
**Seguridad de credenciales:** La contraseña demo se leyó exclusivamente desde `dotnet user-secrets` (`Seed:DemoPassword`) sin persistirse en archivos, logs ni capturas.

---

## 1. Matriz de Recorrido y Resultados por Rol (`2026-12-01`)

| Rol | Cuenta Demo Auditada | Rutas Verificadas | Resultado y Evidencia Observada | Estado |
|---|---|---|---|---|
| **Profesor** | `profesor1.ads@itbeltran.com.ar` (ADS) | `/login`, `/feed`, `/academic`, `/profile`, `/empleos`, `/admin`, `/moderacion`, `/empleos/mis-ofertas` | **PASS.** `/academic` cargó `Analisis de Sistemas (ADS)` (`BDD`, `ISOFT`, `PROG1`) con `Nuevo recurso` y `Cargar progreso` acotado a sus 3 alumnos ADS (`GAP-AUTH-02`); `/profile` mostró CV docente completo; `/empleos` en modo estrictamente solo lectura (`0` botones `Postularse`, `0` formularios de publicación); **Negativo AuthZ:** `/admin`, `/moderacion` y `/empleos/mis-ofertas` mostraron `"Acceso restringido"` sin fuga de datos; `Salir` cerró sesión limpio. `0` errores consola/GraphQL. | `[x]` |
| **Moderador** | `moderador1@itbeltran.com.ar` | `/login`, `/feed`, `/moderacion`, `/academic`, `/empleos`, `/admin`, `/empleos/mis-ofertas` | **PASS.** Navbar mostró `Moderación` y ocultó `Admin` y `Postulaciones`; `/moderacion` cargó **Reportes de Comunidad** (`1` reporte `Pending` + `1` en historial) y **Auditoría de Moderación** (`3` filas); **Negativo AuthZ:** `/admin` y `/empleos/mis-ofertas` mostraron `"Acceso restringido"`, `/empleos` solo lectura y `/academic` sin escritura docente. `0` errores consola/GraphQL. | `[x]` |
| **Administrador** | `admin1@itbeltran.com.ar` | `/login`, `/admin` (7 pestañas), `/moderacion`, `/empleos`, `/empleos/mis-ofertas`, `/academic`, `/logout` | **PASS.** Las **7 pestañas de `/admin`** cargaron pobladas (`Usuarios`: 17, `Materias`: 6, `Publicaciones`: 63 activas, `Comentarios`, `Moderación / Reportes`, `Auditoría`: 3 filas, `Solicitudes de Empleadores`: 3 estados); acceso habilitado en `/moderacion`, `/empleos` (`+ Publicar Oferta`), `/empleos/mis-ofertas` (`Gestor de Postulaciones`) y `/academic` (9 carreras + `Sincronizar SIU`); **Aislamiento de sesión:** tras `Salir`, visitar `/admin` redirigió a `/login`. `0` errores consola/GraphQL. | `[x]` |
| **Egresado** | `egresado1@itbeltran.com.ar` (ADS) | `/login`, `/feed`, `/academic`, `/profile`, `/profile/edit`, `/empleos`, `/admin`, `/moderacion`, `/empleos/mis-ofertas` | **PASS.** Exento de `/onboarding/academic`; `/academic` cargó progreso `Approved` (`BDD` 8, `ISOFT` 8.5, `PROG1` 7.5) con `Descargar CSV` e `Imprimir constancia`; `/profile` y `/profile/edit` renderizaron CV ATS y vista previa en vivo; `/empleos` mostró `Empleos y oportunidades` sin `+ Publicar Oferta` y abrió `ApplyCvDialog` con vista previa de CV congelado (`Confirmar postulación`); **Negativo AuthZ:** `/admin`, `/moderacion` y `/empleos/mis-ofertas` mostraron `"Acceso restringido"`. `0` errores consola/GraphQL. | `[x]` |
| **Empleador** | `empleador1@itbeltran.com.ar` (*Beltran Tech Lab*) | `/employer-login`, `/login`, `/feed`, `/empleos`, `/empleos/mis-ofertas`, `/academic`, `/admin`, `/moderacion` | **PASS.** `/employer-login` cargó formulario corporativo (correo + CUIT) sin errores; navbar mostró `Postulaciones` y ocultó `Admin`/`Moderación`; `/empleos` habilitó `+ Publicar Oferta` sin `Postularse`; `/empleos/mis-ofertas` cargó `5 ofertas · 7 postulaciones` y `CandidateCvDialog` validó tanto **CV congelado ATS** (postulaciones nov-2026) como **aviso explícito heredado** (`"Esta postulación no incluyó un CV guardado"`, jul-2026); **Negativo AuthZ:** `/admin` y `/moderacion` bloquearon con `"Acceso restringido"` y `/academic` solo lectura sin SIU. `0` errores consola/GraphQL. | `[x]` |

---

## 2. Observaciones No Bloqueantes Registradas (Respetando Code Freeze)

Sin defectos funcionales, de seguridad ni errores de consola/GraphQL en ninguno de los 5 roles. Se dejan documentadas como observaciones cosméticas/de accesibilidad menores para evolución posterior (no requieren alterar lógica en Code Freeze):
1. **Asset local heredado en BD dev:** `GET /uploads/96e51b798ab845098bd479ef82560f95.jpg` devolvió `404` en `/feed` (`UserAvatar` aplicó fallback sin error de consola).
2. **Landmarks HTML anidados:** `/profile` y `/empleos` renderizan `<main>` dentro del `<main>` de `PrivateLayout`.
3. **Scroll interno menor:** en `/admin` → `Solicitudes de Empleadores` a `1280×800` la tabla usa su contenedor `overflow-x-auto` para la columna derecha `Acciones`; en `CandidateCvDialog` con CV extenso los botones de estado quedan debajo del pliegue interno del modal.

---

## 3. Controles Transversales de `MOD-00`

- `[x]` **Baseline dual-stack verificado en la misma sesión:** `.NET Release` `0/0`, `xUnit core` **`396/396`**, `EF Core` `0` pending model changes, `Vitest` **`420/420`** (`72` suites — **`816/816` core**), `Vite build` PASS, `oxlint` **`0/0`**.
- `[x]` **0 errores de consola propios** y **0 errores GraphQL** en los 5 roles (`Profesor`, `Moderador`, `Administrador`, `Egresado`, `Empleador`).
- `[x]` **Aislamiento de sesión Apollo** verificado entre roles y tras `/logout`.
- `[ ]` **Limpieza de procesos:** detener Kestrel y Vite al finalizar `MOD-04` y registrar verificación.
- `[ ]` **Cierre Git (bajo autorización explícita del titular):** separar commits limpios por lote para lograr `WorkingTreeClean: true` y ejecutar preflight certificado + `GOB12SqlConcurrency` en `MOD-08`.
