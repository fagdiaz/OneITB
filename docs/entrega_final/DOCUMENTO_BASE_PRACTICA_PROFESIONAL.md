# DOCUMENTO BASE DE PRÁCTICA PROFESIONALIZANTE III

**Proyecto:** OneITB23 - Red Social Académica y Bolsa de Trabajo Institucional<br>
**Institución:** Instituto Tecnológico Beltrán<br>
**Carrera:** Tecnicatura Superior en Análisis de Sistemas<br>
**Espacio curricular:** Práctica Profesionalizante III<br>
**Alumno:** Francisco Díaz<br>
**Mesa evaluadora:** Saldivar Sebastian Alfredo (presidente) y Benitez Silvio Daniel (vocal)<br>
**Ciclo lectivo:** 2026<br>
**Versión del documento:** 3.0 — edición académica consolidada (cierre técnico-documental integrado)<br>
**Fecha de corte técnico-documental:** 2 de diciembre de 2026 (corte técnico-documental reconciliado sobre rama `release/2026-11-19-etapa-final-code-freeze`)<br>
**Fecha originalmente prevista de defensa:** 7 de agosto de 2026, 09:00 (no realizada)<br>
**Nueva fecha de defensa:** no documentada<br>

> **Alcance de esta memoria.** Este documento describe el estado comprobable del repositorio OneITB23 al momento de su redacción. Distingue entre funcionalidades implementadas, validaciones automatizadas y verificaciones externas todavía pendientes. Los nombres y versiones se corresponden con el código fuente: .NET 8 (Seth, 2023), Entity Framework Core 8.0.6 (Microsoft, 2023), Hot Chocolate 14.2.0 (ChilliCream, s. f.), GraphQL (GraphQL Foundation, 2021), React 18 (React Team, 2022), Apollo Client 3.7 (Apollo GraphQL, s. f.), Vite 8 (Vite Team, 2026), Tailwind CSS 4 (Wathan, 2025) y SQL Server 2022 (Microsoft, 2025).

**Resumen ejecutivo**

OneITB23 es una plataforma web institucional que integra comunicación académica, identidad profesional, recursos por materia, mensajería privada, seguimiento del progreso, moderación y empleabilidad. El sistema centraliza actividades que, de otro modo, quedarían fragmentadas entre redes sociales generalistas, correo, mensajería informal y repositorios de archivos sin contexto académico.

La solución adopta una arquitectura desacoplada: una aplicación de página única o SPA (Mozilla, 2025) consume una API GraphQL desarrollada en .NET 8; Entity Framework Core administra la persistencia en SQL Server; las operaciones en tiempo real utilizan el protocolo WebSocket (Fette y Melnikov, 2011); y la carga binaria se resuelve mediante un endpoint basado en el estilo arquitectónico REST (Fielding, 2000). El despliegue productivo se modela con contenedores Docker (Docker, Inc., s. f.) para NGINX (NGINX, Inc., s. f.), la API, SQL Server y Redis (Redis Ltd., s. f.), con adaptadores por ambiente para SMTP (Klensin, 2008) y almacenamiento Cloudinary (Cloudinary, 2026). Development mantiene pickup de correo y storage local explícitos; Production exige las configuraciones externas y falla cerrado si están incompletas.

El núcleo funcional se encuentra implementado y el roadmap registra un 100 % global (117 de 117 ítems): 46 se encuentran verificados `[V]` y 71 implementados `[I]`. Esta medición expresa cobertura del alcance contabilizado, no aceptación productiva total. En persistencia, el modelo Entity Framework Core 8.0.6 declara exactamente **39 entidades (`DbSet`) mapeadas en 39 tablas y 67 claves foráneas** sobre **38 migraciones fuente** sin deriva respecto del snapshot. Para preservar trazabilidad exacta bajo la Constitución v2.1.0, esta memoria separa explícitamente la evolución de cortes verificados: (a) el antecedente histórico del tag `v1.0.0-rc` (código candidato `37ed360`, tag anotado sobre `d806822`, preflight sobre `91d57f9` con `785/785` pruebas core: 396 xUnit y 389 Vitest en 70 suites); (b) la revisión consolidada `6cd5295` (`803/803` pruebas core: 396 xUnit y 407 Vitest en 71 suites, consolidada en `5c0bbb6` / `94a52af`); y (c) el corte integrado de la rama `release/2026-11-19-etapa-final-code-freeze` tras completar la auditoría manual en vivo de los **seis roles institucionales** (`MOD-00`, sin defectos funcionales ni de seguridad), el **endurecimiento quirúrgico autorizado del esquema GraphQL** y la **auditoría modular profunda `A1–A3`** (`Uploads/HTTP 206`, `B2B/Outbox/Magic Link` y `Académico/Comisiones/Regularidad`, cerrando `A1-03`, `A1-04`, `A2-04`, `A3-01`, `A3-02`, `A3-04`, `A3-05` y `OBS-02` sin modificar el modelo EF Core ni agregar migraciones respecto de `37ed360`): **`837/837` pruebas automatizadas core en verde** (`417/417` backend xUnit Release —incorporando 21 pruebas nuevas de privacidad GraphQL, suscripciones, autorización académica y Outbox— y `420/420` frontend Vitest en `72` suites, más `oxlint` con `0` errores/advertencias, EF Core con `0` deriva y smoke HTTP en vivo `6/6` contra Kestrel + SQL Server 2022), complementadas por **`11/11` pruebas opt-in de concurrencia SQL (`GOB12SqlConcurrency`)** ejecutadas y reportadas por separado contra SQL Server 2022 (`oneitb23-sql`), y el benchmark BCrypt conservado como antecedente calibrado. Las compuertas de Release Candidate CF-01 a CF-05 fueron certificadas en el ciclo de congelamiento (`CF-04` con los seis roles y `CF-05` en tiempo real multi-sesión unmocked), mientras `CF-06` consolidó el tag `v1.0.0-rc` en el repositorio remoto `origin` (objeto `9faddd9`, ratificado en `RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md`). La base de demostración fue respaldada y reconstruida desde las migraciones canónicas (34 migraciones al corte de Spec 196 —que ya incluían identidad Microsoft Entra y onboarding B2B—; las cuatro migraciones posteriores, n.º 35 a 38, incorporaron instantáneas de CV en postulaciones `JobApplicationCvs`, adjuntos privados de chat `PrivateUploads`/`MessageAttachments`, reportes sobre comentarios con índices filtrados y comisiones/regularidad académica sin alterar el grafo demo base). El acceso institucional Microsoft 365 se implementó con MSAL Authorization Code + PKCE sobre OAuth 2.0 (Hardt, 2012), redirección completa, callback aislado y validación backend del access token (Microsoft, s. f.). Una cuenta institucional real completó login, callback, onboarding y acceso al muro; restan cancelación/error, logout y aislamiento con una segunda cuenta institucional. El alta empresarial se verificó desde la solicitud GraphQL hasta aprobación, Outbox y correo `.eml`; su recorrido visual público/Admin permanece como verificación complementaria. La convocatoria formal de la mesa evaluadora y la producción física/logística de la entrega constituyen compuertas independientes del congelamiento del software.

La defensa planificada para el 7 de agosto de 2026 no se realizó porque no se completaron
a tiempo la documentación final, el refinamiento/cierre y la auditoría manual. No hubo
versión presentada ni tag final en esa fecha, y no existe una nueva fecha institucional documentada.

**Índice**

1. Presentación general del proyecto
2. Especificación de requerimientos de software
3. Diseño del sistema
4. Arquitectura
5. Gestión y pruebas
6. Manual de usuario
7. Anexos
8. Referencias bibliográficas

---

## 1. PRESENTACIÓN GENERAL DEL PROYECTO

### 1.1 Presentación de la Organización

El Instituto Tecnológico Beltrán constituye el contexto académico y organizacional para el cual se diseñó OneITB23. La institución articula estudiantes, egresados, docentes, autoridades y organizaciones empleadoras alrededor de carreras técnicas, materias, actividades académicas y oportunidades de inserción laboral.

El problema abordado no es la ausencia absoluta de medios digitales, sino su fragmentación. Las consultas pueden circular por mensajería informal; los materiales se distribuyen por canales aislados; los perfiles académicos no siempre están vinculados con la trayectoria del estudiante; y las ofertas laborales suelen quedar fuera del entorno institucional. Esta dispersión reduce la trazabilidad, dificulta la moderación y obliga a repetir información en herramientas que no comparten identidad ni reglas de acceso.

OneITB23 propone un punto de encuentro institucional con dominio funcional propio. Cada usuario dispone de una identidad académica, se vincula con carreras y materias, participa en un muro contextual, accede a recursos, consulta su progreso, conversa de forma privada y, según su rol, publica o gestiona oportunidades laborales. Los administradores y moderadores cuentan con controles diferenciados y auditoría persistente.

### 1.2 Objetivo Global del Proyecto

El objetivo global es construir una red social académica y una Bolsa de Trabajo institucional que permita:

- centralizar perfiles académicos y currículums en una estructura persistente;
- organizar publicaciones, comentarios y recursos según carreras y materias;
- facilitar la interacción entre estudiantes, docentes, egresados y empleadores;
- mantener mensajería privada y notificaciones en tiempo real;
- registrar progreso académico y ofrecer una integración desacoplada con SIU Guaraní (Sistema de Información Universitaria, s. f.);
- brindar moderación, privacidad, auditoría y administración con permisos explícitos;
- publicar ofertas y administrar postulaciones mediante un Gestor de Ofertas y Postulaciones;
- ofrecer una base reproducible para demostración, evolución y despliegue en contenedores.

**Beneficios principales**

- Identidad única para actividad social, académica y profesional.
- Menor dispersión de consultas, materiales y oportunidades.
- Segmentación por carrera y materia para reducir contenido irrelevante.
- Trazabilidad de operaciones críticas y acciones de moderación.
- Experiencia consistente en temas Clean Tech y Tech Noir.
- Arquitectura preparada para crecimiento horizontal mediante Redis y almacenamiento externo opcional.

**Límites deliberados del alcance**

- No incluye pasarelas de pago, comercio electrónico ni gestión contable.
- No incluye videollamadas nativas ni reemplaza plataformas de aula virtual sincrónica.
- La integración SIU Guaraní se implementa mediante un adaptador mock; la conexión con una API institucional real requiere convenio, credenciales y contrato de datos.
- Microsoft Entra completó con una cuenta institucional real el login, callback,
  onboarding y acceso al muro. La aceptación integral conserva casos de cancelación,
  error, logout y aislamiento con una segunda cuenta; no equivale a certificación del
  ambiente productivo institucional.
- SMTP, Cloudinary y Redis distribuido poseen implementación condicional, pero requieren secretos y pruebas en el entorno de destino.
- La ruta pública de credenciales digitales no sustituye certificados oficiales firmados por la institución.
- La plataforma no realiza selección automática de candidatos: ofrece una Bolsa de Trabajo y un Gestor de Ofertas y Postulaciones.

### 1.3 Infografía Institucional e Interacción de Roles en la Comunidad OneITB

La Figura 1 sintetiza la propuesta de valor institucional de OneITB23, integrando los seis pilares funcionales, los seis roles canónicos en español y el stack tecnológico efectivo. Complementariamente, la Figura 2 detalla el enrutamiento operativo de los seis roles a través de los contratos GraphQL autenticados hacia los cinco módulos de la plataforma; sus fuentes técnicas reproducibles se mantienen en el repositorio mediante Mermaid (Mermaid, s. f.) y plantillas vectoriales editables.

<!-- FIGURE_SLOT:infografia-institucional -->

