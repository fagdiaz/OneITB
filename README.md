# OneITB23

Plataforma web institucional que integra red social académica, perfiles tipo CV,
recursos por materia, mensajería privada, moderación y Bolsa de Trabajo con gestión de
ofertas y postulaciones.

El repositorio corresponde a la Práctica Profesionalizante III de la Tecnicatura
Superior en Análisis de Sistemas del Instituto Tecnológico Beltrán.

## Estado del proyecto

| Indicador | Estado documentado (Corte Certificado `305fe2b` / Memoria `v3.2` `882a797`) |
|---|---|
| Alcance contabilizado | **100 % (117/117)**: 46 ítems verificados `[V]` y 71 implementados `[I]` |
| Backend automatizado | **417/417** pruebas xUnit Release aprobadas (0 omitidas; incluye hardening GraphQL `d715598` y cierre `A1–A3` `8952144`) |
| Frontend automatizado | **420/420** pruebas Vitest aprobadas en 72 suites (0 omitidas; `oxlint 0/0`) |
| Línea base core certificada | **837/837 PASS** sobre SHA limpio `305fe2b` (`PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`, commit `55156ca`) + **11/11** `GOB12SqlConcurrency` en SQL Server 2022 (`SQL_CONCURRENCY_MOD08_2026-12-02.md`); cortes históricos `829/829` (`1b92b58`), `803/803` (`6cd5295`) y `785/785` (`v1.0.0-rc`) |
| Entrega | **Release Candidate académico**, core Feature Complete y Code Freeze operativo; tag `v1.0.0-rc` registrado en `d806822` y verificado en `origin` (`9faddd9`, ratificado en `RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md`); instalador guiado/offline en `7ca8fb6`/`e3d1421` |
| Base de datos | 38 migraciones fuente sin drift de modelo sobre 39 entidades (`DbSet`) y 67 FKs; base demo canónica con doble seed idempotente y seis roles |

La línea base core vigente está certificada en **837/837** pruebas automatizadas (**417** xUnit
Release + **420** Vitest en **72** suites, `oxlint 0/0`) más **11/11** pruebas separadas de
concurrencia SQL Server 2022 (`GOB12SqlConcurrency`) sobre el SHA limpio `305fe2b` (archivado en
`55156ca` con `PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json` y `SQL_CONCURRENCY_MOD08_2026-12-02.md`,
tras el hardening GraphQL `d715598` y el cierre `A1–A3` / `OBS-02` `8952144` ratificados por
auditoría cross-family). Como cortes históricos se conservan `803/803` (`6cd5295`, Spec 228),
`785/785` (`37ed360` / tag `v1.0.0-rc`) y `234`/`252` (Spec 218, 08/08/2026).
La defensa planificada para el 7 de agosto de 2026 no ocurrió porque no se completaron a tiempo
la documentación final, el refinamiento/cierre y la auditoría manual coordinada. La mesa oficial
quedó inscripta y aceptada en SIU Guaraní para el **viernes 11 de diciembre de 2026, de 18:00 a
22:00** (**Tercer Turno Diciembre 2026**, *Prácticas Profesionalizantes III Regular TN*, ISFT N.º
197 Sede Avellaneda). El detalle de compuertas y verificación se administra en el
[Roadmap](docs/project_docs/ROADMAP.md), el
[Manifiesto Oficial RC](docs/audit/CANDIDATE_MANIFEST_RC.md) y el
[Runbook](docs/audit/RUNBOOK_DEV.md).

El 100 % contabilizado expresa cobertura del alcance comprometido. No equivale a
certificación de seguridad, despliegue cloud aceptado ni validación de proveedores
externos.

## Capacidades principales

- Autenticación local con JWT, BCrypt, lockout y autorización por rol.
- Microsoft Entra ID organizacional mediante redirect, Authorization Code + PKCE y
  canje por una sesión local; una cuenta institucional real alcanzó onboarding y muro.
- Perfiles académicos y CV relacional con privacidad, avatar, carreras e impresión.
- Feed contextual por carrera con publicaciones multimedia, comentarios, menciones,
  reacciones, seguimiento, reportes y moderación reversible.
- Chat uno a uno y notificaciones en tiempo real mediante GraphQL Subscriptions.
- Materias, correlatividades, recursos académicos, progreso, constancias y adaptador SIU
  simulado.
- Bolsa de Trabajo y Gestor de Ofertas y Postulaciones con onboarding B2B de empleadores.
- Panel administrativo, Audit Trail, auditoría de moderación y seeder empresarial.
- Infraestructura Docker, Redis y Mailpit locales; adaptadores condicionales para Redis,
  SMTP y Cloudinary externos.

## Stack técnico

