# DOCUMENTO BASE DE PRÁCTICA PROFESIONALIZANTE III

**Proyecto:** OneITB23 - Red Social Académica y Bolsa de Trabajo Institucional<br>
**Institución:** Instituto Tecnológico Beltrán (ISFT N.º 197 — Sede Avellaneda)<br>
**Carrera:** Tecnicatura Superior en Análisis de Sistemas<br>
**Espacio curricular:** Práctica Profesionalizante III<br>
**Alumnos:** **Díaz, Francisco Agustín**; Díaz, Leandro Dante; Enríquez, Rodrigo<br>
**Mesa evaluadora:** Saldivar, Sebastián Alfredo (presidente) y Benitez, Silvio Daniel (vocal)<br>
**Mesa de examen:** Viernes 11 de diciembre de 2026, 18:00 a 22:00 — Tercer Turno Diciembre 2026 (Prácticas Profesionalizantes III Regular TN)<br>
**Ciclo lectivo:** 2026<br>
**Versión del documento:** 3.2 — edición académica definitiva<br>

> **Alcance de esta memoria.** Este documento describe la arquitectura, el diseño, la implementación y las pruebas verificadas de la plataforma OneITB23. Los nombres y versiones se corresponden con el código fuente integrado: .NET 8 (Seth, 2023), Entity Framework Core 8.0.6 (Microsoft, 2023), Hot Chocolate 14.2.0 (ChilliCream, s. f.), GraphQL (GraphQL Foundation, 2021), React 18 (React Team, 2022), Apollo Client 3.7 (Apollo GraphQL, s. f.), Vite 8 (Vite Team, 2026), Tailwind CSS 4 (Wathan, 2025) y SQL Server 2022 (Microsoft, 2025).

**Resumen ejecutivo**

OneITB23 es una plataforma web institucional que integra comunicación académica, identidad profesional, recursos por materia, mensajería privada, seguimiento del progreso, moderación y empleabilidad. El sistema centraliza actividades que, de otro modo, quedarían fragmentadas entre redes sociales generalistas, correo, mensajería informal y repositorios de archivos sin contexto académico.

La solución adopta una arquitectura desacoplada: una aplicación de página única o SPA (Mozilla, 2025) consume una API GraphQL desarrollada en .NET 8; Entity Framework Core administra la persistencia en SQL Server; las operaciones en tiempo real utilizan el protocolo WebSocket (Fette y Melnikov, 2011); y la carga binaria se resuelve mediante un endpoint basado en el estilo arquitectónico REST (Fielding, 2000). El despliegue productivo se modela con contenedores Docker (Docker, Inc., s. f.) para NGINX (NGINX, Inc., s. f.), la API, SQL Server y Redis (Redis Ltd., s. f.), con adaptadores configurables por ambiente para SMTP (Klensin, 2008) y almacenamiento Cloudinary (Cloudinary, 2026). El perfil de desarrollo mantiene pickup local de correo y almacenamiento local explícitos, mientras que el perfil productivo exige credenciales externas y falla de forma segura (*fail-closed*) si alguna configuración obligatoria está ausente.

El alcance funcional planificado se encuentra implementado al 100 % (117 de 117 ítems). En persistencia, el modelo Entity Framework Core 8.0.6 declara exactamente **39 entidades (`DbSet`) mapeadas en 39 tablas y 67 claves foráneas** sobre **38 migraciones canónicas** sin deriva respecto del snapshot. La calidad técnica fue verificada mediante **837 pruebas automatizadas en verde** (`417/417` backend en xUnit Release —cubriendo servicios de dominio, privacidad GraphQL, suscripciones, autorización académica y procesamiento Outbox— y `420/420` frontend en Vitest distribuidas en `72` suites, más análisis estático limpio y pruebas de humo HTTP contra Kestrel y SQL Server 2022), complementadas por **11 pruebas de concurrencia ejecutadas directamente sobre SQL Server 2022** y el recorrido funcional en vivo de los **seis roles institucionales** (`Estudiante`, `Profesor`, `Egresado`, `Empleador`, `Moderador` y `Administrador`) junto con validación de mensajería en tiempo real entre dos sesiones aisladas.

La base de demostración se reconstruye de forma determinista y reproducible a partir de las 38 migraciones canónicas y un sembrado idempotente que cubre los seis roles. El acceso institucional Microsoft 365 se implementa mediante MSAL con flujo Authorization Code + PKCE sobre OAuth 2.0 (Hardt, 2012), redirección completa, callback aislado y validación en servidor del token de acceso (Microsoft, s. f.). Asimismo, el alta empresarial B2B contempla solicitud pública, revisión administrativa, creación de cuenta con privilegios mínimos y entrega de enlace mágico mediante patrón Outbox transaccional.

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