<!-- FIGURE_SLOT:interaccion-roles -->

En el diagrama de interacción (Figura 2), cada actor opera exclusivamente a través del núcleo **OneITB23** con verificación de rol basada en claims JWT en el servidor: `Estudiante` y `Egresado` interactúan con el muro contextual por materias, recursos académicos, seguimiento de notas, mensajería privada y bolsa de empleo; `Profesor` publica recursos y registra calificaciones dentro de las carreras asociadas; `Empleador` publica ofertas y administra postulantes previa aprobación administrativa; y `Administrador` junto con `Moderador` resguardan la convivencia, la auditoría y el gobierno de catálogos.

---

## 2. ESPECIFICACIÓN DE REQUERIMIENTOS DE SOFTWARE

### 2.1 Descripción General

El sistema se presenta como una aplicación web responsive. El registro público crea únicamente identidades `Estudiante`, exige correo `@itbeltran.com.ar` y exactamente una carrera activa; Profesor y los demás roles se aprovisionan mediante flujos confiables. La API aplica esta política, evita enumerar duplicados y limita solicitudes por origen e identidad. Las contraseñas se verifican mediante BCrypt (Provos y Mazières, 1999). Como alternativa institucional, MSAL ejecuta el flujo Authorization Code + PKCE de OAuth 2.0 (Hardt, 2012) mediante una autoridad Microsoft Entra para directorios organizacionales: inicia una redirección de página completa, procesa la respuesta en un callback no interactivo y obtiene el access token delegado del scope OneITB. La API vuelve a validar el tenant concreto y canjea ese token por la misma sesión local. Una autenticación válida emite un JSON Web Token o JWT (Jones et al., 2015), que el cliente Apollo adjunta a las operaciones GraphQL y a las cargas de archivos autorizadas. Si el Estudiante llega desde Microsoft con cero vínculos académicos, o conserva varios vínculos heredados, el área privada permanece bloqueada hasta que elija una sola carrera y confirme expresamente que es la que cursa. El sistema sólo continúa cuando una nueva consulta del perfil devuelve esa asociación exacta.

Una vez autenticado, el usuario accede a un muro cuyo contenido se limita por la intersección de carreras y materias. Puede crear publicaciones con texto, enlaces de YouTube y varios adjuntos; elegir una portada; comentar hasta dos niveles; mencionar usuarios; reaccionar; seguir, silenciar o bloquear; y reportar contenido. Los archivos se cargan primero al endpoint REST y luego se asocian a la operación de negocio mediante GraphQL, evitando transportar binarios por el esquema.

El perfil funciona como identidad académica y currículum. Su propietario administra biografía, contacto, avatar, carreras, experiencia, educación, proyectos, habilidades e idiomas. También puede definir el perfil como público o privado. El backend aplica el enmascaramiento de datos sensibles, por lo que la privacidad no depende únicamente de ocultar componentes en React.

El módulo académico organiza materias, correlatividades, recursos, calificaciones y progreso. Profesores y administradores realizan operaciones autorizadas; estudiantes consultan información dentro de su alcance académico. La selección autodeclarada de carrera exige una única opción, confirmación explícita y reemplazo transaccional; una capa compartida valida el catálogo activo para onboarding y perfil, mientras la relación N:M permanece disponible para otros roles e importaciones históricas. Después del cambio, el cliente invalida feed, materias, recursos y progreso dependientes, y conserva el perfil confirmado por el servidor. El adaptador SIU simulado de calificaciones demuestra una capa anticorrupción, patrón orientado a proteger el dominio interno frente al contrato de un sistema externo (Evans, 2003). En paralelo, un puerto independiente de matrícula (`IInstitutionalEnrollmentProvider`) define cómo una futura API autorizada del ITB o SIU podría devolver una carrera, materias, fuente y timestamp normalizados. El proveedor activo `SelfDeclared` no ejecuta una integración externa, no fabrica datos académicos y no se presenta como verificación institucional.

La mensajería privada conserva historial en SQL Server y utiliza suscripciones GraphQL por WebSocket para entregar nuevos mensajes. Las notificaciones persistentes, sus preferencias y los recordatorios de mensajes no leídos complementan la comunicación en tiempo real.

La Bolsa de Trabajo permite que empleadores y administradores publiquen ofertas. Estudiantes y egresados pueden postularse una sola vez por oferta mediante un paso explícito de vista previa y confirmación que congela una instantánea estructurada e inmutable del CV (`JobApplicationCv`) junto a la postulación; las postulaciones heredadas anteriores a esta capacidad pueden carecer de instantánea guardada y se informan de forma explícita al empleador. El propietario de la oferta consulta candidatos, revisa el CV congelado (o el aviso de ausencia en candidaturas heredadas) y actualiza el estado a pendiente, revisado o rechazado desde el Gestor de Ofertas y Postulaciones. Los cambios relevantes pueden generar correo mediante SMTP; en desarrollo se utiliza un buzón local `.eml` ignorado por el repositorio, sin registrar cuerpos sensibles en consola.

Una empresa externa que todavía no posee cuenta utiliza un formulario público de solicitud. La plataforma no concede el rol `Empleador` de forma automática: un Administrador revisa los datos, aprueba o rechaza la solicitud y, al aprobarla, el sistema crea la identidad con privilegios mínimos y encola el correo de bienvenida dentro de una transacción. Un procesador Outbox reintentable entrega el Magic Link sin comprometer la consistencia de la cuenta si SMTP se encuentra temporalmente indisponible.

Administradores y moderadores disponen de herramientas diferentes. El autor conserva la edición de su texto; la moderación puede ocultar o restaurar contenido con motivo y registro auditable, pero no reescribir contenido ajeno. Las cuentas administrativas están protegidas frente a degradación o desactivación desde la interfaz habitual.

### 2.2 Requerimientos Funcionales

La presentación siguiente agrupa capacidades para facilitar su lectura. Los identificadores
canónicos se conservan en la matriz de cobertura al final de la sección y corresponden
exactamente a los 48 requerimientos de
[`02-software-requirements.md`](../academic/02-software-requirements.md). Los rótulos de
las viñetas son descriptivos y no crean una numeración alternativa.

#### Autenticación, cuentas e identidad

- **Registro:** permitir el alta con datos normalizados, contraseña confirmada, rol público permitido y carreras seleccionadas.
- **Inicio de sesión:** validar credenciales con BCrypt, emitir JWT y redirigir al área privada.
- **Bloqueo de cuenta:** rechazar cuentas inactivas y aplicar lockout temporal luego de cinco intentos fallidos durante quince minutos.
- **Protección administrativa:** impedir modificar o desactivar una cuenta administradora desde los flujos ordinarios; exigir contraseña del administrador actual para promover otra cuenta.
- **Sesión segura:** limpiar token, estado de autenticación, caché Apollo, chat y notificaciones al cerrar sesión o expirar el JWT.
- **Identidad institucional:** iniciar sesión con una cuenta Microsoft 365 organizacional, validar firma, emisor, audiencia, vigencia, tenant, objeto, scope y dominio antes de vincular la identidad y emitir el JWT OneITB.
- **Perfil y CV:** consultar y editar avatar, biografía, contacto, redes, educación, experiencia, proyectos, habilidades e idiomas.
- **Carreras:** exigir al Estudiante una única carrera actual confirmada y conservar una relación explícita N:M para roles institucionales e importaciones compatibles.
- **Privacidad:** permitir perfil público o privado y enmascarar información sensible ante terceros no autorizados.

#### Muro social y medios

- **Publicaciones:** crear, buscar, filtrar, editar y desactivar publicaciones vinculadas con materias autorizadas.
- **Feed contextual:** mostrar contenido dentro del alcance de carreras del usuario, priorizar autores seguidos y excluir cuentas silenciadas o bloqueadas.
- **Comentarios:** admitir comentarios principales y respuestas con un máximo persistido de dos niveles.
- **Menciones:** convertir menciones válidas en enlaces de perfil y notificar al destinatario, excepto en auto-menciones.
- **Reacciones:** alternar reacciones sobre publicaciones, comentarios y respuestas; permitir al autor consultar quién reaccionó.
- **Adjuntos:** aceptar hasta diez archivos y 15 MB agregados por contenido, conservar nombre original, MIME, tamaño y orden.
- **Multimedia:** combinar imágenes, PDF, documentos y hasta dos enlaces de YouTube en un mosaico acotado, con portada, galería y vista previa.
- **Edición de medios:** permitir al autor reemplazar adjuntos al editar publicaciones o comentarios.
- **Notificaciones sociales:** agrupar reacciones y comentarios por publicación, contabilizar solo elementos no leídos y navegar al contenido exacto.
- **Reportes:** permitir reportar publicaciones y someterlas al circuito de moderación.

#### Carreras, materias y actividad académica

- **Materias:** administrar nombre, código, carrera, año y correlatividades sin borrados en cascada.
- **Recursos académicos:** publicar y consultar archivos o enlaces por materia, categoría y versión.
- **Progreso:** registrar y consultar nota, estado y observaciones por estudiante y materia.
- **Autorización académica:** limitar la lectura y escritura según rol, propiedad y pertenencia a la carrera.
- **Adaptador SIU:** sincronizar datos simulados mediante una interfaz desacoplada y realizar upsert de progreso.
- **Constancias:** exportar progreso como CSV e imprimir una constancia académica de apoyo.
- **Credencial pública:** consultar una credencial limitada de materia aprobada mediante una ruta pública.

#### Mensajería y notificaciones

- **Chat privado:** mantener conversaciones uno a uno con historial persistente.
- **Tiempo real:** recibir mensajes y notificaciones mediante suscripciones GraphQL autenticadas.
- **Lectura:** marcar mensajes y notificaciones como leídos y mostrar badges calculados sobre pendientes reales. Los contadores evitan la acumulación incremental ciega mediante el recálculo estricto de entidades no leídas (`Count(n => !n.IsRead)`), garantizando un resultado idempotente en la interfaz aunque existan lecturas previas o nuevas notificaciones.
- **Recordatorios:** generar un recordatorio idempotente cuando existan mensajes con una antigüedad mínima configurada.
- **Preferencias:** habilitar o deshabilitar categorías de notificación desde un panel compacto.

#### Bolsa de Trabajo y Gestor de Ofertas y Postulaciones

- **Ofertas:** permitir a empleadores y administradores crear y listar ofertas laborales activas.
- **Postulación:** permitir una única postulación por estudiante o egresado y oferta con vista previa del CV, control optimista de versión y captura inmutable (`JobApplicationCv`).
- **Gestión:** permitir solo al propietario de la oferta consultar postulantes y cambiar su estado.
- **CV congelado del candidato:** mostrar al empleador autorizado la instantánea inmutable del CV enviada al postularse (aislando PII fuera de `applicationCv`), o informar de manera explícita cuando una postulación heredada no incluyó CV guardado.
- **Aviso por correo:** enviar una notificación institucional al pasar una postulación a revisada o rechazada.
- **Prueba SMTP:** permitir a un administrador ejecutar un smoke test de correo sin recorrer el flujo laboral completo.
- **Solicitud empresarial:** permitir que una empresa sin cuenta presente una solicitud pública con consentimiento, datos normalizados, CUIT válido, protección anti-bot y respuesta resistente a enumeración.
- **Aprobación empresarial:** permitir exclusivamente a Administradores revisar solicitudes y aprobarlas o rechazarlas; una aprobación debe aprovisionar exactamente una identidad `Empleador`, registrar auditoría y encolar el acceso por Magic Link de manera atómica.

#### Administración, moderación y auditoría

