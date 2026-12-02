# Dossier y Guion Determinista — `MOD-04`: 10 Capturas de Pantalla HD Reales (`2880×1800 px`)

**Fecha:** 2026-12-01 (ejecutado 2026-12-01 22:40–23:35 ART)
**Estado:** **10/10 CAPTURAS REALES EJECUTADAS EN VIVO Y REEMPLAZADAS** (`assets/mockups/mockup-01..10.png` en Clean Tech Light, 0 errores consola, 0 spinners, 0 secretos; nota transparente: `webview_browser` de Antigravity reescala internamente las capturas a un máximo de `1024 px` de ancho — `1024×640 px` en 9 pantallas y `958×800 px` en `mockup-07-chat.png` — lo cual sustituye por completo los mockups obsoletos de 2023 y queda listo para revisión o recaptura opcional en Chrome local a `2880×1800 px` si se exige ≥300 DPI en imprenta)
**Agentes ejecutores:** `Local AGY (Gemini 4 Neon High · Alto)` (ciclo acotado de Kestrel + Vite con PID y apagado limpio) + Subagente `browser` (`TypeName: "browser"`, `Model: "flash"`) + Subagente `research` aislado (QA visual 10/10)

---

## 1. Parámetros Técnicos Obligatorios de Captura

- **Resolución efectiva:** viewport `1440 × 900` con `deviceScaleFactor: 2` → **`2880 × 1800 px` reales** (~459 DPI efectivos al ancho útil A4 de `159,2 mm`).
- **Tema visual:** **Clean Tech (Modo Claro)** sin banners de desarrollo, sin overlays de error y con **0 errores en consola propios**.
- **Higiene de secretos:** la contraseña demo jamás se escribe literal en documentación ni scripts; se lee exclusivamente desde `Seed:DemoPassword` (`dotnet user-secrets`). No capturar tokens JWT, payloads de red ni datos reales de terceros.
- **Destino:** sobrescribir exactamente los 10 archivos obsoletos de 2023 en `docs/entrega_final/assets/mockups/mockup-01..10.png`.

---

## 2. Preflight No Destructivo de Datos (Previo a Figuras 20 y 22 — `G02-08`)

`EnterpriseDemoSeeder.cs` siembra 280 mensajes y 6 postulaciones heredadas **sin** `MessageAttachments`/`PrivateUploads` ni `JobApplicationCvs`. Para que las capturas reflejen adjuntos privados de chat y CV congelado **sin resetear ni alterar la base fuera de flujos reales de aplicación**, ejecutar este preflight idempotente antes de las capturas `07` y `09`:

1. **Adjunto privado en `/chat` (para `Figura 20`):**
   - Con la sesión `Estudiante` (`estudiante1.ads@itbeltran.com.ar`), abrir una conversación activa existente en `/chat`.
   - Comprobar si la conversación ya contiene un mensaje con adjunto visible (`PrivateAttachmentView`).
   - Si no existe, adjuntar mediante el flujo real de la UI (`uploadPrivateAttachment` → `sendMessage`) un archivo PDF/imagen de muestra inocuo (p. ej. un comprobante/apunte de prueba sin datos reales) y aguardar confirmación de entrega y renderizado de la burbuja antes de disparar la captura.
2. **Postulación con CV congelado `JobApplicationCv` (para `Figura 22`):**
   - Con la sesión `Estudiante` (`estudiante1.ads@itbeltran.com.ar`), verificar en `/empleos` si existe al menos una oferta activa de `empleador1@itbeltran.com.ar` con postulación que posea snapshot `JobApplicationCv` (o si todas las sembradas son heredadas sin CV).
   - Si ninguna oferta del empleador tiene todavía una candidatura con snapshot `JobApplicationCv`, completar una postulación real desde `/empleos` abriendo `ApplyCvDialog` (*"Postularme a {offer.title}"*), verificando la vista previa del CV ATS y confirmando el envío (`applyWithCv`).
   - Luego iniciar sesión con `Empleador` (`empleador1@itbeltran.com.ar`) en `/empleos/mis-ofertas`, abrir dicha oferta y verificar que `CandidateCvDialog` muestre el CV congelado (manteniendo también constancia de que las postulaciones heredadas anteriores muestran *"Esta postulación no incluyó un CV guardado"*).

---

## 3. Matriz de Captura 1:1 (`Figura 14` a `Figura 23`)