- Centralizar perfiles académicos y currículums en una estructura persistente.
- Organizar publicaciones, comentarios y recursos según carreras y materias.
- Facilitar la interacción entre estudiantes, docentes, egresados y empleadores.
- Mantener mensajería privada y notificaciones en tiempo real.
- Registrar el progreso académico y ofrecer una integración desacoplada con SIU Guaraní (Sistema de Información Universitaria, s. f.).
- Brindar moderación, privacidad, auditoría y administración con permisos explícitos.
- Publicar ofertas y administrar postulaciones mediante un Gestor de Ofertas y Postulaciones.
- Ofrecer una base reproducible para demostración, evolución y despliegue en contenedores.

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
- La integración con SIU Guaraní se implementa mediante un adaptador desacoplado de demostración; la conexión con una API institucional productiva se habilita mediante convenio y contrato de datos.
- La autenticación con Microsoft Entra ID se encuentra integrada con flujo Authorization Code + PKCE y preparada para su vinculación definitiva al tenant institucional en entorno productivo.
- Los adaptadores de SMTP público, Cloudinary y Redis distribuido se activan por configuración de entorno con credenciales reales en despliegue productivo.
- La ruta pública de credenciales digitales complementa el perfil académico y no sustituye certificados oficiales firmados por la institución.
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
| RNF-006 | Accesibilidad | Contraste WCAG AA, etiquetas semánticas, foco visible, transición temática de 1300 ms anulada por reducción de movimiento e impresión, alternativas textuales e impresión independiente del tema. |
| RNF-007 | Trazabilidad | Correlation ID, logs estructurados, Audit Trail, `ModerationAudit` y registros saneados sin exposición innecesaria de datos personales. |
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

El modelo relacional de OneITB23 se encuentra definido en `API Graphql/Data/OneItbContext.cs` y confirmado en `OneItbContextModelSnapshot.cs` (Entity Framework Core 8.0.6), totalizando exactamente **39 entidades (`DbSet`) mapeadas en 39 tablas `dbo` y 67 claves foráneas** sobre **38 migraciones canónicas** sin deriva. Todas las claves foráneas se configuran de forma explícita mediante Fluent API y aplican `DeleteBehavior.Restrict`, con la única excepción documentada de la relación uno a uno `Users.Id → Accounts.Id` (`Cascade`, en correspondencia con la regla `BR-008`). Para asegurar legibilidad efectiva a ≥300 DPI en formato A4, el DER Crow's Foot (fuentes editables `.drawio`) se organiza en tres vistas balanceadas de 13 entidades cada una:

- **Vista 1/3 — Identidad, Seguridad, CV ATS y Bolsa de Empleo B2B (Figura 10):** concentra `Users`, `Accounts`, `MagicLinks`, `EmployerRequests`, `EmployerOnboardingOutboxMessages`, `JobOffers`, `JobApplications`, `JobApplicationCvs` (instantánea estructurada del CV por postulación) y las cinco tablas relacionales del currículum (`UserCvExperiences`, `UserCvEducations`, `UserCvProjects`, `UserCvSkills` y `UserCvLanguages`). `Accounts` comparte clave primaria con `Users`, soporta contraseña BCrypt o identidad externa Microsoft Entra sin persistir tokens externos, y `JobApplications` impone unicidad sobre el par oferta–postulante.
- **Vista 2/3 — Comunidad Social, Mensajería Privada, Moderación y Notificaciones (Figura 11):** agrupa `Inquiries`, `Comments` (auto-referencia hasta dos niveles), `SocialAttachments` (con restricción de exclusividad mutua XOR entre publicación y comentario, `BR-007`), `PrivateUploads`, `Reactions`, `CommentReactions`, `CommunityReports` (con clave foránea compuesta `(CommentId, InquiryId)`), `UserInteractions`, `Messages`, `MessageAttachments`, `Notifications`, `NotificationPreferences` y `ModerationAudits`. Publicaciones y comentarios aplican baja lógica y ocultamiento reversible con trazabilidad completa.
- **Vista 3/3 — Catálogo Académico, Comisiones, Regularidad y Auditoría (Figura 12):** modela `Careers`, `UserCareers`, `Subjects`, `SubjectPrerequisites`, `AcademicResources`, `AcademicProgress`, las seis entidades de gestión de cursadas y regularidad (`CourseSections`, `SectionInstructors`, `SectionEnrollments`, `SectionGrades`, `EnrollmentStandings` y `RegularStudentCertificates`) y la bitácora transversal `AuditLogs`, con correspondencia exacta 1:1 respecto del código Entity Framework Core.

<!-- FIGURE_SLOT:der-07a -->

<!-- FIGURE_SLOT:der-07b -->

<!-- FIGURE_SLOT:der-07c -->

### 3.4 Diagrama de Clases del Dominio

Complementando la perspectiva relacional del DER, la Figura 13 sintetiza la estructura orientada a objetos de la capa `Entities` en .NET 8, exponiendo los agregados principales de identidad, comunidad, seguimiento académico, empleabilidad y auditoría junto con sus relaciones de composición y navegación.

<!-- FIGURE_SLOT:clases-dominio -->

La separación entre entidades de dominio, servicios de aplicación y resolvers GraphQL de Hot Chocolate 14.2.0 garantiza que las reglas de negocio, validaciones de pertenencia a carreras y controles de autorización permanezcan encapsulados fuera de la capa de transporte.

### 3.5 Interfaces de Usuario

Las Figuras 14 a 24 documentan las pantallas implementadas del sistema en tema claro **Clean Tech** junto con un ejemplo impreso en una hoja A4 del currículum optimizado para ATS, vinculando cada vista con sus controles de sesión, validación y experiencia de usuario.

#### 3.5.1 Landing pública y autenticación