- **Panel administrativo:** gestionar usuarios, carreras, materias, publicaciones, comentarios y reportes según permisos.
- **Moderación reversible:** ocultar o restaurar contenido con motivo obligatorio, sin editar texto ajeno ni borrar físicamente el contenido social.
- **Silenciamiento temporal:** permitir a moderadores o administradores silenciar usuarios durante un período.
- **Auditoría:** registrar actor, fecha, entidad, identificador, acción y valores relevantes en operaciones críticas.
- **Seeder empresarial:** inicializar, cuando está habilitado, un grafo demo coherente e idempotente para la defensa académica.

#### Matriz canónica de cobertura funcional

**Tabla 1**

*Cobertura de los 48 requerimientos funcionales vigentes agrupados por módulo del sistema*

| Módulo | Identificadores vigentes |
|---|---|
| Identidad y sesión | `RF-001`, `RF-002`, `RF-003`, `RF-004`, `RF-004B`, `RF-004C`, `RF-004D`, `RF-004E`, `RF-004F` |
| Perfil, CV y catálogo | `RF-005`, `RF-006`, `RF-006B`, `RF-007`, `RF-007B` |
| Muro y multimedia | `RF-008`, `RF-009`, `RF-010`, `RF-011`, `RF-012`, `RF-013`, `RF-013B`, `RF-013C` |
| Mensajería y notificaciones | `RF-014`, `RF-015`, `RF-016`, `RF-016B`, `RF-016C` |
| Administración y moderación | `RF-017`, `RF-018`, `RF-019`, `RF-019B` |
| Académico | `RF-020`, `RF-021`, `RF-022`, `RF-023`, `RF-024`, `RF-025`, `RF-026`, `RF-027` |
| Bolsa de Trabajo y B2B | `RF-028`, `RF-029`, `RF-030`, `RF-031`, `RF-031B`, `RF-032`, `RF-033`, `RF-034`, `RF-034B` |

*Nota.* Fuente: catálogo canónico de requerimientos en `docs/academic/02-software-requirements.md`.

#### Reglas de negocio transversales

**Tabla 2**

*Síntesis de las doce reglas de negocio transversales exigidas en el backend de OneITB23*

| ID | Regla resumida |
|---|---|
| `BR-001` | Seis roles canónicos; `User` permanece solo como valor legacy. |
| `BR-002` | Ningún flujo público crea Administrador, Moderador o Empleador. |
| `BR-003` | Backend normaliza email y nombres antes de persistir. |
| `BR-004` | Visibilidad social/académica por intersección de carreras, salvo alcance global explícito. |
| `BR-005` | Perfil privado conserva identidad básica y enmascara datos sensibles server-side. |
| `BR-006` | Publicaciones/comentarios usan baja lógica y moderación reversible. |
| `BR-007` | `SocialAttachment` pertenece a Inquiry XOR Comment. |
| `BR-008` | FKs explícitas y `DeleteBehavior.Restrict`, salvo excepción documentada. |
| `BR-009` | Sin auto-notificaciones; badges cuentan estrictamente no leídos. |
| `BR-010` | Claims, no IDs del cliente, determinan actor y rol. |
| `BR-011` | Secretos y credenciales de un uso no se registran ni versionan. |
| `BR-012` | Fechas operativas en UTC y localización exclusiva de presentación. |

*Nota.* Todas las reglas `BR-001` a `BR-012` se hacen cumplir en la capa de servicios .NET 8 y en restricciones de SQL Server.

### 2.3 Requerimientos No Funcionales

**Tabla 3**

*Matriz de requerimientos no funcionales y criterios técnicos de verificación aplicados*

| Código | Categoría | Requerimiento y criterio aplicado |
|---|---|---|
| RNF-001 | Seguridad | JWT externalizado de al menos 32 bytes, BCrypt configurable entre 10 y 14, bloqueo de cuenta tras 5 intentos durante 15 minutos, autorización declarativa, CORS explícito, uploads autenticados y rate limiting. |
| RNF-002 | Integridad | Claves foráneas explícitas, `DeleteBehavior.Restrict`, índices únicos, constraints XOR/completitud, transacciones y soft delete social. |
| RNF-003 | Rendimiento | Ausencia de I/O síncrono en rutas asíncronas; `AsNoTracking`, proyecciones o DataLoaders para agrupación y caché por solicitud (GraphQL Foundation, s. f.), `AsSplitQuery`, paginación y límites GraphQL. |
| RNF-004 | Escalabilidad | API stateless respecto de JWT, Redis condicional, almacenamiento intercambiable y servicios separables por contenedor. |
| RNF-005 | Usabilidad | Interfaz responsive Clean Tech/Tech Noir con estados de carga, error y vacío, skeletons, feedback inmediato, foco y teclado. |
| RNF-006 | Accesibilidad | Contraste, etiquetas, foco visible, transición temática de 1300 ms anulada por reducción de movimiento e impresión, alternativas textuales e impresión independiente del tema; la auditoría WCAG formal permanece pendiente. |
| RNF-007 | Trazabilidad | Correlation ID, logs estructurados, Audit Trail, `ModerationAudit`, specs y evidencia sin datos personales innecesarios. |
| RNF-008 | Operabilidad | Health checks, rate limiting, security headers, Docker, configuración por entorno, scripts finitos, comportamiento fail-closed y backup/restore. |
| RNF-009 | Reproducibilidad | Base demo identificada, backup verificado, migraciones canónicas, doble seed idempotente, seis roles e integridad relacional. |
| RNF-010 | Resiliencia frontend | Error Boundary (React Team, s. f.) sobre los providers, fallback previo al montaje, logout idempotente y descarte de respuestas según la época de sesión. |
| RNF-011 | Calidad | Builds sin errores, pruebas proporcionales al riesgo, control de drift EF, schema ejecutado y regresión manual para flujos visuales y realtime. |
| RNF-012 | Privacidad | Minimización, masking server-side, prevención de enumeración, auditoría sanitizada y secretos fuera de Git; no se declara cumplimiento legal integral. |

*Nota.* Línea base verificable del producto académico; no equivale a certificación WCAG formal, pentest externo ni SLA productivo.

Estos requerimientos no funcionales constituyen un baseline técnico verificable. No
equivalen a una certificación WCAG, un pentest externo, un SLA productivo ni una
prueba formal de carga.

**Restricciones técnicas relevantes**

- Las operaciones de negocio se realizan por `/graphql`; la excepción para binarios es `POST /api/upload` autenticado.
- La configuración productiva no contiene contraseñas; utiliza variables de entorno y secretos.
- El tamaño agregado de adjuntos sociales se limita a 15 MB y a diez archivos.
- La paginación global usa un tamaño predeterminado de 20 y un máximo de 50 cuando corresponde.
- La profundidad máxima GraphQL se mantiene en un valor prudente configurable, con base actual de 15.
- La API no debe exponer stack traces ni errores internos al cliente final.

---

## 3. DISEÑO DEL SISTEMA

### 3.1 Casos de Uso Principales

Los actores principales son `Estudiante`, `Egresado`, `Profesor`, `Empleador`, `Moderador` y `Administrador`. Todos derivan de una cuenta autenticada, pero sus permisos se resuelven en el servidor; la ocultación visual de un control en la interfaz no constituye una frontera de seguridad. Con el objetivo de evitar cruces de líneas y garantizar legibilidad en formato A4, el modelo funcional se descompone en cinco vistas complementarias por actor (Figuras 3 a 7).

<!-- FIGURE_SLOT:cu-estudiante -->

<!-- FIGURE_SLOT:cu-profesor -->

<!-- FIGURE_SLOT:cu-egresado -->

<!-- FIGURE_SLOT:cu-administracion -->

<!-- FIGURE_SLOT:cu-empleador -->

La descomposición por actor abarca de manera íntegra las responsabilidades funcionales del sistema: la Figura 3 presenta el recorrido del `Estudiante` (onboarding de carrera única, muro por materias, recursos, seguimiento de progreso, chat en tiempo real, CV ATS y postulaciones); la Figura 4 detalla al `Profesor` acotado a sus carreras asignadas; la Figura 5 representa al `Egresado`; la Figura 6 diferencia las tareas de convivencia del `Moderador` frente al gobierno integral, aprobaciones B2B y auditoría del `Administrador`; y la Figura 7 delimita los casos de uso del `Empleador` aprobado institucionalmente.

### 3.2 Diagramas de Secuencia (Interacción de Usuario)

Las Figuras 8 y 9 describen el orden temporal de las interacciones de autenticación entre el usuario, el cliente React/Apollo, Microsoft Entra ID (cuando aplica), la API GraphQL y SQL Server.

<!-- FIGURE_SLOT:sec-registro -->

La Figura 8 refleja el registro estudiantil sin inicio de sesión implícito: el backend valida el dominio institucional `@itbeltran.com.ar`, una única carrera activa y la política *Student-only* con protección anti-enumeración y *rate limiting*; la contraseña se cifra mediante BCrypt y la respuesta omite el JWT para redirigir al formulario de acceso.

<!-- FIGURE_SLOT:sec-login -->

La Figura 9 contrasta el inicio de sesión local con el flujo institucional Microsoft 365 (OAuth 2.0 Authorization Code + PKCE). Ambos caminos convergen en la emisión del mismo JWT local. El callback de Entra no contiene botones de acceso y aplica una barrera idempotente que impide reintentos duplicados ante rerenders. El token externo solo valida y vincula la identidad (emisor, firma RS256, audiencia, vigencia, tenant, objeto, scope y dominio institucional); nunca se persiste ni autoriza otras operaciones GraphQL. Password local y Magic Link de empleadores permanecen como flujos independientes.

### 3.3 Modelo de Dominio (DER — 39 Entidades)

El modelo relacional de OneITB23 se encuentra definido en `API Graphql/Data/OneItbContext.cs` y confirmado en `OneItbContextModelSnapshot.cs` (Entity Framework Core 8.0.6), totalizando exactamente **39 entidades (`DbSet`) mapeadas en 39 tablas `dbo` y 67 claves foráneas** sobre **38 migraciones fuente** sin deriva. Todas las claves foráneas se configuran de forma explícita mediante Fluent API y aplican `DeleteBehavior.Restrict`, con la única excepción documentada de la relación uno a uno `Users.Id → Accounts.Id` (`Cascade`, en correspondencia con la regla `BR-008`). Para asegurar legibilidad efectiva a ≥300 DPI en formato A4, el DER Crow's Foot (fuentes editables `.drawio`) se divide en tres vistas balanceadas de 13 entidades cada una (Figuras 10 a 12).

<!-- FIGURE_SLOT:der-07a -->

**Vista 1/3 — Identidad, Seguridad, CV ATS y Bolsa de Empleo B2B (Figura 10, 13 entidades).** Concentra `Users`, `Accounts`, `MagicLinks`, `EmployerRequests`, `EmployerOnboardingOutboxMessages`, `JobOffers`, `JobApplications`, `JobApplicationCvs` (instantánea estructurada del CV adjunto a cada postulación) y las cinco tablas relacionales del currículum (`UserCvExperiences`, `UserCvEducations`, `UserCvProjects`, `UserCvSkills` y `UserCvLanguages`). `Accounts` comparte PK con `Users`, soporta contraseña BCrypt o identidad externa Microsoft Entra (`ExternalProvider`, `ExternalTenantId`, `ExternalSubjectId`) sin persistir tokens externos, y `JobApplications` aplica unicidad sobre el par oferta–postulante.

<!-- FIGURE_SLOT:der-07b -->