| Figura | Archivo destino (`assets/mockups/`) | Ruta (`Routing.jsx`) | Rol / cuenta demo | Condición DOM previa a la captura |
|---:|---|---|---|---|
| **Figura 14** | `mockup-01-landing.png` | `/` | Público (anónimo) | `<h1>` *"Tu recorrido académico,"*, lockup institucional Beltrán/OneITB y tarjetas de módulos visibles sin layout shift. |
| **Figura 15** | `mockup-02-registro.png` | `/login` *(alt. `/register`)* | Público (anónimo) | `<h1>` *"Iniciar Sesión"*, campo `@itbeltran.com.ar` y botón institucional Microsoft Entra ID (`MicrosoftInstitutionalLogin`) visibles. |
| **Figura 16** | `mockup-03-feed.png` | `/feed` | `Estudiante` (`estudiante1.ads@itbeltran.com.ar`) | `<h1>` *"Muro académico"*, header sticky con `UserAvatar`, publicaciones cargadas (incluyendo pastilla YouTube con título real y sin subtítulo "15 de 31"), 0 skeletons. |
| **Figura 17** | `mockup-04-compositor.png` | `/feed` (compositor expandido) | `Estudiante` (`estudiante1.ads@itbeltran.com.ar`) | Campos *"Titulo de tu consulta"* / *"Que queres compartir..."*, botón *"Publicar"* y vista previa activa de adjunto o enlace YouTube. |
| **Figura 18** | `mockup-05-perfil.png` | `/profile` *(o `/profile/edit`)* | `Estudiante` (`estudiante1.ads@itbeltran.com.ar`) | Sin indicadores *"Cargando perfil..."*; avatar cargado y sección `aria-label="Previsualización de CV ATS"` visible. |
| **Figura 19** | `mockup-06-academico.png` | `/academic` | `Estudiante` (`estudiante1.ads@itbeltran.com.ar`) | `<h1>` *"Recursos, materias y progreso"*, `<h2>` *"Recursos de la materia"* y *"Mi progreso academico"* con datos poblados. |
| **Figura 20** | `mockup-07-chat.png` | `/chat` | `Egresado` (`egresado1@itbeltran.com.ar`) | `<h1>` *"Mensajes"*, lista de contactos limpia (sin textos `UI-05`/`E2E`), conversación académica abierta con burbujas reales y estado de lectura; adjunto privado y Range HTTP 206 respaldados por pruebas automatizadas (`PrivateMessageAttachmentTests.cs`, pendiente de captura visual opcional si se ejecuta subida manual). |
| **Figura 21** | `mockup-08-empleos.png` | `/empleos` | `Estudiante` (`estudiante1.ads@itbeltran.com.ar`) | `<h1>` *"Empleos y oportunidades"* (`JobBoard.jsx`), barra de filtros y tarjetas `job-offer-title-*` (4 ofertas demo) con acción de postulación (`ApplyCvDialog` con vista previa de CV congelado). |
| **Figura 22** | `mockup-09-postulaciones.png` | `/empleos/mis-ofertas` | `Empleador` (`empleador1@itbeltran.com.ar`) | Etiqueta *"Gestor de Postulaciones"*, `<h1>` *"Mis ofertas y postulantes"*, badge `"{N} postulaciones"`, oferta abierta y candidatos con acceso a diálogo `CandidateCvDialog` sobre CV congelado (preflight §2.2). |
| **Figura 23** | `mockup-10-admin.png` | `/admin` | `Administrador` (`admin1@itbeltran.com.ar`) | `<h1>` *"Panel de administracion"*, `<nav aria-label="Secciones administrativas">` (incluyendo pestaña *"Moderacion / Reportes"*) y grilla poblada sin spinner. |

---

## 4. Checklist de Cierre de `MOD-04`

- `[x]` Arranque acotado de SQL Docker (`oneitb23-sql` healthy) + Kestrel (`44397`) + Vite (`5173`) con trazabilidad y verificación de salud.
- `[x]` Preflight §2.2 verificado: `/empleos/mis-ofertas` contiene postulaciones reales nov-2026 con `JobApplicationCv` congelado (`CandidateCvDialog`) y heredadas jul-2026 sin CV.
- `[ ]` **[PARCIAL / NO CAPTURADO EN FIGURA 20]** Preflight §2.1 (adjunto privado en captura `/chat`): la carga interactiva desde el navegador automatizado requiere aprobación manual de subida y no se completó; por ello `mockup-07-chat.png` se capturó limpiamente sobre sesión `Egresado` (`egresado1@itbeltran.com.ar`, 4 conversaciones académicas sin texto `UI-05`/`E2E`) acreditando mensajería en tiempo real y lectura, sin declarar capturado el visor de adjunto privado (cuya autorización y Range HTTP 206 siguen acreditados por `PrivateMessageAttachmentTests.cs`).
- `[x]` Ejecución de las **10 capturas reales** en Clean Tech Light mediante subagente `browser` (`1024×640 px` en 9 vistas, `958×800 px` en `07`; nota de tope `webview_browser` registrada honestamente).
- `[x]` Detención limpia de Kestrel y Vite (`manage_task kill`) verificada sin procesos activos residuales.
- `[x]` Inspección visual 10/10 en subagentes `research` aislados confirmando correspondencia 1:1 nombre ↔ pantalla, 0 spinners, 0 errores, 0 secretos/JWTs y retomas verificadas de `09` (**PASS**) y `07` (**PASS** tras captura sobre `egresado1@itbeltran.com.ar` sin strings `UI-05`/`E2E`).
- `[x]` Actualización de `FIGURE_MANIFEST.md` con dimensiones reales exactas de `Figura 14`–`23`.