La ruta `/` presenta la identidad visual, propósito, módulos y llamados a iniciar sesión o registrarse (Figura 14). Identifica a OneITB como proyecto académico complementario para la comunidad del Instituto Superior de Formación Técnica N.º 197 y diferencia expresamente la plataforma del portal oficial (Instituto Tecnológico Beltrán, s. f.). Los accesos al Portal Beltrán, SIU Guaraní y Microsoft 365 se muestran como enlaces externos seguros. También ofrece el acceso **Soy empresa / Publicar oferta**, que dirige a `/empleos/solicitud` sin conceder una cuenta directamente. El encabezado adapta la navegación a escritorio y móvil. Las pantallas de inicio de sesión (`/login`) y registro estudiantil (`/register`, Figura 15) incluyen visibilidad de contraseña, validación institucional `@itbeltran.com.ar`, selección única de carrera, acceso con Microsoft Entra ID, feedback de error y tema claro predeterminado para usuarios anónimos.

<!-- FIGURE_SLOT:mockup-01 -->

<!-- FIGURE_SLOT:mockup-02 -->

#### 3.5.2 Muro principal y compositor multimedia

La ruta `/feed` (Figura 16) organiza el compositor, la búsqueda, los filtros y las publicaciones. La carga incremental utiliza un único hook de paginación: conserva carrera, materia, búsqueda y autor, deduplica por identificador, impide solicitudes concurrentes y diferencia carga inicial, error recuperable, reintento y fin. Cada tarjeta muestra autor, rol, materia, texto expandible, mosaico multimedia, reacciones, comentarios y acciones contextuales. El compositor (Figura 17) y el Media Grid limitan la altura, combinan portada, imágenes, PDF y YouTube, y derivan el excedente a un visor. Su algoritmo calcula dinámicamente el layout y adapta las fracciones disponibles según la orientación y proporción de la portada: una pieza apaisada puede ocupar el ancho superior completo, mientras los medios secundarios se redistribuyen en una grilla compacta. Para documentos PDF utiliza un motor ligero y diferido basado en PDF.js (Mozilla, s. f.), que previsualiza la primera página y conserva las acciones de apertura y descarga. Los reproductores de YouTube quedan encapsulados en contenedores con `aspect-ratio` y dimensiones estrictas para impedir desbordes. Los comentarios distinguen nivel principal y respuesta mediante sangría y conexión visual.

<!-- FIGURE_SLOT:mockup-03 -->

<!-- FIGURE_SLOT:mockup-04 -->

#### 3.5.3 Perfil académico y exportación de CV ATS en una hoja A4

La ruta `/profile` ofrece una lectura tipo currículum con hero, contacto, carreras, métricas, trayectoria y actividad (Figura 18). `/profile/edit` permanece en un skeleton integral hasta recibir el perfil completo que coincide con la sesión, aplica ese snapshot una sola vez y evita que un refetch tardío sobrescriba un borrador. La carga de avatar separa almacenamiento binario y asociación GraphQL: la imagen anterior sigue siendo canónica hasta que el guardado y un nuevo `me` confirman la URL. Ambas rutas comparten una única plantilla semántica de una columna para previsualización e impresión. El documento exportado conserva texto seleccionable y enlaces visibles, permite paginación A4 limpia y omite avatar, tablas, canvas y adornos que puedan alterar el orden de lectura automatizada. La Figura 19 ilustra el resultado real de impresión en una sola hoja A4 con todos los bloques completos mediante datos de ejemplo.

<!-- FIGURE_SLOT:mockup-05 -->

<!-- FIGURE_SLOT:mockup-05b -->

#### 3.5.4 Módulo académico

La ruta `/academic` combina selector de carrera y materia, buscador local, recursos versionados, seguimiento de progreso, exportaciones y acciones autorizadas según rol (Figura 20). Las tarjetas distinguen archivos, enlaces externos, categoría y versión. El modal de carga utiliza primero el endpoint REST y luego la mutación GraphQL.

<!-- FIGURE_SLOT:mockup-06 -->

#### 3.5.5 Mensajería privada en tiempo real

La ruta `/chat` presenta contactos y conversación en paneles diferenciados (Figura 21). El widget compacto permite continuar una conversación sin abandonar la vista actual. Los badges, mensajes no leídos y avatares se obtienen de datos persistentes y la entrega en tiempo real opera sobre suscripciones WebSocket autenticadas.

<!-- FIGURE_SLOT:mockup-07 -->

#### 3.5.6 Bolsa de Trabajo y Gestor de Postulaciones

La ruta `/empleos` (*Empleos y oportunidades*) muestra ofertas laborales activas con skeleton, filtros y estados vacíos (Figura 22). Estudiantes y egresados se postulan tras previsualizar y confirmar la instantánea congelada de su CV (`JobApplicationCv`). Por su parte, `/empleos/mis-ofertas` permite al empleador propietario abrir una oferta, filtrar postulaciones y consultar el CV congelado enviado por cada candidato en un diálogo dedicado antes de actualizar su estado (Figura 23). La ruta `/empleos/solicitud` presenta el alta B2B con validación accesible, consentimiento y confirmación genérica, mientras que el panel administrativo agrega **Solicitudes de Empleadores** con filtros, paginación y acciones confirmadas para aprobar, rechazar o reintentar envíos de correo.

<!-- FIGURE_SLOT:mockup-08 -->

<!-- FIGURE_SLOT:mockup-09 -->

#### 3.5.7 Administración y moderación

La ruta `/admin` reúne la gestión de usuarios, carreras, materias, publicaciones, comentarios, reportes y solicitudes empresariales (Figura 24). Las tablas y acciones respetan la jerarquía de roles. Moderar significa ocultar o restaurar contenido con motivo registrado, sin editar texto ajeno. Las acciones críticas presentan confirmación explícita y feedback inmediato.

<!-- FIGURE_SLOT:mockup-10 -->