**Vista 2/3 — Comunidad Social, Mensajería Privada, Moderación y Notificaciones (Figura 11, 13 entidades).** Agrupa `Inquiries`, `Comments` (auto-referencia hasta dos niveles), `SocialAttachments` (con restricción de exclusividad mutua XOR entre publicación y comentario, `BR-007`), `PrivateUploads` (metadatos y propietario de archivos privados), `Reactions`, `CommentReactions`, `CommunityReports` (incluyendo clave foránea compuesta `(CommentId, InquiryId)`), `UserInteractions`, `Messages`, `MessageAttachments`, `Notifications`, `NotificationPreferences` y `ModerationAudits`. Publicaciones y comentarios implementan baja lógica y ocultamiento reversible con trazabilidad completa.

<!-- FIGURE_SLOT:der-07c -->

**Vista 3/3 — Catálogo Académico, Comisiones, Regularidad y Auditoría (Figura 12, 13 entidades).** Modela `Careers`, `UserCareers`, `Subjects`, `SubjectPrerequisites`, `AcademicResources`, `AcademicProgress`, las seis entidades de gestión de cursadas y regularidad (`CourseSections`, `SectionInstructors`, `SectionEnrollments`, `SectionGrades`, `EnrollmentStandings` y `RegularStudentCertificates`) y la bitácora transversal `AuditLogs`. Este inventario completo subsana las omisiones de versiones previas (30 entidades) y mantiene correspondencia exacta 1:1 con el código EF Core.

### 3.4 Diagrama de Clases del Dominio

Complementando la perspectiva relacional del DER, la Figura 13 sintetiza la estructura orientada a objetos de la capa `Entities` en .NET 8, exponiendo los agregados principales de identidad, comunidad, seguimiento académico, empleabilidad y auditoría junto con sus relaciones de composición y navegación.

<!-- FIGURE_SLOT:clases-dominio -->

La separación entre entidades de dominio, servicios de aplicación y resolvers GraphQL de Hot Chocolate 14.2.0 garantiza que las reglas de negocio, validaciones de pertenencia a carreras y controles de autorización permanezcan encapsulados fuera de la capa de transporte.

### 3.5 Interfaces de Usuario

Las Figuras 14 a 23 documentan las pantallas implementadas del sistema en tema claro **Clean Tech**, vinculando cada vista con sus controles de sesión, validación y experiencia de usuario.

**Landing pública y autenticación (Figuras 14 y 15).** La ruta `/` presenta la identidad visual, propósito, módulos y llamados a iniciar sesión o registrarse (Figura 14). Identifica a OneITB como proyecto académico complementario para la comunidad del Instituto Superior de Formación Técnica N.º 197 y diferencia expresamente la plataforma del portal oficial (Instituto Tecnológico Beltrán, s. f.). Los accesos al Portal Beltrán, SIU Guaraní y Microsoft 365 se muestran como enlaces externos seguros, no como integraciones productivas. También ofrece el acceso **Soy empresa / Publicar oferta**, que dirige a `/empleos/solicitud` sin conceder una cuenta directamente. El encabezado adapta navegación a escritorio y móvil. Las pantallas de login y registro (Figura 15) incluyen visibilidad de contraseña, validación institucional `@itbeltran.com.ar`, acceso Microsoft Entra ID, feedback de error y tema claro predeterminado para usuarios anónimos.

<!-- FIGURE_SLOT:mockup-01 -->

<!-- FIGURE_SLOT:mockup-02 -->

**Muro principal y compositor multimedia (Figuras 16 y 17).** La ruta `/feed` (Figura 16) organiza el compositor, búsqueda, filtros y publicaciones. La carga incremental utiliza un único hook de paginación: conserva carrera, materia, búsqueda y autor, deduplica por identificador, impide solicitudes concurrentes y diferencia carga inicial, error recuperable, reintento y fin. Cada tarjeta muestra autor, rol, materia, texto expandible, mosaico multimedia, reacciones, comentarios y acciones contextuales. El compositor (Figura 17) y el Media Grid limitan la altura, combinan portada, imágenes, PDF y YouTube, y derivan el excedente a un visor. Su algoritmo calcula dinámicamente el layout y adapta las fracciones disponibles según la orientación y proporción de la portada: una pieza apaisada puede ocupar el ancho superior completo, mientras los medios secundarios se redistribuyen en una grilla compacta. Para documentos PDF utiliza un motor ligero y diferido basado en PDF.js (Mozilla, s. f.), que previsualiza la primera página con una presentación similar a las aplicaciones de mensajería y conserva las acciones de apertura y descarga. Los reproductores de YouTube quedan encapsulados en contenedores con `aspect-ratio` y dimensiones estrictas para impedir que los `iframe` desborden su tarjeta o alteren el DOM circundante. Los comentarios distinguen nivel principal y respuesta mediante sangría y conexión visual.

<!-- FIGURE_SLOT:mockup-03 -->

<!-- FIGURE_SLOT:mockup-04 -->

**Perfil y CV ATS (Figura 18).** `/profile` ofrece una lectura tipo currículum con hero, contacto, carreras, métricas, trayectoria y actividad (Figura 18). `/profile/edit` permanece en un skeleton integral hasta recibir el perfil completo que coincide con la sesión, aplica ese snapshot una sola vez y evita que un refetch tardío sobrescriba un borrador. La carga de avatar separa almacenamiento binario y asociación GraphQL: la imagen anterior sigue siendo canónica hasta que el guardado y un nuevo `me` confirman la URL. Ambas rutas comparten una única plantilla semántica de una columna para previsualización e impresión. El nodo exportado conserva texto seleccionable y enlaces visibles, permite paginación A4 guiada por contenido y omite avatar, tablas, canvas y adornos que puedan alterar el orden de lectura automatizada. El producto lo denomina **PDF optimizado para ATS** porque su verificación mide extracción, Unicode, orden, páginas, fuentes y enlaces; no se afirma compatibilidad universal con todos los sistemas de seguimiento de candidatos.

<!-- FIGURE_SLOT:mockup-05 -->

**Módulo académico (Figura 19).** `/academic` combina selector de carrera/materia, buscador local, recursos, progreso, exportaciones y acciones autorizadas (Figura 19). Las tarjetas distinguen archivos, enlaces, categoría y versión. El modal de carga utiliza primero el endpoint REST y luego la mutación GraphQL.

<!-- FIGURE_SLOT:mockup-06 -->

**Mensajería privada en tiempo real (Figura 20).** `/chat` presenta contactos y conversación en paneles (Figura 20). El widget compacto permite continuar una conversación sin abandonar la vista actual. Los badges, mensajes no leídos y avatares se obtienen de datos persistentes; no se muestra presencia “en línea” ficticia.

<!-- FIGURE_SLOT:mockup-07 -->

**Bolsa de Trabajo y Gestor de Postulaciones (Figuras 21 y 22).** `/empleos` (*Empleos y oportunidades*) muestra ofertas con skeleton, filtros y estados vacíos (Figura 21). Estudiantes y egresados se postulan tras previsualizar y confirmar la instantánea congelada de su CV (`JobApplicationCv`). `/empleos/mis-ofertas` permite al propietario abrir una oferta, filtrar postulaciones y consultar el CV congelado enviado por cada candidato en un diálogo dedicado (o el aviso explícito cuando una postulación heredada no incluyó CV guardado) antes de actualizar su estado (Figura 22). `/empleos/solicitud` presenta el onboarding B2B con validación accesible, consentimiento y confirmación genérica. El panel Admin agrega **Solicitudes de Empleadores**, con filtros, paginación y acciones confirmadas para aprobar, rechazar o reintentar una entrega pendiente.

<!-- FIGURE_SLOT:mockup-08 -->

<!-- FIGURE_SLOT:mockup-09 -->

**Administración y moderación (Figura 23).** `/admin` reúne usuarios, carreras, materias, publicaciones, comentarios y reportes (Figura 23). Las tablas y acciones respetan jerarquía de roles. Moderar significa ocultar o restaurar con motivo, no editar contenido ajeno. Las acciones críticas presentan confirmación y feedback.

<!-- FIGURE_SLOT:mockup-10 -->

**Sistema visual.** **Clean Tech** y **Tech Noir** son las nomenclaturas internas utilizadas, respectivamente, para el Modo Claro y el Modo Oscuro. Ambos emplean fondos pizarra, neutros matizados y superficies suaves, evitando el blanco y el negro puros como colores principales. Esta decisión arquitectónica responde a criterios modernos de diseño de interfaces: reduce el contraste extremo y la fatiga visual durante sesiones prolongadas sin sacrificar legibilidad. La transición entre temas dura 1300 ms para hacer perceptible el cambio de paleta y se anula por completo ante `prefers-reduced-motion` o impresión. El encabezado mantiene navegación activa por ruta, overflow accesible calculado sobre el ancho real y exclusivamente el isotipo `only-logo` en ambos temas. Las superficies institucionales completas seleccionan `logo-oneitb` en modo claro y la variante `logo-oneitb-dark-mode` en oscuro, sin reconstruir el wordmark mediante texto DOM ni aplicar filtros o bloom. La tipografía principal se obtiene del sistema operativo y Font Awesome 6.7.2 se fija como dependencia oficial exacta y se empaqueta localmente mediante Vite; por ello la identidad y los controles esenciales no dependen de Google Fonts ni de CDNs durante una demostración sin Internet. El Error Boundary global (React Team, s. f.) evita una pantalla en blanco y ofrece recuperación institucional.

---

## 4. ARQUITECTURA

### 4.1 Diagrama de Componentes

La arquitectura sigue una separación cliente-servidor estricta (Figura 24). React 18 no accede a SQL Server; toda regla de negocio, autorización por rol y validación de alcance académico se ejecuta en la API construida sobre ASP.NET Core 8 (.NET 8; Seth, 2023). Apollo Client 3.7 administra la caché normalizada y separa operaciones HTTP (`/graphql`) de suscripciones WebSocket en tiempo real (`/graphql WS`). La carga de archivos binarios utiliza un controlador REST autenticado (`POST /api/upload`), mientras sus metadatos se asocian mediante contratos GraphQL.

<!-- FIGURE_SLOT:arq-componentes -->

La Figura 24 organiza la solución en cuatro capas: (a) **Cliente web** (`React 18`, `Tailwind CSS 4`, `Vite 8`, `Apollo Client 3.7`, `AuthContext` y `ThemeContext`), con integración delegada hacia Microsoft Entra ID (PKCE); (b) **Capa de entrada** (`NGINX` en producción o servidor `Vite` en desarrollo) encargada de enrutar `/graphql`, WebSocket, `/api/upload` y el fallback de la SPA; (c) **API .NET 8** (`Hot Chocolate 14.2.0`, `UploadController REST`, servicios de dominio, `DataLoaders`, `Background Services`, `Entity Framework Core 8.0.6` con 39 `DbSet`s e interceptor de auditoría); y (d) **Persistencia e integraciones** (`SQL Server 2022`, `Redis Pub/Sub` opcional, storage `Local` en desarrollo o `Cloudinary` fail-closed en producción, `SMTP` / pickup `.eml` y el adaptador `SIU` simulado). Todas las conexiones hacia datos parten exclusivamente del backend.

### 4.2 Diagrama de Despliegue

El despliegue productivo utiliza imágenes multi-stage y una red interna de Docker Compose (Figura 25). NGINX expone el frontend y opera como reverse proxy HTTPS; la API se comunica por red privada con SQL Server 2022 (mediante autenticación SQL) y Redis 7; los volúmenes preservan los datos relacionales y los adjuntos locales de desarrollo; y las credenciales se inyectan exclusivamente por variables de entorno o gestores de secretos. Los quality gates del repositorio se automatizan mediante GitHub Actions (GitHub, s. f.-a).