| Capa | Tecnologías |
|---|---|
| Backend | .NET 8, Hot Chocolate 14.2.0, Entity Framework Core 8.0.6 |
| Persistencia | SQL Server 2022 |
| Frontend | React 18, Apollo Client 3.7, Vite 8, Tailwind CSS 4 |
| Tiempo real | GraphQL sobre WebSocket; Redis Pub/Sub opcional |
| Infraestructura | Docker Compose y Nginx para la plantilla productiva |
| Testing | xUnit, Hot Chocolate executor, Vitest y React Testing Library |

Las operaciones de negocio utilizan `/graphql`. La carga binaria desacoplada utiliza el
endpoint autenticado `POST /api/upload`; no se transportan archivos como `Upload` de
GraphQL.

## Estructura del repositorio

```text
API Graphql/             Backend, dominio, servicios, GraphQL y migraciones
FrontEnd/OneItb-FE/      Cliente React/Vite
docs/project_docs/       Alcance, arquitectura y Roadmap
docs/audit/              Runbook, auditoría, estado e historial técnico
docs/academic/           Síntesis académica, requisitos, casos de uso y diagramas
docs/entrega_final/      Memoria APA 7 y guía de maquetación
scripts/                 Gates finitos, validación y recuperación de la demo
```

`specs/`, `.specify/` y `.agents/` contienen las especificaciones, templates y herramientas
de gobernanza y preflight versionadas para asegurar la reproducibilidad en clones limpios.
`core-web/` y los perfiles temporales son espacios locales de trabajo excluidos de Git.
La evidencia oficial y documentación del producto se consolidan en `docs/`.

## Requisitos locales

- Windows con PowerShell 5.1 o superior.
- .NET SDK 8.x y `dotnet-ef` 8.0.6.
- Node.js `^20.19.0` o `>=22.12.0`.
- Docker Desktop/Engine con Compose v2.
- Certificado HTTPS de desarrollo confiable.

Puertos canónicos:

| Servicio | Dirección local |
|---|---|
| Frontend Vite | `http://localhost:5173` |
| Backend HTTPS | `https://localhost:44397` |
| Backend HTTP | `http://localhost:5000` |
| SQL Server Docker | `localhost,1433` |

## Inicio local seguro

En Windows, hacé doble clic en `scripts/Instalar-OneITB23.cmd`. Elegí descargar
o actualizar con Git, o preparar el proyecto que ya tenés. El selector pide
la carpeta exacta y muestra cómo quedará antes de que confirmes.

- Para actualizar, elegí la raíz de la copia Git. Se usa la rama remota
  vinculada y solo se permite un avance rápido sobre una copia limpia.
- Para descargar, elegí una carpeta vacía. Los archivos quedarán directamente
  dentro de esa carpeta.
- Para configurar, elegí la raíz de la copia local.