#### 3.5.8 Sistema visual y accesibilidad

**Clean Tech** y **Tech Noir** son las nomenclaturas internas utilizadas, respectivamente, para el Modo Claro y el Modo Oscuro. Ambos emplean fondos pizarra, neutros matizados y superficies suaves, evitando el blanco y el negro puros como colores principales para reducir el contraste extremo y la fatiga visual durante sesiones prolongadas sin sacrificar legibilidad. La transición entre temas dura 1300 ms para hacer perceptible el cambio de paleta y se anula por completo ante `prefers-reduced-motion` o impresión. El encabezado mantiene navegación activa por ruta, overflow accesible calculado sobre el ancho real y exclusivamente el isotipo `only-logo` en ambos temas. Las superficies institucionales completas seleccionan `logo-oneitb` en modo claro y la variante `logo-oneitb-dark-mode` en oscuro. La tipografía principal se obtiene del sistema operativo y Font Awesome 6.7.2 se empaqueta localmente mediante Vite, por lo que la identidad y los controles esenciales operan incluso sin conexión a Internet. El Error Boundary global (React Team, s. f.) evita pantallas en blanco y ofrece recuperación controlada.

---

## 4. ARQUITECTURA

### 4.1 Diagrama de Componentes

La arquitectura sigue una separación cliente-servidor estricta (Figura 25). React 18 no accede a SQL Server; toda regla de negocio, autorización por rol y validación de alcance académico se ejecuta en la API construida sobre ASP.NET Core 8 (.NET 8; Seth, 2023). Apollo Client 3.7 administra la caché normalizada y separa operaciones HTTP (`/graphql`) de suscripciones WebSocket en tiempo real (`/graphql WS`). La carga de archivos binarios utiliza un controlador REST autenticado (`POST /api/upload`), mientras sus metadatos se asocian mediante contratos GraphQL.

<!-- FIGURE_SLOT:arq-componentes -->

La Figura 25 organiza la solución en cuatro capas: (a) **Cliente web** (`React 18`, `Tailwind CSS 4`, `Vite 8`, `Apollo Client 3.7`, `AuthContext` y `ThemeContext`), con integración delegada hacia Microsoft Entra ID (PKCE); (b) **Capa de entrada** (`NGINX` en producción o servidor `Vite` en desarrollo) encargada de enrutar `/graphql`, WebSocket, `/api/upload` y el fallback de la SPA; (c) **API .NET 8** (`Hot Chocolate 14.2.0`, `UploadController REST`, servicios de dominio, `DataLoaders`, `Background Services`, `Entity Framework Core 8.0.6` con 39 `DbSet`s e interceptor de auditoría); y (d) **Persistencia e integraciones** (`SQL Server 2022`, `Redis Pub/Sub` opcional, storage `Local` en desarrollo o `Cloudinary` fail-closed en producción, `SMTP` / pickup `.eml` y el adaptador `SIU` simulado). Todas las conexiones hacia datos parten exclusivamente del backend.

### 4.2 Diagrama de Despliegue

El despliegue productivo utiliza imágenes multi-stage y una red interna de Docker Compose (Figura 26). NGINX expone el frontend y opera como reverse proxy HTTPS; la API se comunica por red privada con SQL Server 2022 (mediante autenticación SQL) y Redis 7; los volúmenes preservan los datos relacionales y los adjuntos locales de desarrollo; y las credenciales se inyectan exclusivamente por variables de entorno o gestores de secretos. Los controles de integración continua del repositorio se automatizan mediante GitHub Actions (GitHub, s. f.).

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

La Figura 27 sintetiza la secuencia ejecutiva de actividades del proyecto a lo largo de cuatro grandes etapas: descubrimiento y diseño, construcción del núcleo técnico, desarrollo de módulos funcionales y fase final de seguridad, pruebas y consolidación documental.

<!-- FIGURE_SLOT:gantt -->

La superposición de barras en la Figura 27 refleja el solapamiento real entre arquitectura, backend, frontend, endurecimiento de seguridad y verificación integral. Tras completar los módulos funcionales del sistema, la última etapa se dedicó a profundizar la cobertura de pruebas automatizadas y de concurrencia SQL, ejecutar el recorrido funcional de los seis roles institucionales y consolidar la documentación académica y el material de defensa.

### 5.2 Síntesis de Gestión Detallada (Referencia a Anexo §7.10)

Los tres gráficos complementarios de gestión —el **Cronograma Macro 2023–2026** (Figura 28), el **Calendario Scrum de Dos Semanas** (Figura 29) y la **Red PERT y Ruta Crítica de Cierre** (Figura 30)— se incorporan en tamaño completo en el Anexo §7.10 a partir de fuentes vectoriales editables `.drawio`. Las Tablas 5 y 6 resumen la cadencia metodológica y la secuencia de cierre técnico-documental.

**Tabla 5**

*Cadencia metodológica de referencia para un Sprint Scrum de dos semanas*