<!-- FIGURE_SLOT:arq-despliegue -->

La Tabla 4 resume la matriz de configuración y adaptadores diferenciados entre el entorno de desarrollo local y el perfil productivo preparado.

**Tabla 4**

*Matriz de configuración y adaptadores por entorno de ejecución (desarrollo local frente a producción preparada)*

| Aspecto | Desarrollo local | Producción preparada |
|---|---|---|
| Frontend | Vite 8 en `localhost:5173` | Nginx Alpine con estáticos y fallback SPA |
| API | Perfil HTTPS local en `localhost:44397` | Contenedor ASP.NET Core .NET 8 detrás de Nginx |
| Base de datos | SQL Server 2022 en Docker | SQL Server 2022 con volumen persistente |
| Pub/Sub | Memoria local | Redis 7 si existe connection string; memoria como fallback |
| Archivos | `FileStorage:Provider=Local`, `wwwroot/uploads` | `FileStorage:Provider=Cloudinary`; falla cerrado si falta configuración |
| Correo | Pickup `.eml` local ignorado / Mailpit | SMTP obligatorio con host, puerto y credenciales |
| Identidad externa | Microsoft Entra ID (PKCE) condicional | Microsoft Entra ID con tenant, emisor y audiencia validados |
| Secretos | `dotnet user-secrets` | Variables de entorno / secret manager fuera de Git |

*Nota.* En perfil productivo, la ausencia de credenciales SMTP o Cloudinary impide iniciar con valores inseguros (*fail-closed*).

---

## 5. GESTIÓN Y PRUEBAS

El ciclo de vida adoptó un enfoque híbrido **Water-Scrum-Fall**, entendido como la combinación de etapas predictivas iniciales, construcción iterativa y cierre formal de entrega (West et al., 2011). El proyecto se inició en 2023 mediante un modelo predictivo en cascada para el relevamiento de requerimientos y el diseño de arquitectura, siguiendo una organización por fases asociada históricamente con el desarrollo secuencial (Royce, 1970). Después de una pausa operativa, la construcción y codificación se retomaron en 2026 bajo el marco de trabajo ágil Scrum, mediante Sprints, objetivos acotados e incrementos funcionales verificables (Schwaber y Sutherland, 2020). Esta evolución hacia prácticas ágiles permitió maximizar la eficiencia, reforzar el control de cambios y mejorar la comodidad operativa del desarrollo, sin perder los hitos documentales y de aprobación propios del contexto académico.

### 5.1 Calendarización del proyecto

La Figura 26 reconstruye la secuencia ejecutiva de actividades diferenciando explícitamente el **Plan original (abril a julio de 2026)** respecto de la **Extensión de estabilización de Release Candidate y normalización documental (agosto a diciembre de 2026)**, sin inventar una fecha de defensa institucional.

<!-- FIGURE_SLOT:gantt -->

La superposición de barras en la Figura 26 refleja el solapamiento real entre arquitectura, backend, frontend, hardening y verificación. Mientras las fases de descubrimiento, núcleo técnico y módulos funcionales se completaron entre abril y julio de 2026, el período posterior a la mesa no realizada del 7 de agosto se dedicó a certificar las compuertas `CF-01` a `CF-06`, ejecutar la auditoría manual de los seis roles y normalizar el paquete editorial final.

### 5.2 Síntesis de Gestión Detallada (Referencia a Anexo §7.10)

Los tres gráficos complementarios de gestión —el **Cronograma Macro 2023–2026** (Figura 27), el **Calendario Scrum de Referencia de Dos Semanas** (Figura 28) y la **Red PERT y Ruta Crítica de Cierre** (Figura 29)— se incorporan en tamaño completo en el Anexo §7.10 a partir de fuentes vectoriales editables `.drawio`. Las Tablas 5 y 6 resumen la cadencia metodológica de referencia y la estructura de módulos de cierre.

**Tabla 5**

*Cadencia metodológica de referencia para un Sprint Scrum de dos semanas*

| Período | Lunes | Martes | Miércoles | Jueves | Viernes |
|---|---|---|---|---|---|
| **Semana 1** | Sprint Planning (4 h) y definición del Sprint Goal | Daily Standup (15 min) y desarrollo Backend/API | Daily Standup (15 min) y desarrollo Backend/API | Daily Standup (15 min) y desarrollo Backend/API | Refinamiento del Product Backlog |
| **Semana 2** | Daily Standup, desarrollo Frontend React y pruebas unitarias | Daily Standup, desarrollo Frontend React y pruebas unitarias | Daily Standup, desarrollo Frontend React y pruebas unitarias | Testing QA y Sprint Review con demostración funcional | Sprint Retrospective e integración controlada |

*Nota.* Modelo de cadencia de referencia adaptado de Schwaber y Sutherland (2020); se representa gráficamente en la Figura 28 (Anexo §7.10).

**Tabla 6**

*Secuencia modular y ruta crítica propuesta para el cierre técnico-documental (`MOD-00` a `MOD-08`)*

| Módulo | Actividad principal | Prerrequisito | En ruta crítica | Estado de cierre |
|---|---|---|:---:|---|
| `MOD-00` | Auditoría manual de 6 roles institucionales e integración en SHA limpio | Gobernanza v2.1.0 | Sí | **Completado** (6/6 roles PASS, 0 bugs) |
| `MOD-01` | Manifiesto de figuras (`Figura 1`–`29`), versionado `v3.0` y matriz de cifras | Gobernanza v2.1.0 | Paralelo | **Completado** (reconciliado) |
| `MOD-02` | Infografía institucional 300 DPI (`oneitb-infografia-v3.png`) y Figura 2 | `MOD-01` | Paralelo | **Completado** (QA visual PASS) |
| `MOD-03` | Matriz 39 entidades EF Core, 12 Mermaid `3x` y 6 `.drawio` (`DF-04`) | `MOD-01` | Paralelo | **Completado** (QA visual PASS) |
| `MOD-04` | 10 capturas reales en Clean Tech Light (`assets/mockups/mockup-01..10.png`) | `MOD-00` | Sí | **Completado** (10/10 PASS en vivo) |
| `MOD-05` | Toolchain reproducible (`MOD-05A`) y Memoria APA 7 (`MOD-05B`) | `MOD-04` | Sí | **Completado** (`v3.0` integrado) |
| `MOD-06` | Compilación DOCX/PDF `v3_OFICIAL` y auditoría visual 100 % de páginas | `MOD-05` | Sí | En cierre oficial (`MOD-06`) |
| `MOD-07` | Sincronización de defensa (`14` slides PPTX/PDF) y Paquete Maestro | `MOD-06` | Sí | En regeneración oficial (`MOD-07`) |
| `MOD-08` | Cierres separados: Técnico (SHA limpio + SQL), Editorial y Logístico (`LG-01..05`) | `MOD-07` | Sí | Técnico/Editorial en cierre; Logístico `[P]` |

*Nota.* Planificación propuesta de cierre técnico-documental representada en la Red PERT de la Figura 29 (Anexo §7.10); no presupone fecha de defensa.

### 5.3 Pruebas, Evidencia Automatizada y Riesgos Residuales

La estrategia combina análisis estático, pruebas automatizadas, compilación, validación de esquema, migraciones, smoke tests y regresión manual. La compilación por sí sola no se considera evidencia suficiente de un flujo GraphQL o de navegador.

**Pirámide de validación aplicada**

1. **Pruebas unitarias backend:** xUnit.net (xUnit.net, s. f.) para servicios académicos, notificaciones, autenticación, moderación, almacenamiento y utilidades.
2. **Pruebas de integración GraphQL:** ejecución mediante el executor real de Hot Chocolate con contexto de prueba.
3. **Pruebas de componentes frontend:** Vitest (Vitest, s. f.) y React Testing Library (Testing Library, 2024) para estados vacío, carga, éxito e interacción.
4. **Builds de entrega:** compilación .NET Release y bundle Vite de producción.
5. **Validación de persistencia:** 38 migraciones aplicadas y comprobación `has-pending-model-changes` sin deriva sobre las 39 entidades.
6. **Smoke runtime:** API conectada a SQL Server Docker y operación GraphQL `{ __typename }` con HTTP 200.
7. **Regresión manual:** navegación autenticada de los seis roles, responsive, multimedia, moderación, académico, empleos e impresión.

**Trazabilidad exacta de cortes automatizados (Constitución v2.1.0 §IX)**

Con el propósito de impedir que corridas sobre árboles modificados se presenten como certificaciones sobre árbol limpio, la Tabla 7 distingue cada corte verificado con su SHA exacto, estado del árbol, pruebas ordinarias y categoría SQL opt-in por separado.

**Tabla 7**

*Trazabilidad de cortes de pruebas automatizadas y estado del árbol de trabajo*

| Corte | Identificación exacta (SHA / estado del árbol) | Backend xUnit | Frontend Vitest | SQL Opt-in (`GOB12`) | Uso permitido en memoria |
|---|---|---:|---:|---|---|
| Histórico `v1.0.0-rc` | Código `37ed360`; tag `d806822`; preflight `91d57f9` (`WorkingTreeClean: false`) | `396/396` | `389/389` (`70` suites) | `11/11` sobre `a62c4e3` (histórico) | Antecedente histórico inmutable |
| Consolidación `6cd5295` | HEAD `6cd5295` (`WorkingTreeClean: false`, 17 mod.; `5c0bbb6` / `94a52af`) | `396/396` | `407/407` (`71` suites) | Antecedente `a62c4e3` | Corte consolidado previo |
| Worktree Estudiante (2026-11-19) | HEAD `a80581c` + 8 unstaged (`WorkingTreeClean: false`, luego consolidado en `23165e1`) | `396/396` | `420/420` (`72` suites) | No ejecutada en ese árbol | Referencia operativa intermedia |
| Corte `MOD-08` previo (2026-12-02) | HEAD `5b09284` (`WorkingTreeClean: true`, `API Graphql/` idéntico a `37ed360`) | `396/396` | `420/420` (`72` suites) | `11/11` PASS (`oneitb23-sql`) | Corte previo al hardening GraphQL |
| **Corte Final Integrado (`MOD-00` → `MOD-08` + Hardening GraphQL y `A1–A3`)** | **Rama `release/2026-11-19-etapa-final-code-freeze` (árbol limpio `WorkingTreeClean: true` registrado en `.provenance.json` y manifiesto RC)** | **`417/417`** | **`420/420` (`72` suites)** | **`11/11` PASS sobre SQL Server 2022 (`oneitb23-sql`)** | **Línea base definitiva de publicación (`837/837` core + `11/11` SQL)** |

*Nota.* El modelo relacional EF Core (`39` entidades, `67` FKs, `38` migraciones) permanece 100 % sin cambios ni deriva respecto de `37ed360`; el delta autorizado en `API Graphql/` corresponde al endurecimiento quirúrgico del esquema GraphQL y al cierre de hallazgos de la auditoría modular `A1–A3` (`GraphQlTypeConfiguration.cs`, `UserEmailByIdDataLoader`, `JobOfferFilter`/`JobOfferSort`, `AcademicService.cs`, `UploadController.cs`, `MessageAttachmentsController.cs`, `EmployerOnboardingDeliveryProcessor.cs` y `+21` pruebas de regresión). La corrida de concurrencia SQL Server 2022 (`Category=GOB12SqlConcurrency`) se ejecuta y reporta por separado de la regresión ordinaria de `837/837` pruebas core conforme a la Constitución v2.1.0 §IX.

**Tabla 8**

