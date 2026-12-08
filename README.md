# OneITB23

Plataforma web institucional que integra red social académica, perfiles tipo CV,
recursos por materia, mensajería privada, moderación y Bolsa de Trabajo con gestión de
ofertas y postulaciones.

El repositorio corresponde a la Práctica Profesionalizante III de la Tecnicatura
Superior en Análisis de Sistemas del Instituto Tecnológico Beltrán.

## Estado del proyecto

| Indicador | Estado documentado (Corte Release Candidate y Revisión 6cd5295) |
|---|---|
| Alcance contabilizado | **100 % (117/117)**: 46 ítems verificados `[V]` y 71 implementados `[I]` |
| Backend automatizado | **396/396** pruebas xUnit Release aprobadas (0 omitidas; código inmutable respecto a `37ed360`) |
| Frontend automatizado | **407/407** pruebas Vitest aprobadas en 71 suites (revisión `6cd5295` con Spec 228 `UserAvatar`) |
| Línea base core certificada | **803/803 PASS** en corte `6cd5295` (certificada en preflight oficial `PREFLIGHT_CERTIFIED_6cd5295.json`); **785/785 PASS** en corte histórico `v1.0.0-rc`; +11 SQL concurrencia |
| Entrega | **Release Candidate académico**, core Feature Complete y Code Freeze operativo local; tag local `v1.0.0-rc` registrado en `d806822` y verificado en remoto `origin` (objeto `9faddd9`, ratificado en `RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md`) |
| Base de datos | 38 migraciones fuente sin drift de modelo (34 migraciones base para seed Spec 196 + 4 post-seeder); base demo canónica con doble seed idempotente y seis roles |

La línea base core histórica del Release Candidate está certificada en 785 pruebas sobre el
corte `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` (con evidencias consolidadas en el tag local
`v1.0.0-rc` / HEAD `d806822`). La revisión posterior `6cd5295` conserva el backend inmutable
respecto a `37ed360` e incorpora la extracción modular de presentación de `UserAvatar` (Spec 228),
alcanzando una línea base core certificada de 803 pruebas automatizadas (396 backend + 407 frontend en
71 suites; formalmente certificada al 100% PASS mediante la corrida oficial de preflight
`PREFLIGHT_CERTIFIED_6cd5295.json` y ratificada por auditoría independiente de Canal 1 Astra).
Como hito histórico previo, la Spec 218 ejecutó 234/234 backend y 252/252 frontend al 08/08/2026.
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
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release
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

La memoria técnica institucional (`OneITB23_Memoria_Tecnica_PP3_2026_v2_OFICIAL_IMPRENTA.docx` y `.pdf`, 63 páginas)
y las diapositivas de defensa (`OneITB23-Defensa.pptx` y `OneITB23-Diapositivas.pdf`) se encuentran
regeneradas y sincronizadas formalmente con la línea base core certificada de 803 pruebas automatizadas
y 38 migraciones bajo las compuertas DF-05/DF-06 y DF-07, con tablas con formato APA, campos actualizados
vía Word COM y verificación de procedencia criptográfica.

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