| Jornada | Ceremonias y actividades principales | Entregable de control |
|---|---|---|
| **Semana 1 — Lunes** | Sprint Planning (4 h), definición del objetivo del ciclo y criterios de aceptación. | Alcance acotado y plan de incremento. |
| **Semana 1 — Martes a Jueves** | Daily Stand-up (15 min), diseño de contratos GraphQL/EF Core, implementación Backend (.NET 8) y Frontend (React/Apollo) con pruebas unitarias. | Servicios, componentes y suites xUnit y Vitest en verde. |
| **Semana 1 — Viernes** | Integración local con SQL Server en Docker, API Kestrel y Vite; verificación de sesiones, temas y limpieza de caché. | Smoke local verificado y backlog refinado. |
| **Semana 2 — Lunes a Miércoles** | Daily Stand-up (15 min), revisión cruzada de seguridad y privacidad, remediación de hallazgos, pruebas de concurrencia y QA multi-rol. | Hallazgos corregidos y flujos de roles validados. |
| **Semana 2 — Jueves** | Validación pre-cierre: compilación Release (.NET y Vite), regresión completa, análisis estático y control de migraciones EF Core. | Regresión completa en verde sin deriva de esquema. |
| **Semana 2 — Viernes** | Sprint Review con demostración funcional, Sprint Retrospective e integración controlada en Git. | Incremento cerrado y documentación sincronizada. |

*Nota.* Modelo de cadencia adaptado de Schwaber y Sutherland (2020); se representa gráficamente en la Figura 29 (Anexo §7.10).

\newpage

**Tabla 6**

*Secuencia de etapas y ruta crítica del cierre técnico-documental*

| Etapa | Actividad principal | Prerrequisito | En ruta crítica | Estado |
|---|---|---|:---:|---|
| **A** | Recorrido funcional integral de los seis roles y congelamiento de línea base | Núcleo funcional completo | Sí | **Completado** (6/6 roles verificados) |
| **B** | Reconciliación de métricas, tablas técnicas e infografía institucional (300 DPI) | Línea base técnica | Paralelo | **Completado** |
| **C** | Modelado DER de 39 entidades, diagramas UML y gráficos de gestión editables | Línea base técnica | Paralelo | **Completado** |
| **D** | Capturas reales de interfaz en Clean Tech y ejemplo impreso de CV ATS A4 | Etapa A | Sí | **Completado** |
| **E** | Maquetación editorial APA 7 y compilación parametrizada DOCX/PDF | Etapas B, C y D | Sí | **Completado** |
| **F** | Revisión visual íntegra página por página de la memoria técnica | Etapa E | Sí | **Completado** |
| **G** | Presentación de defensa (14 láminas), guion oral y banco de preguntas | Etapa E | Paralelo | **Completado** |
| **H** | Empaquetado final, impresión a color y respaldo digital offline | Etapas F y G | Sí | **Listo para presentación** |

*Nota.* Secuencia representada gráficamente en la Red PERT de la Figura 30 (Anexo §7.10).

### 5.3 Pruebas, Evidencia Automatizada y Consideraciones de Seguridad

La estrategia de calidad combina análisis estático, pruebas automatizadas, compilación de producción, validación de esquema, control de migraciones, pruebas de humo y regresión manual. La compilación por sí sola no se considera evidencia suficiente de un flujo GraphQL o de interfaz.

**Pirámide de validación aplicada**

1. **Pruebas unitarias backend:** xUnit.net (xUnit.net, s. f.) para servicios académicos, notificaciones, autenticación, moderación, almacenamiento y utilidades.
2. **Pruebas de integración GraphQL:** ejecución mediante el executor real de Hot Chocolate con contexto de prueba.
3. **Pruebas de componentes frontend:** Vitest (Vitest, s. f.) y React Testing Library (Testing Library, 2024) para estados vacío, carga, éxito e interacción.
4. **Builds de entrega:** compilación .NET Release y bundle Vite de producción.
5. **Validación de persistencia:** 38 migraciones aplicadas y control EF Core de ausencia de deriva (`has-pending-model-changes`) sobre las 39 entidades.
6. **Smoke runtime:** API conectada a SQL Server Docker y operación GraphQL `{ __typename }` con HTTP 200.
7. **Regresión manual:** navegación autenticada de los seis roles, responsive, multimedia, moderación, académico, empleos e impresión.

**Evolución y cobertura de pruebas automatizadas**

La Tabla 7 resume el crecimiento progresivo de la cobertura automatizada hasta la versión final integrada, separando las pruebas ordinarias respecto de las pruebas de concurrencia ejecutadas directamente sobre SQL Server 2022.

**Tabla 7**

*Evolución y resultado final de las suites automatizadas de verificación*

| Hito de verificación | Alcance validado | Backend xUnit | Frontend Vitest | Concurrencia SQL Server | Resultado |
|---|---|---:|---:|---|---|
| Línea base funcional | Núcleo de identidad, muro, académico, chat y empleos | `396/396` | `389/389` (`70` suites) | `11/11` verificadas | Aprobado |
| Refinamiento de interfaz | Componentes de perfil, avatar, CV ATS y estados de carga | `396/396` | `407/407` (`71` suites) | Base relacional estable | Aprobado |
| Cobertura ampliada UI | Validación multi-rol, accesibilidad y flujos de mensajería | `396/396` | `420/420` (`72` suites) | `11/11` sobre SQL 2022 | Aprobado |
| **Versión final integrada** | **Privacidad GraphQL, cargas binarias, B2B/Outbox y módulo académico** | **`417/417`** | **`420/420` (`72` suites)** | **`11/11` sobre SQL Server 2022** | **837/837 core + 11/11 SQL** |

*Nota.* El modelo relacional EF Core (`39` entidades, `67` claves foráneas y `38` migraciones) se mantiene sin deriva. Las 21 pruebas adicionales de backend verifican autorización GraphQL, suscripciones, alcance docente, regularidad y procesamiento Outbox; las 11 pruebas de concurrencia se ejecutan de forma separada directamente contra SQL Server 2022.