*Resumen de controles técnicos, de persistencia y de runtime verificados*

| Control | Resultado documentado más reciente |
|---|---|
| Build backend Release | 0 errores y 0 advertencias en .NET 8 Release |
| Build frontend Vite | Bundle de producción optimizado en React 18 / Vite 8; 0 errores |
| Análisis estático frontend | `oxlint 1.94.0`: 0 errores y 0 advertencias sobre código fuente |
| Modelo EF Core | 39 `DbSet`s / 39 tablas / 67 FKs / 38 migraciones fuente; `has-pending-model-changes` sin drift |
| Sesión y roles (`CF-04`) | Reemplazo de sesión sin fuga de identidad ni transporte; recorrido de seis roles certificado (`30 PASS / 1 Obs`) |
| Realtime y WebSocket (`CF-05`) | Suscripciones unmocked con relectura en BD, ciclo de badges `5->6->4` y reconexión en `591 ms` |
| Redis local (`CF-03`) | Entrega exacta entre dos proveedores Hot Chocolate y aislamiento de topic |
| SMTP local (`CF-03`) | Mensajes capturados e inspeccionados mediante Mailpit / pickup `.eml` local |
| Base demo e integridad | Backup verificado; migraciones canónicas; doble seed idempotente; cero violaciones relacionales |
| Microsoft Entra ID | Login institucional real aceptado hasta onboarding y muro; restan cancelación/error, logout y segunda cuenta |

*Nota.* Los controles de `CF-04` y `CF-05` corresponden al congelamiento de `v1.0.0-rc`; toda modificación posterior durante `MOD-00` exige regresión proporcional sobre el código integrado.

**Comandos canónicos de verificación**

```powershell
# Regresión backend core (excluye categorías opt-in de SQL Server, BCrypt y advisories)
dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore --filter "Category!=GOB12SqlConcurrency&Category!=GOB15BcryptBenchmark&Category!=VendorAdvisoryGHSA"
dotnet ef migrations has-pending-model-changes --project "API Graphql/Data/Data.csproj" --startup-project "API Graphql/OneITB/GraphQL.csproj"

# Concurrencia SQL Server opt-in (ejecución y reporte separados sobre SQL Server 2022)
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-restore --filter "Category=GOB12SqlConcurrency"

Set-Location "FrontEnd/OneItb-FE"
npm.cmd ci
npm.cmd run test -- --run
npm.cmd run build
```

**Controles de seguridad comprobables**

El diseño de la API sigue las recomendaciones de endurecimiento para servicios GraphQL publicadas por la OWASP Foundation (s. f.), combinando mitigaciones en transporte, esquema, servicios y base de datos:

- JWT con expiración e intercepción de sesión vencida.
- Hash BCrypt y bloqueo temporal por intentos fallidos.
- Autorización por rol, propiedad y alcance académico en backend.
- Rate limiting con respuesta HTTP 429.
- Límite de profundidad GraphQL, paginación defensiva, lista blanca explícita (`BindFieldsExplicitly`) en `User`/`Account`, `JobOfferFilter` sin oráculos relacionales y exclusión de navegaciones sensibles (`Subject.AcademicResources`, contadores de reportes restringidos a moderación).
- Protección SSRF en previsualización de enlaces.
- Validación de tipo, cantidad, magic bytes y tamaño de archivos.
- Security headers, HSTS en producción y política de contenido.
- Limpieza de caché Apollo en cambio de sesión.
- Correlation ID, errores sanitizados y auditoría persistente.
- Restricción de borrado (`DeleteBehavior.Restrict`) para relaciones EF Core.

**Riesgos residuales y matriz explícita de brechas (`GAP-*`)**

Con criterio de honestidad técnica, se mantienen trazables todas las brechas de seguridad y operación identificadas durante la auditoría:

- `GAP-AUTH-01` *(remediada en Spec 201; aceptación final sobre SHA integrado pendiente)*: el registro público quedó restringido estrictamente al rol `Estudiante` con validación server-side de dominio `@itbeltran.com.ar`, anti-enumeración y rate limiting.
- `GAP-AUTH-02` *(remediada en Spec 201; aceptación final sobre SHA integrado pendiente)*: el alcance del rol `Profesor` se acota mediante `UserCareer` como política equivalente compatible con el congelamiento funcional; el modelado fino profesor–comisión/materia más allá de las entidades existentes queda como evolución futura.
- `GAP-PRIV-01` *(remediada en Spec 201; aceptación final sobre SHA integrado pendiente)*: el vínculo unilateral de seguimiento (*Follow*) dejó de conceder acceso a perfiles privados; el enmascaramiento se aplica en servidor.
- `GAP-FILE-01` *(abierta)*: la entrega estática bajo `/uploads/{file}` carece de autorización por objeto; un piloto externo requiere storage privado, URLs firmadas o un endpoint autorizado.
- `GAP-INFRA-01` *(plantilla remediada; aceptación en destino abierta)*: la configuración rastreada exige conexión TLS estricta, pero su cierre exige certificado CA verificable y smoke TLS en el SQL Server productivo real.
- `GAP-OPS-01` *(abierta)*: existen Correlation ID, logs estructurados y `/health/live`/`ready`; no se dispone todavía de una plataforma centralizada de logs, métricas, trazas y alertas aceptada en producción.

Adicionalmente, permanecen explícitos los siguientes límites de entorno: SMTP público, Redis administrado y Cloudinary requieren credenciales reales en destino; la integración SIU Guaraní de calificaciones es simulada y el proveedor de matrícula activo es `SelfDeclared`; Microsoft Entra requiere completar casos de cancelación/error, logout y segunda cuenta institucional; y el costo BCrypt debe validarse sobre el hardware productivo objetivo.

**Checklist operativo previo a la defensa**

- [x] Certificar compuertas `CF-01` a `CF-05` sobre el congelamiento `v1.0.0-rc` (incluyendo base demo Spec 196, Redis/SMTP locales, seis roles `CF-04` y realtime multi-sesión `CF-05`).
- [x] Publicar el tag inmutable `v1.0.0-rc` en local y en `origin` (`CF-06`, objeto `9faddd9`).
- [x] Completar auditoría manual en vivo de los seis roles institucionales (`MOD-00`: Estudiante, Profesor, Moderador, Administrador, Egresado y Empleador; 0 errores de consola y 0 defectos funcionales/seguridad) e integrar en commits limpios (`23165e1`..HEAD).
- [x] Ejecutar la regresión automatizada dual-stack (`837/837` core: `417/417` xUnit —incluyendo 21 pruebas de privacidad GraphQL, suscripciones, alcance docente/regularidad y Outbox— + `420/420` Vitest en `72` suites, `oxlint 0/0`, EF `0` drift), el smoke HTTP en vivo (`6/6` sobre Kestrel + SQL Server 2022) y la corrida independiente `GOB12SqlConcurrency` (`11/11` PASS sobre SQL Server 2022), cerrando el preflight oficial `speckit-stabilize` sobre árbol limpio (`WorkingTreeClean: true`).
- [x] Reemplazar las 10 capturas reales en Clean Tech Light (`MOD-04`, QA visual 10/10 PASS; con nota explícita sobre el techo de `1024×640 px` del visor automatizado y opción de recaptura `2880×1800 px` en Chrome local), generar los 6 diagramas editables `.drawio` (`DF-04`) y compilar la memoria `v3_OFICIAL` con auditoría visual al 100 % de páginas (`MOD-06`).
- [ ] Ejecutar `scripts/validate-demo-database.ps1` en la notebook de defensa, confirmar respaldo offline en pendrive saneado (`LG-02`–`LG-05`), completar la muestra impresa y copia a color encuadernada (`LG-01`) y realizar dos ensayos orales cronometrados de 22–25 minutos (`DF-08`).

### 5.4 Plan de Cierre Modular y Compuertas Separadas

El estado defendible del sistema es **Release Candidate académico, Feature Complete core y Code Freeze operativo local**. Para evitar declaraciones prematuras de cierre, la Tabla 9 organiza el cierre en tres compuertas independientes —técnica, editorial y logística— siguiendo `docs/project_docs/ROADMAP.md` y `docs/entrega_final/PLAN_MODULAR_DOCUMENTACION_FINAL.md`.

**Tabla 9**

*Compuertas independientes de cierre técnico, editorial y logístico del proyecto*

| Compuerta | Módulos / Ítems | Criterio objetivo de aceptación | Estado vigente |
|---|---|---|---|
| **Cierre Técnico** | `MOD-00`, `MOD-08` (técnico) | Preflight certificado sobre SHA limpio (`WorkingTreeClean: true`), corrida SQL `GOB12` (`11/11`) en mismo SHA, hardening GraphQL + auditoría modular `A1–A3` + smoke HTTP `6/6` y QA manual en vivo de los 6 roles | **Verificado en corte integrado** (`837/837` core + `11/11` SQL + 6/6 roles PASS) |
| **Cierre Editorial** | `MOD-01`–`MOD-07`, `DF-04`–`DF-07` | 29 figuras APA 7 (18 técnicas ≥300 DPI + 1 infografía 300 DPI + 10 capturas reales en vivo), DOCX/PDF `v3_OFICIAL` auditado al 100 % de páginas, 14 slides, Paquete Maestro, hashes SHA-256 y `core-web/` regenerado | **Compilación oficial `v3_OFICIAL` y actas visuales en cierre** (ratificación *cross-family* final registrada en `EXPORT_CHECKLIST.md`) |
| **Cierre Logístico** | `DF-08` (ensayos), `LG-01`–`LG-05` | Dos ensayos cronometrados (22–25 min), muestra impresa + copia color encuadernada, notebook/HDMI, pendrive saneado y snapshot offline | Pendiente de ejecución presencial del alumno |
| **Aceptación Producción Externa** | `PR-*`, `GAP-FILE-01`, `GAP-INFRA-01`, `GAP-OPS-01` | Secretos SMTP/Redis/Cloudinary reales, tenant Entra completo, observabilidad central y escaneo de archivos | Fuera de bloqueo para defensa académica controlada |

*Nota.* Fuente: `docs/project_docs/ROADMAP.md` y `docs/entrega_final/PLAN_MODULAR_DOCUMENTACION_FINAL.md`. Los proveedores externos no bloquean la defensa controlada pero sí impiden declarar aptitud para producción pública.

---

## 6. MANUAL DE USUARIO

Esta sección constituye el Manual de Usuario requerido para la entrega académica. De
acuerdo con la confirmación del presidente de mesa, no se presenta como documento
separado porque sus flujos se encuentran integrados en la memoria técnica general.

### 6.1 Acceso y registro

1. Abrir la página principal de OneITB23.
2. Seleccionar **Registrarse**.
3. Completar nombre, apellido, correo institucional, contraseña y confirmación.
4. Seleccionar exactamente una carrera; el alta pública asigna el rol `Estudiante`.
5. Confirmar el registro y volver al inicio de sesión.
6. Ingresar correo y contraseña. Si se supera el límite de intentos fallidos, esperar el período de bloqueo informado.

### 6.2 Navegación general

El encabezado permite acceder al muro, módulo académico, mensajes, empleos, notificaciones y menú de usuario. Un cálculo basado en el ancho real mantiene visibles todos los destinos que entran y mueve únicamente el excedente a un menú compacto, sin depender de un breakpoint fijo. El isotipo `only-logo`, sin wordmark adicional y estable en ambos temas, regresa al inicio. Desde el menú de usuario se accede al perfil, edición, cambio de tema y cierre de sesión.

### 6.3 Perfil y currículum