Luego se comprueban las herramientas, se restauran las dependencias,
se prepara SQL Server y se inicia la aplicación. El instalador abre
[http://localhost:5173](http://localhost:5173) cuando la web, GraphQL y SQL
responden. Presioná Enter en la consola para detener la web y la API.

Si Windows requiere un reinicio para completar la instalación de herramientas,
el instalador continúa al volver a iniciar sesión. Para revisar el entorno
sin instalar, ejecutá `scripts\Instalar-OneITB23.cmd -CheckOnly`.

La instalación completa, creación de secretos, recuperación de base y resolución de
problemas están documentadas en el
[Runbook de desarrollo](docs/audit/RUNBOOK_DEV.md). El flujo resumido es:

1. Crear `.env` desde `.env.example` sin sobrescribir uno existente.
2. Configurar una contraseña SQL local fuerte y los `dotnet user-secrets` requeridos.
3. Levantar SQL Server con Docker Compose y esperar el estado `healthy`.
4. Restaurar dependencias y aplicar las migraciones.
5. Iniciar backend y frontend en terminales dedicadas.

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
docker compose config --quiet
docker compose up -d oneitb-sql
docker compose ps
```

No continuar con migraciones hasta configurar la cadena local mediante user-secrets.
No se incluyen contraseñas demo ni secretos en este README.

Después de completar las secciones 3.2 a 3.5 del Runbook:

```powershell
dotnet ef database update `
  --project "API Graphql/Data/Data.csproj" `
  --startup-project "API Graphql/OneITB/GraphQL.csproj"
```

Terminal dedicada para backend:

```powershell
dotnet run --project "API Graphql/OneITB/GraphQL.csproj" --launch-profile OneITB
```

Terminal dedicada para frontend:

```powershell
Push-Location "FrontEnd/OneItb-FE"
npm.cmd ci
npm.cmd run dev
```

`dotnet run` y `npm.cmd run dev` son procesos bloqueantes. Deben detenerse con `Ctrl+C`.

## Validación finita

Estos comandos compilan y ejecutan suites sin iniciar servidores persistentes:

```powershell
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore --filter "Category!=GOB12SqlConcurrency&Category!=GOB15BcryptBenchmark&Category!=VendorAdvisoryGHSA"
dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release
dotnet ef migrations has-pending-model-changes `
  --project "API Graphql/Data/Data.csproj" `
  --startup-project "API Graphql/OneITB/GraphQL.csproj"

Push-Location "FrontEnd/OneItb-FE"
npm.cmd run test -- --run
npm.cmd run build
Pop-Location
```

Los scripts `validate-predefense.ps1`, `validate-local-infrastructure.ps1` y
`validate-demo-database.ps1` tienen precondiciones y efectos diferentes. Leer la matriz
de validación del Runbook antes de ejecutarlos. El script `reset-demo-database.ps1` es
destructivo y solo se admite contra la base demo local con confirmación explícita.

Compilar es necesario, pero no demuestra por sí solo que GraphQL, autenticación,
persistencia, WebSockets o un recorrido de navegador funcionen.

## Documentación canónica

| Documento | Propósito |
|---|---|
| [Roadmap](docs/project_docs/ROADMAP.md) | Única fuente de avance, pendientes, prioridades y tiempos de cierre |
| [Alcance y requerimientos](docs/project_docs/scope-and-requirements.md) | Actores, permisos, 48 RF, 12 BR, 12 RNF y exclusiones |
| [Arquitectura](docs/project_docs/architecture-and-design.md) | Componentes, dominio, seguridad, integraciones y decisiones |
| [Runbook](docs/audit/RUNBOOK_DEV.md) | Instalación, secretos, operación, validación y recuperación |
| [Auditoría final](docs/audit/FINAL_AUDIT_REPORT.md) | Dictamen técnico, riesgos, evidencia y recomendación de liberación |
| [Estado documental](docs/audit/DOCUMENTATION_STATUS.md) | Precedencia y preparación de cada documento |
| [Development Log](docs/audit/DEVELOPMENT_LOG.md) | Historial técnico en cronología inversa |
| [Memoria técnica](docs/entrega_final/DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md) | Documento académico integral en Markdown y APA 7 |
| [Guía de maquetación](docs/entrega_final/GUIA_MAQUETACION_FINAL.md) | Gates para figuras, DOCX, PDF, imprenta y defensa |

La memoria técnica institucional vigente (`OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.docx` y `.pdf`,
edición `v3.2`, 84 páginas, 30 figuras APA 7 y 38 referencias bibliográficas, consolidada en `882a797`)
y el paquete de defensa (`OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf` y `OneITB23-Paquete-maestro.pdf`)
reflejan la línea base core certificada de **837/837** pruebas automatizadas (+ **11/11** SQL Server 2022),
39 entidades (`DbSet`), 67 FKs y 38 migraciones, con verificación de procedencia criptográfica en
`docs/entrega_final/salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.provenance.json` (acta visual delta
`MOD-06` para `v3.2` registrada como pendiente; la última acta visual cerrada corresponde a `v3.0`, 73 págs.).

## Límites vigentes

La demostración local controlada no queda bloqueada por estos puntos, pero no deben
ocultarse al evaluar un piloto o producción:

- Archivos locales servidos sin autorización por objeto.
- Certificado SQL productivo y observabilidad central todavía no aceptados.
- Microsoft Entra conserva pruebas de cancelación/error, logout y segunda cuenta;
  SMTP, Redis y Cloudinary reales requieren smoke tests en el ambiente de destino.
- El almacenamiento es explícito por ambiente: `Local` solo en Development y
  `Cloudinary` fail-closed en Production; no existe fallback silencioso.
- Integración SIU implementada mediante un adaptador simulado, no oficial.

El detalle, severidad y tratamiento esperado se mantienen en el Roadmap y en el reporte
de auditoría final.

## Flujo de contribución

1. Leer `.specify/feature.json`, la constitución y la spec activa.
2. Consultar el Roadmap antes de modificar alcance o estado.
3. Implementar con autorización, errores, rendimiento y pruebas proporcionales al riesgo.
4. Registrar evidencia realmente ejecutada; no promover `[I]` a `[V]` por inferencia.
5. Agregar una sola entrada al inicio del Development Log y sincronizar los documentos
   afectados.
6. Mantener secretos, artefactos temporales, specs locales y logs fuera del commit.

No se realizan commits automáticos: cada commit debe ser manual, explicable y limitado a
una unidad de cambio coherente.