**Tabla 8**

*Resumen de controles técnicos, de persistencia y de runtime verificados*

| Control | Resultado verificado |
|---|---|
| Build backend Release | 0 errores y 0 advertencias en .NET 8 Release. |
| Build frontend Vite | Bundle de producción optimizado en React 18 / Vite 8; 0 errores. |
| Análisis estático frontend | `oxlint 1.94.0`: 0 errores y 0 advertencias sobre código fuente. |
| Modelo EF Core | 39 `DbSet`s, 39 tablas, 67 claves foráneas y 38 migraciones sin deriva. |
| Sesión y roles | Reemplazo de sesión sin fuga de identidad ni caché; recorrido funcional de los seis roles verificado. |
| Tiempo real y WebSocket | Suscripciones en vivo con persistencia en BD, actualización de no leídos y reconexión automática en `591 ms`. |
| Redis Pub/Sub local | Entrega exacta entre dos instancias de Hot Chocolate con aislamiento de tópicos. |
| Correo SMTP local | Mensajes capturados e inspeccionados mediante Mailpit y pickup local `.eml`. |
| Base demo e integridad | Backup verificado, migraciones canónicas, sembrado doble idempotente y cero violaciones relacionales. |
| Microsoft Entra ID | Flujo Authorization Code + PKCE validado con cuenta institucional hasta onboarding y acceso al muro. |

*Nota.* Todos los controles de compilación, persistencia, tiempo real y navegación por roles fueron ejecutados sobre el entorno integrado del proyecto.

**Comandos canónicos de verificación**

```powershell
# Regresión backend core (excluye categorías opt-in)
dotnet build "API Graphql/OneITB/GraphQL.csproj" -c Release
$coreFilter = "Category!=GOB12SqlConcurrency" +
  "&Category!=GOB15BcryptBenchmark" +
  "&Category!=VendorAdvisoryGHSA"
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" `
  -c Release --no-restore --filter $coreFilter
dotnet ef migrations has-pending-model-changes `
  --project "API Graphql/Data/Data.csproj" `
  --startup-project "API Graphql/OneITB/GraphQL.csproj"

# Concurrencia SQL Server 2022 (ejecución separada)
dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" `
  -c Release --no-restore --filter "Category=GOB12SqlConcurrency"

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
- Límite de profundidad GraphQL, paginación defensiva, lista blanca explícita (`BindFieldsExplicitly`) en `User` y `Account`, filtros sin oráculos relacionales y exclusión de navegaciones sensibles.
- Protección SSRF en previsualización de enlaces.
- Validación de tipo, cantidad, magic bytes y tamaño de archivos.
- Security headers, HSTS en producción y política de contenido.
- Limpieza de caché Apollo en cambio de sesión.
- Correlation ID, errores sanitizados y auditoría persistente.
- Restricción de borrado (`DeleteBehavior.Restrict`) para relaciones EF Core.

**Consideraciones para despliegue en producción institucional**

Los controles de seguridad propios de la aplicación (registro público exclusivo para estudiantes `@itbeltran.com.ar` con anti-enumeración y rate limiting, alcance docente acotado por carrera y enmascaramiento de perfiles privados en servidor) se encuentran implementados y cubiertos por pruebas automatizadas. Para una puesta en producción pública sobre infraestructura institucional externa, la arquitectura prevé la configuración de:

- **Almacenamiento privado de archivos (`GAP-FILE-01`):** habilitar Cloudinary productivo o entrega autorizada por objeto con URLs firmadas en reemplazo del directorio estático local `/uploads/{file}`.
- **Certificado TLS de base de datos (`GAP-INFRA-01`):** proveer certificado emitido por autoridad certificante verificable en el SQL Server productivo destino.
- **Observabilidad centralizada (`GAP-OPS-01`):** conectar los logs estructurados, `CorrelationId` y endpoints `/health/live` y `/health/ready` a una plataforma institucional de monitoreo y alertas.
- **Proveedores externos productivos:** inyectar credenciales reales de SMTP, Redis administrado, tenant institucional de Microsoft Entra ID y calibrar el factor de costo BCrypt sobre el servidor final.

**Síntesis de verificación y preparación de la entrega**

- Compilación limpia en modo Release para backend (.NET 8) y bundle productivo para frontend (React 18 / Vite 8), con análisis estático (`oxlint`) en cero errores y cero advertencias.
- Regresión automatizada completa en verde (`837/837` pruebas core: `417` xUnit y `420` Vitest en `72` suites), pruebas de humo HTTP contra Kestrel y SQL Server 2022, y `11/11` pruebas de concurrencia ejecutadas directamente sobre SQL Server 2022.
- Validación en vivo de los seis roles institucionales (`Estudiante`, `Profesor`, `Egresado`, `Empleador`, `Moderador` y `Administrador`), sesiones simultáneas por WebSocket y base de demostración reproducible desde las 38 migraciones canónicas.
- Memoria técnica en formato APA 7 con 30 figuras (diagramas técnicos vectoriales, capturas reales en tema claro y ejemplo de CV ATS en una hoja A4), presentación de 14 láminas y paquete de defensa consolidados.
- Protocolo de presentación presencial: verificar la base demo con `scripts/validate-demo-database.ps1` en el equipo de exposición, presentar la copia impresa encuadernada a color, disponer del respaldo digital offline en pendrive y ejecutar la demostración guiada de 22 a 25 minutos.