1. Abrir **Perfil** para consultar la vista pública propia.
2. Seleccionar **Editar perfil**.
3. Actualizar biografía, contacto, redes, avatar y carreras.
4. Completar experiencia, educación, proyectos, habilidades e idiomas.
5. Activar o desactivar **Perfil público** según la privacidad deseada.
6. Guardar; la aplicación vuelve a la vista de perfil.
7. Utilizar **PDF optimizado para ATS** para abrir la plantilla formal compartida y generar
   el archivo desde el navegador. Comprobar que el texto pueda seleccionarse, buscarse y
   copiarse en orden antes de enviarlo a una organización.

### 6.4 Muro y publicaciones

1. Acceder a **Muro**.
2. Elegir carrera y materia dentro de las inscripciones habilitadas.
3. Escribir título y contenido.
4. Adjuntar archivos o pegar enlaces de YouTube. El total no puede superar diez archivos ni 15 MB.
5. Elegir una portada cuando existan varios medios.
6. Seleccionar **Publicar**.
7. En las tarjetas se puede reaccionar, comentar, responder, mencionar, compartir enlace o reportar.
8. El autor puede editar o desactivar su contenido. Moderadores y administradores pueden ocultarlo con motivo, sin alterar el texto original.

### 6.5 Comentarios y notificaciones

Los comentarios principales admiten respuestas. Una respuesta a otra respuesta se mantiene en el segundo nivel e incorpora una mención al destinatario. Las notificaciones agrupadas muestran solo pendientes no leídos y navegan a la publicación o comentario correspondiente. Las preferencias se configuran desde el panel de notificaciones.

### 6.6 Mensajería privada

1. Abrir **Mensajes** o el widget flotante.
2. Seleccionar un contacto permitido.
3. Escribir y enviar el mensaje.
4. Los nuevos mensajes llegan en tiempo real y quedan persistidos.
5. Al abrir la conversación se actualiza el estado de lectura. La aplicación no informa presencia en línea si no dispone de una señal real.

### 6.7 Módulo académico

1. Abrir **Académico**.
2. Elegir carrera y materia.
3. Consultar recursos por título, categoría y versión.
4. Descargar archivos o abrir enlaces autorizados.
5. Consultar progreso y notas propias.
6. Exportar CSV o imprimir una constancia cuando la opción esté disponible.
7. Profesores y administradores pueden cargar recursos o asignar progreso según permisos.

### 6.8 Bolsa de Trabajo

**Empresa sin cuenta**

1. Desde la portada, seleccionar **Soy empresa / Publicar oferta**.
2. Completar empresa, CUIT, contacto, correo, teléfono y consentimiento.
3. Enviar la solicitud. La confirmación no revela si el correo o CUIT ya estaban registrados.
4. Esperar la revisión administrativa y, si se aprueba, utilizar el enlace de acceso recibido por correo.

**Estudiante o egresado**

1. Abrir **Empleos** (*Empleos y oportunidades*).
2. Revisar ofertas activas.
3. Seleccionar **Postularse**, revisar la vista previa del CV en el diálogo de confirmación y confirmar el envío (la operación congela una instantánea inmutable `JobApplicationCv` y evita duplicados).
4. Consultar el estado de la postulación.

**Empleador**

1. Abrir **Empleos** y publicar una oferta.
2. Ingresar a **Mis ofertas**.
3. Seleccionar una oferta y filtrar postulaciones.
4. Abrir el diálogo de **CV enviado** del candidato para revisar la instantánea congelada al momento de la postulación (las candidaturas heredadas sin instantánea muestran un aviso explícito).
5. Cambiar el estado a pendiente, revisado o rechazado. El sistema intenta enviar el aviso configurado sin revertir la operación si el proveedor de correo no está disponible.

### 6.9 Administración y moderación

El Administrador puede gestionar usuarios, catálogo académico, recursos, ofertas y auditoría. En **Solicitudes de Empleadores** filtra solicitudes pendientes, aprobadas o rechazadas; revisa la información empresarial; confirma la aprobación o el rechazo; y consulta el estado real de entrega del correo. La aprobación crea solo el rol `Empleador` y los reintentos no duplican cuentas. Las cuentas administradoras no pueden degradarse ni desactivarse desde el flujo ordinario. El Moderador revisa reportes, aplica silenciamientos temporales y oculta o restaura contenido con motivo. Ninguno puede editar el texto de otro usuario.

### 6.10 Cierre de sesión

Seleccionar **Salir** desde el menú de usuario. La operación elimina la sesión local y limpia la caché de Apollo, mensajes y notificaciones en memoria. En equipos compartidos se recomienda cerrar también la ventana del navegador.

---

## 7. ANEXOS

### 7.1 Repositorio de código fuente

- Repositorio principal: [Repositorio OneITB23 en GitHub](https://github.com/fagdiaz/OneITB)
- El acceso, las ramas y los permisos dependen de la configuración del repositorio al momento de la evaluación.

### 7.2 Documentación técnica canónica

**Tabla 10**

*Inventario de documentación técnica y operativa canónica del repositorio OneITB23*

| Documento | Propósito |
|---|---|
| `docs/project_docs/ROADMAP.md` | Estado verificable, prioridades y brechas vigentes. |
| `docs/project_docs/scope-and-requirements.md` | Alcance y requerimientos consolidados. |
| `docs/project_docs/architecture-and-design.md` | Arquitectura, decisiones y contratos técnicos (39 entidades / 67 FKs). |
| `docs/audit/RUNBOOK_DEV.md` | Puesta en marcha y validación local. |
| `docs/audit/DEVELOPMENT_LOG.md` | Historial técnico cronológico inverso por especificación. |
| `docs/audit/FINAL_AUDIT_REPORT.md` | Auditoría vigente para cierre institucional. |
| `docs/audit/DOCUMENTATION_STATUS.md` | Inventario y estado de la documentación. |
| `docs/academic/` | Material académico, requerimientos, diseño y diagramas formales. |

*Nota.* En caso de discrepancia entre documentos, prevalece el código ejecutable, el modelo EF Core y la evidencia verificada sobre el commit correspondiente.

### 7.3 Estructura principal del repositorio

```text
OneITB23/
|-- API Graphql/
|   |-- Data/                 # DbContext, migraciones y seeding
|   |-- Entities/             # Entidades de dominio
|   |-- OneITB/               # API .NET, GraphQL, REST y servicios
|   `-- Tests/Services.Tests/ # xUnit e integración GraphQL
|-- FrontEnd/OneItb-FE/       # React, Apollo, Vite y Tailwind
|-- docs/                     # Documentación canónica y entrega final
|-- specs/                    # Especificaciones y evidencia Spec Kit
|-- docker-compose.yml        # SQL Server para desarrollo
|-- docker-compose.prod.yml   # Orquestación productiva
`-- .github/workflows/        # Quality gates de CI
```

### 7.4 Puesta en marcha local resumida

1. Instalar .NET SDK 8, una versión compatible de Node.js (OpenJS Foundation, s. f.), Docker Desktop y Git (Git Project, s. f.).
2. Configurar la cadena de SQL Server mediante `dotnet user-secrets`; no guardar contraseñas en `appsettings`.
3. Iniciar SQL Server con Docker Compose.
4. Aplicar migraciones EF Core.
5. Iniciar backend con el perfil documentado.
6. Ejecutar `npm ci` y `npm run dev` en el frontend.
7. Verificar `/graphql`, login y el flujo objetivo.

Los comandos, variables y resolución de problemas se mantienen en `docs/audit/RUNBOOK_DEV.md`. Ese documento prevalece sobre instrucciones antiguas o notas históricas.

### 7.5 Migraciones y datos de demostración

Las migraciones se generan desde el proyecto `Data` utilizando `GraphQL.csproj` como startup project. El seeder empresarial es idempotente, se ejecuta por fases y limpia el Change Tracker entre bloques para limitar memoria y evitar conflictos de identidad. Las credenciales demo se obtienen desde configuración segura (`Seed:DemoPassword`) y no deben fijarse en el repositorio.

Para la defensa se definió una base demo canónica y reproducible. El procedimiento `scripts/reset-demo-database.ps1` identifica de forma estricta el SQL Server Docker local, verifica un backup antes de cualquier eliminación, reconstruye el esquema desde las migraciones canónicas (34 migraciones al corte original de la Spec 196 —que ya incluían Microsoft Entra y onboarding B2B—; 38 migraciones fuente al corte vigente tras incorporar las migraciones n.º 35 a 38 de instantáneas `JobApplicationCvs`, adjuntos privados de chat, reportes de comentarios y comisiones/regularidad académica sin alterar el grafo demo base) y exige que dos ejecuciones consecutivas del seeder produzcan el mismo inventario. El grafo resultante contiene 15 cuentas/usuarios, 9 carreras institucionales, 6 materias de muestra, recursos y progreso académico, CV relacional, 60 publicaciones, 80 comentarios, 240 reacciones, 280 mensajes, 127 notificaciones, 4 ofertas y 6 postulaciones.

La aceptación se completa con `scripts/validate-demo-database.ps1`, que controla integridad referencial, exclusividad de adjuntos, profundidad de comentarios, claves canónicas, estado de lockout, autenticación de los seis roles y contratos críticos. El proceso es finito y elimina sus fixtures y servidor temporal. El reset conserva uploads y volumen Docker; los backups se almacenan en una ruta ignorada por Git. La operación está prohibida contra bases externas o productivas.

### 7.6 Trazabilidad metodológica

El proyecto utiliza Spec Kit (GitHub, s. f.-b). Cada intervención relevante dispone, cuando corresponde, de `spec.md`, `plan.md`, `tasks.md` y evidencia. La definición de terminado exige pruebas, compilación, actualización del roadmap y una única entrada nueva en el Development Log. Una tarea marcada como implementada no equivale automáticamente a verificada: la evidencia de runtime tiene prioridad.

### 7.7 Glosario

**Tabla 11**

*Glosario técnico de siglas y conceptos arquitectónicos empleados en la memoria*

| Término | Definición |
|---|---|
| Apollo Client | Cliente GraphQL del frontend, responsable de transporte, caché y suscripciones. |
| BCrypt | Algoritmo utilizado para almacenar hashes de contraseña. |
| DataLoader | Patrón para agrupar y cachear cargas relacionadas, mitigando consultas N+1. |
| EF Core | ORM de .NET utilizado para mapear el dominio y SQL Server. |
| GraphQL | Contrato principal de consultas, mutaciones y suscripciones de negocio. |
| Hot Chocolate | Implementación de servidor GraphQL utilizada en .NET. |
| JWT | Token firmado que representa la sesión autenticada. |
| N+1 | Problema de rendimiento causado por ejecutar una consulta adicional por cada elemento relacionado. |
| Soft delete | Baja lógica que conserva el registro y lo excluye de consultas ordinarias. |
| WebSocket | Canal persistente utilizado para mensajes y notificaciones en tiempo real. |

*Nota.* Los términos se definen en función de su uso efectivo dentro de la arquitectura OneITB23.

### 7.8 Declaración de estado para una futura defensa

OneITB23 mantiene la clasificación de **Release Candidate académico**, con **Feature Complete del core** y **Code Freeze operativo local**. Dispone de documentación canónica, pruebas automatizadas (`837/837` core + `11/11` `GOB12SqlConcurrency` en SQL Server 2022), endurecimiento explícito de privacidad GraphQL y auditoría modular `A1–A3` (`Uploads`, `B2B/Outbox`, `Académico`) ratificados *cross-family* por `Pool A · 6.2 Astra`, auditoría manual en vivo de los seis roles institucionales (`MOD-00`), diez capturas reales de interfaz (`MOD-04`), infraestructura de aceptación reproducible y simulacro de tribunal técnico (`DF-08`). Esta denominación no implica que exista una versión final presentada ante mesa ni aptitud productiva pública: restan la logística presencial (`DF-08` ensayos cronometrados y `LG-01`–`LG-05`) y los gates externos de producción (`PR-*`) que requieren credenciales y smokes en destino.

La base de demostración forma parte de ese Release Candidate: no depende de datos históricos del equipo, se puede recuperar desde un backup verificado y cuenta con credenciales no versionadas y un grafo relacional estable para los seis roles.

La presentación debe diferenciar con precisión:

- **Implementado:** existe código integrado y compilable.
- **Verificado:** existe evidencia de prueba o runtime sobre el flujo indicado.
- **Condicional:** requiere variables, secretos o proveedor externo.
- **Pendiente de validación manual:** requiere recorrido visual final en navegador.

Al corte de diciembre de 2026, SMTP con Mailpit, Redis local y el handshake WebSocket en tiempo real con aislamiento multi-sesión poseen evidencia de integración y certificación (`CF-03` y `CF-05`). La aceptación Microsoft Entra en el tenant institucional, Cloudinary productivo, Redis administrado y SMTP público permanecen identificados como gates externos de producción. Esta distinción evita sobreafirmaciones, facilita preguntas técnicas y demuestra una gestión profesional de riesgos y evidencia.

### 7.9 Condiciones históricas y preparación de una nueva presentación

La mesa evaluatoria originalmente comunicada para el **viernes 7 de agosto de 2026 a las 09:00** no se realizó. No existe una nueva fecha, aula u horario documentados. Se conservan como requisitos reutilizables la exposición, la demostración funcional, las preguntas y el rango oficial de **20 a 30 minutos**; una presentación base de **22 a 25 minutos** continúa siendo el objetivo interno de ensayo.

La entrega y el equipamiento previstos son:

1. una copia impresa de esta memoria técnica, preferentemente a color, anillada o encuadernada;
2. presentación en PowerPoint, PDF o formato equivalente;
3. notebook propia con OneITB23 instalado, configurado y probado, además del cargador;
4. adaptador HDMI compatible con la notebook, aun cuando la institución normalmente disponga de adaptadores;
5. repositorio actualizado y un respaldo digital del sistema, la documentación y la presentación en un pendrive que no debe entregarse;
6. computadora institucional como alternativa de contingencia.

No existe una plantilla institucional adicional. La hora de llegada, el aula, la proyección y la conectividad deberán planificarse cuando exista una nueva convocatoria.

### 7.10 Anexo de Gestión del Proyecto, Gobernanza y Estabilización

Este anexo incorpora los tres diagramas de gestión exigidos por la compuerta `DF-04` (generados a partir de fuentes vectoriales editables `.drawio` a ≥300 DPI efectivos) junto con el marco de gobernanza multiagente vigente bajo la **Constitución v2.1.0** (Principios IX y X).

<!-- FIGURE_SLOT:macro-2023-2026 -->

La Figura 27 documenta de forma transparente la evolución temporal del proyecto entre 2023 y 2026, distinguiendo el diseño inicial en cascada, la pausa operativa intermedia, la construcción iterativa en 2026 y la extensión de estabilización posterior a la mesa no realizada del 7 de agosto de 2026.

<!-- FIGURE_SLOT:scrum-2w -->

La Figura 28 presenta la cadencia metodológica de referencia de un Sprint de dos semanas empleada para organizar incrementos funcionales, revisiones y controles de calidad.

<!-- FIGURE_SLOT:pert-critica -->

La Figura 29 modela la red PERT y la ruta crítica propuesta para el cierre técnico-documental (`MOD-00` a `MOD-08`), separando los módulos paralelos de preparación documental respecto de la secuencia crítica dependiente de la auditoría manual de los seis roles y la congelación del SHA limpio.

**Gobernanza multiagente y control de estabilización (`Constitución v2.1.0`)**

La fase de endurecimiento y cierre opera bajo la **Constitución del Proyecto v2.1.0**, que establece dos controles obligatorios: (a) **Estabilización certificada (`speckit-stabilize`, Principio IX)**, exigiendo compilación .NET 8 Release y Vite sin errores, cero deriva EF Core, ejecución completa de pruebas automatizadas vinculadas al SHA candidato limpio y separación explícita de las pruebas de concurrencia SQL (`GOB12SqlConcurrency`); y (b) **Enrutamiento multi-modelo en 3 Pools independientes y separación estricta de funciones (Principio X)**, coordinando Pool A (canales externos Codex de auditoría y hardening), Pool B (Antigravity Gemini 4 como Integrador único en disco con delegación de subagentes aislados) y Pool C (Antigravity Anthropic como fallback *cross-family* de solo lectura), bajo disciplina unificada de esfuerzo, prohibición de autorratificación, preservación preventiva de contexto y control humano explícito de todo commit o publicación.

---

## 8. REFERENCIAS BIBLIOGRÁFICAS

La selección, el orden y la presentación de las referencias siguen los criterios de la séptima edición del manual de la American Psychological Association (2020). Se priorizaron especificaciones normativas, publicaciones originales y documentación oficial de cada tecnología.

American Psychological Association. (2020). *Publication manual of the American Psychological Association* (7th ed.). https://doi.org/10.1037/0000165-000

Apollo GraphQL. (s. f.). *Introduction to Apollo Client*. Recuperado el 18 de julio de 2026, de https://www.apollographql.com/docs/react

ChilliCream. (s. f.). *Hot Chocolate v14: Server overview*. Recuperado el 18 de julio de 2026, de https://chillicream.com/docs/hotchocolate/v14/server/

Cloudinary. (2026, 14 de junio). *Programmatically uploading images, videos, and other files*. https://cloudinary.com/documentation/upload_images

Docker, Inc. (s. f.). *What is Docker?* Recuperado el 18 de julio de 2026, de https://docs.docker.com/get-started/docker-overview/

Evans, E. (2003). *Domain-driven design: Tackling complexity in the heart of software*. Addison-Wesley. https://www.domainlanguage.com/ddd/

Fette, I. y Melnikov, A. (2011). *The WebSocket protocol* (RFC 6455). Internet Engineering Task Force. https://doi.org/10.17487/RFC6455

Fielding, R. T. (2000). *Architectural styles and the design of network-based software architectures* [Tesis doctoral, University of California, Irvine]. https://ics.uci.edu/~fielding/pubs/dissertation/top.htm

Git Project. (s. f.). *About Git*. Recuperado el 18 de julio de 2026, de https://git-scm.com/about

GitHub. (s. f.-a). *GitHub Actions documentation*. Recuperado el 18 de julio de 2026, de https://docs.github.com/en/actions

GitHub. (s. f.-b). *GitHub Spec Kit*. Recuperado el 18 de julio de 2026, de https://github.github.com/spec-kit/index.html

GraphQL Foundation. (s. f.). *DataLoader* [Código fuente]. GitHub. Recuperado el 18 de julio de 2026, de https://github.com/graphql/dataloader

GraphQL Foundation. (2021). *GraphQL specification: October 2021 edition*. https://spec.graphql.org/October2021/

Hardt, D. (Ed.). (2012). *The OAuth 2.0 authorization framework* (RFC 6749). Internet Engineering Task Force. https://doi.org/10.17487/RFC6749

Instituto Tecnológico Beltrán. (s. f.). *Instituto Tecnológico Beltrán*. Recuperado el 5 de agosto de 2026, de https://www.ibeltran.com.ar/

Jones, M., Bradley, J. y Sakimura, N. (2015). *JSON Web Token (JWT)* (RFC 7519). Internet Engineering Task Force. https://doi.org/10.17487/RFC7519

Klensin, J. (2008). *Simple Mail Transfer Protocol* (RFC 5321). Internet Engineering Task Force. https://doi.org/10.17487/RFC5321

Mermaid. (s. f.). *About Mermaid*. Recuperado el 18 de julio de 2026, de https://mermaid.js.org/intro/

Microsoft. (s. f.). *OAuth 2.0 authorization code flow on the Microsoft identity platform*. Recuperado el 30 de julio de 2026, de https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow

Microsoft. (2023, 22 de noviembre). *What's new in EF Core 8*. Microsoft Learn. https://learn.microsoft.com/en-us/ef/core/what-is-new/ef-core-8.0/whatsnew

Microsoft. (2025, 8 de septiembre). *What's new in SQL Server 2022*. Microsoft Learn. https://learn.microsoft.com/en-us/sql/sql-server/what-s-new-in-sql-server-2022

Mozilla. (s. f.). *PDF.js*. Recuperado el 18 de julio de 2026, de https://mozilla.github.io/pdf.js/

Mozilla. (2025, 11 de julio). *SPA (single-page application)*. MDN Web Docs. https://developer.mozilla.org/en-US/docs/Glossary/SPA

NGINX, Inc. (s. f.). *Beginner's guide*. Recuperado el 18 de julio de 2026, de https://nginx.org/en/docs/beginners_guide.html

OpenJS Foundation. (s. f.). *About Node.js*. Recuperado el 18 de julio de 2026, de https://nodejs.org/en/about

OWASP Foundation. (s. f.). *GraphQL cheat sheet*. Recuperado el 18 de julio de 2026, de https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html

Provos, N. y Mazières, D. (1999). A future-adaptable password scheme. En *Proceedings of the 1999 USENIX Annual Technical Conference*. USENIX Association. https://www.usenix.org/conference/1999-usenix-annual-technical-conference/future-adaptable-password-scheme

React Team. (s. f.). *Component: Catching rendering errors with an error boundary*. Recuperado el 18 de julio de 2026, de https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary

React Team. (2022, 29 de marzo). *React v18.0*. https://react.dev/blog/2022/03/29/react-v18

Redis Ltd. (s. f.). *Get started with Redis Open Source*. Recuperado el 18 de julio de 2026, de https://redis.io/docs/latest/get-started/

Royce, W. W. (1970). Managing the development of large software systems. En *Proceedings of IEEE WESCON* (pp. 1-9). https://www.praxisframework.org/files/royce1970.pdf

Schwaber, K. y Sutherland, J. (2020). *The Scrum guide: The definitive guide to Scrum: The rules of the game*. https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-US.pdf

Seth, G. (2023, 14 de noviembre). *Announcing .NET 8*. .NET Blog. https://devblogs.microsoft.com/dotnet/announcing-dotnet-8/

Sistema de Información Universitaria. (s. f.). *SIU-Guaraní: Módulo de gestión académica*. Recuperado el 18 de julio de 2026, de https://www.siu.edu.ar/siu-guarani

Testing Library. (2024, 3 de junio). *React Testing Library*. https://testing-library.com/docs/react-testing-library/intro/

Vite Team. (2026, 12 de marzo). *Vite 8.0 is out!* https://vite.dev/blog/announcing-vite8

Vitest. (s. f.). *Getting started*. Recuperado el 18 de julio de 2026, de https://vitest.dev/guide/

Wathan, A. (2025, 22 de enero). *Tailwind CSS v4.0*. Tailwind CSS. https://tailwindcss.com/blog/tailwindcss-v4

West, D., Gilpin, M., Grant, T. y Anderson, A. (2011, 26 de julio). *Water-Scrum-Fall is the reality of Agile for most organizations today*. Forrester Research. https://www.forrester.com/report/WaterScrumFall-Is-The-Reality-Of-Agile-For-Most-Organizations-Today/RES60109

xUnit.net. (s. f.). *Home*. Recuperado el 18 de julio de 2026, de https://xunit.net/