### 5.4 Integración de Dimensiones de Cierre

La Tabla 9 consolida el estado de cierre de las dimensiones técnica, editorial, de presentación y de despliegue productivo externo.

**Tabla 9**

*Resumen consolidado de cierre técnico, editorial, de presentación y de despliegue productivo*

| Dimensión | Alcance incluido | Criterio de validación | Estado |
|---|---|---|---|
| **Cierre técnico** | Backend .NET 8, Frontend React 18, modelo EF Core (39 entidades / 38 migraciones) y seguridad | Builds Release limpios, `837/837` pruebas core, `11/11` pruebas de concurrencia SQL, humo HTTP y QA de los 6 roles | **Verificado** |
| **Cierre editorial** | Memoria técnica APA 7 (30 figuras), diagramas editables (Draw.io y Mermaid), presentación de 14 láminas y Paquete Maestro | Revisión integral de paginación, coherencia entre figuras y texto, y verificación visual del PDF de imprenta | **Completado** |
| **Presentación presencial** | Muestra impresa encuadernada a color, notebook con entorno local validado, adaptador HDMI y respaldo digital offline | Entorno autónomo operativo sin dependencia de Internet y guion de exposición de 22–25 minutos | **Preparado para defensa** |
| **Despliegue productivo externo** | SMTP institucional, Redis administrado, Cloudinary privado, tenant Entra ID completo y observabilidad central | Inyección de credenciales reales y pruebas en infraestructura productiva de destino | **Configurable en destino** |

*Nota.* La arquitectura contempla perfiles diferenciados entre ejecución local reproducible para la instancia académica y configuración *fail-closed* para despliegue productivo institucional.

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

- Repositorio principal: [Repositorio OneITB23 en GitHub](https://github.com/fagdiaz/OneITB).
- El acceso, las ramas y los permisos se administran conforme a la configuración del repositorio del equipo.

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
|   `-- Tests/Services.Tests/ # Pruebas xUnit e integración GraphQL
|-- FrontEnd/OneItb-FE/       # React, Apollo, Vite y Tailwind
|-- docs/                     # Documentación técnica y entrega final
|-- scripts/                  # Automatización, instalación y utilidades
|-- docker-compose.yml        # SQL Server para desarrollo local
|-- docker-compose.prod.yml   # Orquestación productiva
`-- .github/workflows/        # Controles de integración continua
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

Para la demostración se definió una base de datos canónica y reproducible. El procedimiento `scripts/reset-demo-database.ps1` identifica de forma estricta el contenedor SQL Server Docker local, verifica un respaldo previo antes de cualquier reinicio, reconstruye el esquema completo a partir de las 38 migraciones canónicas —incorporando identidad Microsoft Entra, alta empresarial B2B, instantáneas de CV en postulaciones, adjuntos privados de chat, reportes sobre comentarios y gestión de cursadas y regularidad— y comprueba que dos ejecuciones consecutivas del seeder produzcan exactamente el mismo inventario. El grafo resultante contiene 15 cuentas de usuario, 9 carreras institucionales, 6 materias de muestra, recursos y progreso académico, currículums relacionales, 60 publicaciones, 80 comentarios, 240 reacciones, 280 mensajes, 127 notificaciones, 4 ofertas y 6 postulaciones.

La validación se completa con `scripts/validate-demo-database.ps1`, que controla integridad referencial, exclusividad de adjuntos, profundidad de comentarios, claves canónicas, estado de bloqueo por intentos fallidos, autenticación de los seis roles y contratos críticos. El proceso es finito, limpia sus fixtures temporales, conserva los volúmenes de datos y almacena los respaldos fuera del repositorio versionado.

### 7.6 Trazabilidad metodológica

Cada intervención técnica relevante se gestiona mediante especificaciones acotadas, análisis de impacto sobre base de datos, contratos GraphQL y estado de caché en cliente, seguidos de criterios explícitos de aceptación. La definición de terminado exige compilación limpia de backend y frontend, pruebas automatizadas proporcionales al riesgo, verificación de migraciones sin deriva y comprobación práctica en tiempo de ejecución.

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

### 7.8 Síntesis de calidad y alcance de la versión entregada

OneITB23 se entrega como versión académica consolidada con el 100 % del alcance funcional implementado y verificado. Cuenta con documentación técnica actualizada, 837 pruebas automatizadas en verde (`417` backend xUnit Release y `420` frontend Vitest en `72` suites), 11 pruebas de concurrencia ejecutadas directamente sobre SQL Server 2022, endurecimiento de privacidad y autorización en GraphQL, validación funcional en vivo de los seis roles institucionales, mensajería en tiempo real entre sesiones aisladas y base de demostración reproducible con sembrado idempotente.

La solución separa de forma transparente los componentes autónomos de demostración local (SQL Server 2022 en Docker, Redis local, pickup `.eml` o Mailpit, almacenamiento local y adaptador SIU desacoplado) respecto de los adaptadores configurables para despliegue productivo institucional (SMTP público, Cloudinary privado, Redis administrado y tenant organizacional completo de Microsoft Entra ID). Esta separación garantiza una demostración estable incluso sin conexión a Internet y una transición ordenada hacia infraestructura institucional real.

### 7.9 Modalidad de presentación y equipamiento para la defensa

La exposición ante la mesa evaluadora contempla la presentación conceptual de la arquitectura, la demostración funcional en vivo sobre los distintos roles del sistema y la instancia de preguntas técnicas, dentro del tiempo asignado de 20 a 30 minutos (con una presentación base estructurada de 22 a 25 minutos).

El equipamiento y material previsto para la presentación incluye:

1. Copia impresa a color de esta memoria técnica, debidamente anillada o encuadernada.
2. Presentación visual de apoyo en formato PowerPoint y PDF.
3. Notebook propia con OneITB23 instalado, configurado y verificado junto con su cargador.
4. Adaptador HDMI compatible con el equipo de exposición como resguardo adicional.
5. Repositorio actualizado y respaldo digital completo en pendrive (código fuente, documentación, presentación e instalador offline) para contingencia.
6. Equipo institucional disponible en sede como alternativa operativa de respaldo.

### 7.10 Anexo de Gestión del Proyecto y Asistencia de Ingeniería

Este anexo reúne los tres diagramas complementarios de gestión del proyecto —generados a partir de fuentes vectoriales editables `.drawio` a ≥300 DPI efectivos— y describe el criterio técnico aplicado para incorporar herramientas de Inteligencia Artificial durante la etapa de refinamiento y aseguramiento de calidad.

<!-- FIGURE_SLOT:macro-2023-2026 -->

La Figura 28 documenta la evolución temporal de OneITB23 entre 2023 y 2026, abarcando el relevamiento inicial, la construcción del núcleo GraphQL y relacional, la expansión de módulos funcionales y la etapa final de endurecimiento, pruebas y cierre documental.

<!-- FIGURE_SLOT:scrum-2w -->

La Figura 29 detalla la cadencia metodológica de un Sprint de dos semanas empleada para organizar incrementos funcionales, revisiones de seguridad y controles de calidad.

<!-- FIGURE_SLOT:pert-critica -->

La Figura 30 modela la red PERT y la ruta crítica del cierre técnico-documental, diferenciando las actividades paralelas de producción de diagramas y métricas respecto de la secuencia crítica de verificación funcional, maquetación editorial y empaquetado final.

**Uso asistido de Inteligencia Artificial en refinamiento, pruebas y endurecimiento de seguridad**

El relevamiento institucional, la arquitectura desacoplada, el diseño del modelo de datos, las decisiones de negocio y el desarrollo central de OneITB23 fueron concebidos y conducidos por el equipo de trabajo. Durante las etapas avanzadas de refinamiento, aseguramiento de calidad y cierre técnico, se incorporaron herramientas de Inteligencia Artificial de manera focalizada, controlada y bajo supervisión humana permanente, con el objetivo de elevar la robustez del software sin delegar el criterio de ingeniería:

- **Revisión cruzada de seguridad y privacidad (*hardening*):** se utilizaron sesiones independientes de solo lectura para auditar límites de autorización en resolvers GraphQL, enmascaramiento de perfiles privados, validación de cargas binarias (`magic bytes`, límites de tamaño y rutas seguras) y prevención de filtros relacionales no autorizados.
- **Ampliación de cobertura de pruebas y concurrencia:** se aceleró el diseño de casos borde y regresiones automatizadas en `xUnit` y `Vitest`, así como escenarios de concurrencia real sobre SQL Server 2022 y sincronización de caché Apollo entre múltiples sesiones WebSocket.
- **Integración y verificación controlada por roles separados:** toda sugerencia asistida fue analizada, integrada manualmente en el código fuente y validada contra compilación real en modo Release, análisis estático (`oxlint`), control de migraciones EF Core sin deriva y pruebas ejecutables, manteniendo al equipo como único responsable de cada cambio incorporado al repositorio.

Este enfoque permitió combinar el dominio del equipo sobre el código con prácticas modernas de revisión asistida, logrando 837 pruebas automatizadas más 11 de concurrencia SQL y una reducción concreta de riesgos antes de la entrega.

---

## 8. REFERENCIAS BIBLIOGRÁFICAS

La selección, el orden y la presentación de las referencias siguen el estilo bibliográfico de la séptima edición de las normas APA. Se priorizaron especificaciones técnicas normativas, publicaciones originales y documentación oficial de cada tecnología utilizada en OneITB23.

Apollo GraphQL. (s. f.). *Introduction to Apollo Client*. Recuperado el 18 de julio de 2026, de https://www.apollographql.com/docs/react

ChilliCream. (s. f.). *Hot Chocolate v14: Server overview*. Recuperado el 18 de julio de 2026, de https://chillicream.com/docs/hotchocolate/v14/server/

Cloudinary. (2026, 14 de junio). *Programmatically uploading images, videos, and other files*. https://cloudinary.com/documentation/upload_images

Docker, Inc. (s. f.). *What is Docker?* Recuperado el 18 de julio de 2026, de https://docs.docker.com/get-started/docker-overview/

Evans, E. (2003). *Domain-driven design: Tackling complexity in the heart of software*. Addison-Wesley. https://www.domainlanguage.com/ddd/

Fette, I. y Melnikov, A. (2011). *The WebSocket protocol* (RFC 6455). Internet Engineering Task Force. https://doi.org/10.17487/RFC6455

Fielding, R. T. (2000). *Architectural styles and the design of network-based software architectures* [Tesis doctoral, University of California, Irvine]. https://ics.uci.edu/~fielding/pubs/dissertation/top.htm

Git Project. (s. f.). *About Git*. Recuperado el 18 de julio de 2026, de https://git-scm.com/about

GitHub. (s. f.). *GitHub Actions documentation*. Recuperado el 18 de julio de 2026, de https://docs.github.com/en/actions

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
