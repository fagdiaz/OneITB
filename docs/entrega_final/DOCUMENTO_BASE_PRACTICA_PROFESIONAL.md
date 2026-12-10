# DOCUMENTO BASE DE PRÁCTICAS PROFESIONALIZANTES III

**Proyecto:** OneITB - Red Social Académica y Bolsa de Trabajo Institucional<br>
**Institución:** Instituto Tecnológico Beltrán (ISFT N.º 197 — Sede Avellaneda)<br>
**Carrera:** Tecnicatura Superior en Análisis de Sistemas<br>
**Espacio curricular:** Prácticas Profesionalizantes III<br>
**Alumnos:** Díaz, Francisco Agustín; Díaz, Leandro Dante; Enríquez, Rodrigo<br>
**Presentador:** Díaz, Francisco Agustín<br>
**Mesa evaluadora:** Saldivar, Sebastián Alfredo (presidente) y Benitez, Silvio Daniel (vocal)<br>
**Mesa de examen:** Viernes 11 de diciembre de 2026, 18:00 a 22:00 — Tercer Turno Diciembre 2026 (Prácticas Profesionalizantes III Regular TN)<br>
**Ciclo lectivo de cursada:** 2023 · **Año de presentación:** 2026<br>

> **Alcance de esta memoria.** Este documento describe la arquitectura, el diseño, la implementación y las pruebas verificadas de la plataforma OneITB. Los nombres y versiones se corresponden con el código fuente integrado: .NET 8 (Seth, 2023), Entity Framework Core 8.0.6 (Microsoft, 2023), Hot Chocolate 14.2.0 (ChilliCream, s. f.), GraphQL (GraphQL Foundation, 2021), React 18 (React Team, 2022), Apollo Client 3.7 (Apollo GraphQL, s. f.), Vite 8 (Vite Team, 2026), Tailwind CSS 4 (Wathan, 2025) y SQL Server 2022 (Microsoft, 2025).

**Resumen ejecutivo**

OneITB reúne en una misma plataforma el muro por materias, los recursos de cursada, las calificaciones, la mensajería y la bolsa de trabajo. Estudiantes y egresados pueden usar su perfil académico para preparar un currículum y postularse a ofertas dentro del ámbito del instituto.

La aplicación web es una SPA (Mozilla, 2025) que consulta una API GraphQL en .NET 8. Entity Framework Core guarda los datos en SQL Server. Los mensajes y las notificaciones llegan por WebSocket (Fette y Melnikov, 2011) y los archivos se cargan por REST (Fielding, 2000). La plantilla de despliegue usa Docker (Docker, Inc., s. f.) con NGINX (NGINX, Inc., s. f.), la API, SQL Server y Redis (Redis Ltd., s. f.). En desarrollo, los archivos y el correo se manejan localmente; el perfil productivo exige configurar SMTP (Klensin, 2008) y Cloudinary (Cloudinary, 2026) y rechaza el arranque si faltan sus parámetros obligatorios.

Se implementaron los **117 de 117 ítems** del alcance contabilizado. El modelo EF Core 8.0.6 tiene **39 entidades en 39 tablas, 67 claves foráneas y 38 migraciones**, sin cambios pendientes respecto del snapshot. En el corte `c629460` aprobaron **837/837 pruebas de regresión**: **417/417** de backend en xUnit Release y **420/420** de frontend en Vitest, distribuidas en **72 suites**. En el mismo corte aprobaron, por separado, **11/11** pruebas de concurrencia sobre SQL Server 2022. La validación integrada incluyó análisis estático, pruebas HTTP contra Kestrel y SQL Server, un recorrido por los seis roles y mensajería en tiempo real entre dos sesiones aisladas.

La base de demostración se reconstruye con las 38 migraciones y una carga de datos idempotente que cubre los seis roles. El acceso con Microsoft 365 usa MSAL y Authorization Code con PKCE sobre OAuth 2.0 (Hardt, 2012): el navegador redirige al proveedor y el servidor valida el token de acceso (Microsoft, s. f.). En el alta de empleadores, un administrador aprueba la solicitud y el sistema crea la cuenta y encola el enlace de acceso en una misma transacción.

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

El Instituto Tecnológico Beltrán es el ámbito para el que se diseñó OneITB. En la práctica cotidiana, las consultas de cursada, los materiales de cátedra y las búsquedas laborales suelen circular por canales separados que no comparten identidad ni reglas de acceso: una duda sobre una materia puede quedar en un chat informal, desconectada de los apuntes y del historial del estudiante.

OneITB reúne esas interacciones en un espacio institucional común. Cada persona cuenta con una identidad vinculada a sus carreras y materias, participa en un muro contextual, consulta recursos y notas, conversa de forma privada y accede a oportunidades laborales según su rol. A la vez, la administración y la moderación disponen de controles diferenciados y registro de auditoría.

[PAGE_BREAK]

### 1.2 Objetivo Global del Proyecto

OneITB reúne la actividad académica y la búsqueda de empleo en una plataforma institucional. Sus objetivos son los siguientes.

- Centralizar perfiles y currículums persistentes, y ordenar publicaciones, comentarios y recursos por carrera y materia.
- Vincular a estudiantes, docentes, egresados y empleadores con mensajería privada, avisos en tiempo real, publicación de ofertas y gestión de postulaciones.
- Registrar el progreso académico y prever una integración desacoplada con SIU Guaraní (Sistema de Información Universitaria, s. f.).
- Aplicar permisos explícitos para privacidad, moderación, auditoría y administración, con una base reproducible para demostración, evolución y despliegue en contenedores.

**Beneficios principales**

Una cuenta común evita duplicar datos. La segmentación mantiene las consultas en contexto, la interfaz ofrece temas claro y oscuro y la arquitectura admite Redis y almacenamiento externo por configuración.

**Límites deliberados del alcance**

- Quedan fuera las pasarelas de pago, el comercio electrónico, la contabilidad, las videollamadas nativas y el reemplazo del aula virtual sincrónica.
- SIU Guaraní usa un adaptador de demostración. La API productiva requiere convenio y contrato de datos institucionales.
- Microsoft Entra ID usa Authorization Code + PKCE. Su vinculación definitiva al tenant institucional queda para el entorno productivo.
- SMTP público, Cloudinary y Redis distribuido requieren configuración y credenciales de producción.
- Las credenciales digitales públicas complementan el perfil. Los certificados oficiales siguen a cargo de la institución y la selección de candidatos, a cargo de los empleadores.

### 1.3 Infografía Institucional e Interacción de Roles en la Comunidad OneITB

OneITB reúne en una sola plataforma la comunidad por materias, el seguimiento académico, la comunicación en tiempo real y la vinculación laboral con empresas (B2B). Los cuatro ejes se apoyan en una identidad común dentro de la plataforma institucional. Así, un estudiante puede consultar los recursos de una materia, revisar su progreso, recibir avisos sobre su cursada y usar el CV de su perfil para postularse a una oferta. La cuenta, el perfil y los vínculos académicos se registran una sola vez y se reutilizan donde corresponde, lo que evita volver a cargar los mismos datos en herramientas separadas.

Los seis roles se definieron a partir de responsabilidades concretas. El Estudiante participa en la cursada, el Profesor acompaña el aprendizaje y registra calificaciones, el Egresado mantiene su vínculo con la comunidad y busca oportunidades laborales, y el Empleador publica ofertas y gestiona postulaciones. El Moderador atiende reportes y aplica medidas de convivencia, mientras que el Administrador gestiona cuentas, permisos y catálogos institucionales. En cada operación protegida, el servidor verifica el rol y, según la acción, el vínculo con la carrera, la asignación docente a la comisión, la inscripción del estudiante o la titularidad de la oferta. La interfaz muestra las opciones disponibles y la decisión de acceso se toma en el servidor.

La Figura 1 presenta la propuesta institucional, desde la cursada y el perfil profesional hasta la postulación laboral. También reúne los seis roles, los dos temas visuales y los indicadores técnicos. En la Figura 2, elaborada con Mermaid (Mermaid, s. f.), las flechas conectan las acciones de cada rol con la API GraphQL, donde el servidor comprueba los permisos de acceso al módulo correspondiente.

<!-- FIGURE_SLOT:infografia-institucional -->

<!-- FIGURE_SLOT:interaccion-roles -->

En el diagrama de interacción (Figura 2), cada actor opera exclusivamente a través del núcleo **OneITB** con verificación de rol basada en claims JWT en el servidor: `Estudiante` y `Egresado` interactúan con el muro contextual por materias, recursos académicos, seguimiento de notas, mensajería privada y bolsa de empleo; `Profesor` publica recursos y registra calificaciones dentro de las carreras asociadas; `Empleador` publica ofertas y administra postulantes previa aprobación administrativa; y `Administrador` junto con `Moderador` resguardan la convivencia, la auditoría y el gobierno de catálogos.

---

## 2. ESPECIFICACIÓN DE REQUERIMIENTOS DE SOFTWARE

### 2.1 Descripción General

El registro público crea cuentas de `Estudiante` con correo `@itbeltran.com.ar` y exactamente una carrera activa; los demás roles tienen circuitos propios de alta. La API limita las solicitudes por origen e identidad y responde sin revelar si la cuenta ya existe. Las contraseñas locales se verifican con BCrypt (Provos y Mazières, 1999). Para el acceso con Microsoft 365, MSAL inicia el flujo Authorization Code con PKCE sobre OAuth 2.0 (Hardt, 2012) mediante redirección completa y obtiene un token delegado para OneITB; el servidor valida el tenant y emite el JWT local (Jones et al., 2015) que Apollo adjunta a las operaciones GraphQL y a las cargas autorizadas. Si un estudiante ingresa sin carrera o conserva varios vínculos heredados, el acceso privado se habilita recién cuando confirma una única carrera y la nueva lectura del perfil devuelve esa asociación.

Una vez autenticado, el usuario accede a un muro cuyo contenido se limita por la intersección de carreras y materias. Puede crear publicaciones con texto, enlaces de YouTube y varios adjuntos; elegir una portada; comentar hasta dos niveles; mencionar usuarios; reaccionar; seguir, silenciar o bloquear; y reportar contenido. Los archivos se cargan primero al endpoint REST y luego se asocian a la operación de negocio mediante GraphQL, evitando transportar binarios por el esquema.

El perfil funciona como identidad académica y currículum. Su propietario administra biografía, contacto, avatar, carreras, experiencia, educación, proyectos, habilidades e idiomas. También puede definir el perfil como público o privado. El backend aplica el enmascaramiento de datos sensibles, por lo que la privacidad no depende únicamente de ocultar componentes en React.

El módulo académico organiza materias, correlatividades, recursos, calificaciones y progreso. Profesores y administradores realizan operaciones autorizadas; estudiantes consultan información dentro de su alcance académico. La selección autodeclarada de carrera exige una única opción, confirmación explícita y reemplazo transaccional; una capa compartida valida el catálogo activo para onboarding y perfil, mientras la relación N:M permanece disponible para otros roles e importaciones históricas. Después del cambio, el cliente invalida feed, materias, recursos y progreso dependientes, y conserva el perfil confirmado por el servidor. El adaptador SIU simulado de calificaciones demuestra una capa anticorrupción, patrón orientado a proteger el dominio interno frente al contrato de un sistema externo (Evans, 2003). En paralelo, un puerto independiente de matrícula (`IInstitutionalEnrollmentProvider`) define cómo una futura API autorizada del ITB o SIU podría devolver una carrera, materias, fuente y timestamp normalizados. El proveedor activo `SelfDeclared` no ejecuta una integración externa, no fabrica datos académicos y no se presenta como verificación institucional.

La mensajería privada conserva historial en SQL Server y utiliza suscripciones GraphQL por WebSocket para entregar nuevos mensajes. Las notificaciones persistentes, sus preferencias y los recordatorios de mensajes no leídos complementan la comunicación en tiempo real.

La Bolsa de Trabajo permite que empleadores y administradores publiquen ofertas. Estudiantes y egresados pueden postularse una sola vez por oferta mediante un paso explícito de vista previa y confirmación que congela una instantánea estructurada e inmutable del CV (`JobApplicationCv`) junto a la postulación; las postulaciones heredadas anteriores a esta capacidad pueden carecer de instantánea guardada y se informan de forma explícita al empleador. El propietario de la oferta consulta candidatos, revisa el CV congelado (o el aviso de ausencia en candidaturas heredadas) y actualiza el estado a pendiente, revisado o rechazado desde el Gestor de Ofertas y Postulaciones. Los cambios relevantes pueden generar correo mediante SMTP; en desarrollo, el correo se guarda en archivos `.eml` locales generados en ejecución sin registrar el cuerpo de los mensajes en consola.

Una empresa externa que todavía no posee cuenta utiliza un formulario público de solicitud. La plataforma no concede el rol `Empleador` de forma automática: un Administrador revisa los datos, aprueba o rechaza la solicitud y, al aprobarla, el sistema crea la identidad con privilegios mínimos y encola el correo de bienvenida dentro de una transacción. Un procesador Outbox reintentable entrega el Magic Link sin comprometer la consistencia de la cuenta si SMTP se encuentra temporalmente indisponible.

Administradores y moderadores disponen de herramientas diferentes. El autor conserva la edición de su texto; la moderación puede ocultar o restaurar contenido con motivo y registro auditable, pero no reescribir contenido ajeno. Las cuentas administrativas están protegidas frente a degradación o desactivación desde la interfaz habitual.

[PAGE_BREAK]

### 2.2 Requerimientos Funcionales

Los 48 requerimientos funcionales de OneITB se organizan en cinco ejes operativos. La Tabla 1 vincula cada eje con los módulos donde se implementa y conserva los identificadores `RF` del catálogo de requisitos. Así, una capacidad que el usuario reconoce en pantalla, como publicar una consulta o postularse a una oferta, se puede rastrear hasta su criterio de aceptación.

La cobertura también se lee por rol. Estudiante, Egresado, Profesor y Empleador tienen recorridos y permisos propios. Moderador y Administrador intervienen en la convivencia y la operación institucional, respectivamente. Las doce reglas de negocio de la Tabla 2 (`RN-01` a `RN-12`) se aplican a esos recorridos. Por ejemplo, el servidor comprueba el alcance por carrera para mostrar contenido académico y toma la identidad del actor de la sesión autenticada.

Antes de la congelación se revisaron los **117 de 117 ítems del alcance** con la evidencia correspondiente a cada uno. Este total incluye capacidades funcionales, controles operativos y correcciones de auditoría. La revisión distinguió los recorridos verificados en ejecución de los ítems respaldados por código, compilaciones o pruebas aisladas.

- **Identidad y perfil.** Alta, sesión, privacidad, trayectoria y CV.
- **Comunidad y comunicación.** Muro por materia, adjuntos, chat privado y avisos.
- **Gestión académica.** Catálogo, recursos, calificaciones, progreso y constancias.
- **Empleabilidad.** Alta empresarial, ofertas, postulaciones y seguimiento.
- **Gobernanza.** Administración, moderación reversible y auditoría.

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

*Cobertura de los 48 requerimientos funcionales vigentes por eje y módulo*

| Eje operativo | Módulo | Identificadores vigentes |
|---|---|---|
| Identidad y perfil | Identidad y sesión | `RF-001`, `RF-002`, `RF-003`, `RF-004`, `RF-004B`, `RF-004C`, `RF-004D`, `RF-004E`, `RF-004F` |
| Identidad y perfil | Perfil, CV y catálogo | `RF-005`, `RF-006`, `RF-006B`, `RF-007`, `RF-007B` |
| Comunidad y comunicación | Muro y multimedia | `RF-008`, `RF-009`, `RF-010`, `RF-011`, `RF-012`, `RF-013`, `RF-013B`, `RF-013C` |
| Comunidad y comunicación | Mensajería y notificaciones | `RF-014`, `RF-015`, `RF-016`, `RF-016B`, `RF-016C` |
| Gestión académica | Académico | `RF-020`, `RF-021`, `RF-022`, `RF-023`, `RF-024`, `RF-025`, `RF-026`, `RF-027` |
| Empleabilidad | Bolsa de Trabajo y B2B | `RF-028`, `RF-029`, `RF-030`, `RF-031`, `RF-031B`, `RF-032`, `RF-033`, `RF-034`, `RF-034B` |
| Gobernanza | Administración y moderación | `RF-017`, `RF-018`, `RF-019`, `RF-019B` |

*Nota.* Los identificadores corresponden al catálogo de requerimientos funcionales del proyecto.

#### Reglas de negocio transversales

La Tabla 2 reúne las doce reglas de negocio transversales exigidas en el servidor.

**Tabla 2**

*Síntesis de las doce reglas de negocio transversales exigidas en el servidor de OneITB*

| Regla | ID técnico | Regla resumida |
|---|---|---|
| `RN-01` | `BR-001` | Seis roles canónicos. `User` permanece como valor heredado. |
| `RN-02` | `BR-002` | Ningún flujo público crea Administrador, Moderador o Empleador. |
| `RN-03` | `BR-003` | El servidor normaliza el correo y los nombres antes de guardar. |
| `RN-04` | `BR-004` | Visibilidad social y académica por intersección de carreras, salvo alcance global explícito. |
| `RN-05` | `BR-005` | El perfil privado conserva la identidad básica y enmascara datos sensibles en el servidor. |
| `RN-06` | `BR-006` | Publicaciones y comentarios usan baja lógica y moderación reversible. |
| `RN-07` | `BR-007` | Cada `SocialAttachment` pertenece a un `Inquiry` o a un `Comment`, de forma excluyente. |
| `RN-08` | `BR-008` | Claves foráneas explícitas y `DeleteBehavior.Restrict`, salvo excepción documentada. |
| `RN-09` | `BR-009` | Se omiten las notificaciones al propio actor y solo se cuentan las pendientes de lectura. |
| `RN-10` | `BR-010` | La sesión autenticada determina el actor y el rol. |
| `RN-11` | `BR-011` | Secretos y credenciales de un uso quedan fuera de los registros y del control de versiones. |
| `RN-12` | `BR-012` | Fechas operativas en UTC y localización exclusiva de presentación. |

*Nota.* Los códigos `RN` remiten a los identificadores `BR` del catálogo técnico. Los servicios .NET 8 y las restricciones de SQL Server aplican las reglas según corresponda.

### 2.3 Requerimientos No Funcionales

La Tabla 3 resume los requerimientos no funcionales y el criterio técnico aplicado en cada categoría.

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

El modelo UML distribuye los seis roles en cinco diagramas independientes. Hay una vista para cada actor académico (Estudiante, Profesor y Egresado), una para Empleador y una vista operativa que distingue Administrador de Moderador. Esta distribución evita cruces de líneas entre acciones compartidas y permite leer en A4 dónde empieza y termina la responsabilidad de cada actor (Figuras 3 a 7).

Las vistas académicas separan la participación en la cursada de la carga docente de recursos y calificaciones. La vista empresarial delimita la publicación de ofertas y el seguimiento de las candidaturas propias. En la vista operativa, moderar contenido y administrar cuentas o catálogos son atribuciones diferenciadas.

Cada asociación entre actor y caso de uso se corresponde con un permiso que el servidor evalúa al ejecutar la operación. Además del rol autenticado, según el caso se comprueba el vínculo con la carrera, la asignación docente a la comisión o la titularidad de una oferta. La interfaz refleja esos permisos y la API GraphQL aplica la decisión de acceso.

<!-- FIGURE_SLOT:cu-estudiante -->

<!-- FIGURE_SLOT:cu-profesor -->

<!-- FIGURE_SLOT:cu-egresado -->

<!-- FIGURE_SLOT:cu-administracion -->

<!-- FIGURE_SLOT:cu-empleador -->

[PAGE_BREAK]

La descomposición por actor abarca de manera íntegra las responsabilidades funcionales del sistema: la Figura 3 presenta el recorrido del `Estudiante` (onboarding de carrera única, muro por materias, recursos, seguimiento de progreso, chat en tiempo real, CV ATS y postulaciones); la Figura 4 detalla al `Profesor` acotado a sus carreras asignadas; la Figura 5 representa al `Egresado`; la Figura 6 diferencia las tareas de convivencia del `Moderador` frente al gobierno integral, aprobaciones B2B y auditoría del `Administrador`; y la Figura 7 delimita los casos de uso del `Empleador` aprobado institucionalmente.

[PAGE_BREAK]

### 3.2 Diagramas de Secuencia (Interacción de Usuario)

Las Figuras 8 y 9 ordenan las interacciones entre el usuario, React/Apollo, la API GraphQL y SQL Server, con Microsoft Entra ID para el acceso institucional. La Figura 8 muestra el registro reservado a estudiantes con correo `@itbeltran.com.ar` y una única carrera activa. El servidor limita la frecuencia de solicitudes, evita revelar si la cuenta existe y guarda la contraseña como hash BCrypt. Tras el registro, el cliente dirige al formulario de acceso sin recibir un JWT.

<!-- FIGURE_SLOT:sec-registro -->

<!-- FIGURE_SLOT:sec-login -->

La Figura 9 contrasta el inicio de sesión local con el flujo institucional Microsoft 365 (OAuth 2.0 Authorization Code + PKCE). Ambos caminos convergen en la emisión del mismo JWT local. El callback de Entra no contiene botones de acceso y aplica una barrera idempotente que impide reintentos duplicados ante rerenders. El token externo solo valida y vincula la identidad (emisor, firma RS256, audiencia, vigencia, tenant, objeto, scope y dominio institucional); nunca se persiste ni autoriza otras operaciones GraphQL. Password local y Magic Link de empleadores permanecen como flujos independientes.

[PAGE_BREAK]

### 3.3 Modelo de Dominio (DER — 39 Entidades)

`API Graphql/Data/OneItbContext.cs` y `OneItbContextModelSnapshot.cs` definen el modelo relacional de Entity Framework Core 8.0.6: **39 entidades (`DbSet`) en 39 tablas `dbo`, 67 claves foráneas y 38 migraciones** sin deriva. Todas las claves foráneas se configuran de forma explícita con `DeleteBehavior.Restrict`, salvo la relación uno a uno `Users.Id → Accounts.Id` que utiliza `Cascade` según `BR-008`. Como un único diagrama con 39 tablas y 67 relaciones resultaría demasiado denso para leerse en una hoja A4 impresa, las Figuras 10 a 12 dividen el mismo modelo en tres vistas equilibradas de 13 entidades por subdominio, reduciendo cruces de líneas y manteniendo legibles los nombres de tablas, claves y cardinalidades Crow's Foot:

- **Vista 1/3 — Identidad, Seguridad, CV ATS y Bolsa de Empleo B2B (Figura 10):** concentra `Users`, `Accounts`, `MagicLinks`, `EmployerRequests`, `EmployerOnboardingOutboxMessages`, `JobOffers`, `JobApplications`, `JobApplicationCvs` (instantánea estructurada del CV por postulación) y las cinco tablas relacionales del currículum (`UserCvExperiences`, `UserCvEducations`, `UserCvProjects`, `UserCvSkills` y `UserCvLanguages`). `Accounts` comparte clave primaria con `Users`, soporta contraseña BCrypt o identidad externa Microsoft Entra sin persistir tokens externos, y `JobApplications` impone unicidad sobre el par oferta–postulante.
- **Vista 2/3 — Comunidad Social, Mensajería Privada, Moderación y Notificaciones (Figura 11):** agrupa `Inquiries`, `Comments` (auto-referencia hasta dos niveles), `SocialAttachments` (con restricción de exclusividad mutua XOR entre publicación y comentario, `BR-007`), `PrivateUploads`, `Reactions`, `CommentReactions`, `CommunityReports` (con clave foránea compuesta `(CommentId, InquiryId)`), `UserInteractions`, `Messages`, `MessageAttachments`, `Notifications`, `NotificationPreferences` y `ModerationAudits`. Publicaciones y comentarios aplican baja lógica y ocultamiento reversible con trazabilidad completa.
- **Vista 3/3 — Catálogo Académico, Comisiones, Regularidad y Auditoría (Figura 12):** modela `Careers`, `UserCareers`, `Subjects`, `SubjectPrerequisites`, `AcademicResources`, `AcademicProgress`, las seis entidades de gestión de cursadas y regularidad (`CourseSections`, `SectionInstructors`, `SectionEnrollments`, `SectionGrades`, `EnrollmentStandings` y `RegularStudentCertificates`) y la bitácora transversal `AuditLogs`, con correspondencia exacta 1:1 respecto del código Entity Framework Core.

<!-- FIGURE_SLOT:der-07a -->

<!-- FIGURE_SLOT:der-07b -->

<!-- FIGURE_SLOT:der-07c -->

### 3.4 Diagrama de Clases del Dominio

La Figura 13 complementa el DER con una vista de las clases principales y sus relaciones de composición y navegación. El modelo de 39 entidades se puede leer en cuatro grupos. El núcleo identitario reúne cuentas y perfiles, la comunidad vincula publicaciones y conversaciones, el catálogo académico relaciona carreras y materias con la cursada, y empleabilidad reúne ofertas, postulaciones y sus CV asociados. La auditoría registra operaciones relevantes en esos grupos.

Las entidades representan el estado y las asociaciones del dominio. Los servicios de negocio aplican las validaciones y los permisos que dependen de un recorrido, como comprobar la pertenencia a una carrera o actualizar el estado de una postulación. Los resolvers GraphQL reciben la operación, delegan en el servicio correspondiente y exponen la respuesta conforme al esquema.

Las relaciones siguen criterios de integridad que también se reflejan en el modelo relacional.

- **Claves declaradas.** Las claves foráneas son explícitas y el mapeo evita las *shadow properties* de EF Core. `DeleteBehavior.Restrict` protege las relaciones de dominio, con la excepción entre cuenta y usuario documentada en la sección 3.3.
- **Baja lógica y moderación.** Publicaciones y comentarios conservan su historial mediante `IsActive`. El ocultamiento de moderación mantiene un estado separado y un registro auditable para poder restaurar el contenido.
- **Vínculos independientes.** `UserCareer` representa la pertenencia académica fuera de `User`. En empleabilidad, el alta empresarial pasa por una solicitud aprobada y `JobOffer.EmployerId` identifica al titular de cada oferta.

<!-- FIGURE_SLOT:clases-dominio -->

### 3.5 Interfaces de Usuario

Las Figuras 14 a 24 documentan las pantallas implementadas en **Clean Tech** y el ejemplo impreso del currículum optimizado para ATS. La Figura 25 compara los dos temas de la página de inicio pública.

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

El modo claro **Clean Tech** y el modo oscuro **Tech Noir** usan fondos pizarra y neutros matizados, con contraste tipográfico ajustado al criterio WCAG AA. La Figura 25 compara el mismo inicio público en ambas paletas. La transición de 1300 ms se desactiva al imprimir o si el usuario prefiere reducir el movimiento.

El encabezado conserva el isotipo en ambos temas, indica la ruta activa y ajusta la navegación al ancho disponible. Las superficies institucionales usan la variante del logotipo que corresponde a cada tema. La tipografía del sistema y los íconos de Font Awesome 6.7.2 se cargan localmente. Ante un error de interfaz, el Error Boundary global (React Team, s. f.) ofrece un estado de recuperación.

<!-- FIGURE_SLOT:mockup-11 -->

---

## 4. ARQUITECTURA

### 4.1 Diagrama de Componentes

React 18 presenta la interfaz y la API ASP.NET Core 8 concentra las reglas de negocio y la autorización (Seth, 2023; Figura 26). Apollo Client 3.7 administra la caché normalizada, envía consultas y mutaciones a `/graphql` por HTTP y mantiene las suscripciones en tiempo real por WebSocket. Los archivos binarios se envían por `POST /api/upload` autenticado y sus metadatos se asocian mediante contratos GraphQL.

<!-- FIGURE_SLOT:arq-componentes -->

La Figura 26 recorre el camino de una solicitud desde el cliente web (`React 18`, `Tailwind CSS 4`, `Vite 8`, `Apollo Client 3.7` y `AuthContext` con MSAL PKCE), a través de `NGINX` o el proxy local de `Vite`, hasta la API `.NET 8`. Allí, `Hot Chocolate 14.2.0` procesa las operaciones GraphQL, `UploadController` recibe cargas binarias y los servicios de dominio aplican las reglas y permisos antes de persistir mediante `Entity Framework Core 8.0.6` (`39 DbSet`s) en `SQL Server 2022`. Según el entorno, la API también integra `Redis 7`, el proveedor de almacenamiento (`Local` o `Cloudinary`), `SMTP` y el adaptador `SIU` simulado.

### 4.2 Diagrama de Despliegue

La Figura 27 muestra la plantilla de despliegue con imágenes multietapa y una red interna de Docker Compose. NGINX sirve el frontend y reenvía `/graphql`, WebSocket y `/api/upload` a la API; la terminación HTTPS/WSS se configura en el entorno de destino delante de NGINX. La API se conecta a SQL Server 2022 y Redis 7 dentro de la red interna, los volúmenes conservan los datos y las credenciales se inyectan por configuración externa. GitHub Actions automatiza los controles de integración continua (GitHub, s. f.).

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
| Archivos | `FileStorage:Provider=Local`, directorio de ejecución `wwwroot/uploads` | `FileStorage:Provider=Cloudinary`; falla cerrado si falta configuración |
| Correo | Archivos `.eml` generados localmente o Mailpit | SMTP obligatorio con host, puerto y credenciales |
| Identidad externa | Microsoft Entra ID (PKCE) condicional | Microsoft Entra ID con tenant, emisor y audiencia validados |
| Secretos | `dotnet user-secrets` | Variables de entorno / secret manager fuera de Git |

*Nota.* En perfil productivo, la ausencia de credenciales SMTP o Cloudinary impide iniciar con valores inseguros (*fail-closed*).

---

## 5. GESTIÓN Y PRUEBAS

En 2023 se relevaron los requerimientos del instituto y se preparó un primer prototipo siguiendo una organización secuencial de análisis y diseño (Royce, 1970). Tras una pausa, el equipo retomó la construcción en 2026 con ciclos iterativos inspirados en Scrum, definiendo objetivos acotados y pruebas en cada incremento (Schwaber y Sutherland, 2020). Esta combinación de planificación inicial, desarrollo iterativo y cierre formal responde a un enfoque **Water-Scrum-Fall** (West et al., 2011).

### 5.1 Calendarización del proyecto

El diagrama de Gantt de la Figura 28 muestra cuatro etapas del trabajo de 2026, desde la revisión de requerimientos hasta el endurecimiento de seguridad, las pruebas y la documentación de entrega.

<!-- FIGURE_SLOT:gantt -->

Las barras de la Figura 28 se superponen porque backend, frontend y seguridad avanzaron en paralelo. En el tramo final se amplió la regresión automatizada, se ejecutaron las pruebas de concurrencia sobre SQL Server 2022 y se recorrieron los seis roles antes de preparar el material de defensa.

### 5.2 Síntesis de Gestión Detallada (Referencia al Anexo 7.10)

El Anexo 7.10 reúne el cronograma general (Figura 29), el calendario de referencia de un sprint de dos semanas (Figura 30) y la red PERT con la ruta crítica de cierre (Figura 31). Las Tablas 5 y 6 resumen la cadencia metodológica y la secuencia de cierre técnico-documental.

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

*Nota.* Modelo de cadencia adaptado de Schwaber y Sutherland (2020); se representa gráficamente en la Figura 30 (Anexo 7.10).

[PAGE_BREAK]

**Tabla 6**

*Secuencia de etapas y ruta crítica del cierre técnico-documental*

| Etapa | Actividad principal | Prerrequisito | En ruta crítica | Estado |
|---|---|---|:---:|---|
| **A** | Recorrido funcional integral de los seis roles y congelamiento de línea base | Núcleo funcional completo | Sí | **Completado** (6/6 roles verificados) |
| **B** | Reconciliación de métricas, tablas técnicas e infografía institucional (300 DPI) | Línea base técnica | Paralelo | **Completado** |
| **C** | Modelado DER de 39 entidades, diagramas UML y gráficos de gestión | Línea base técnica | Paralelo | **Completado** |
| **D** | Capturas reales de interfaz en Clean Tech y ejemplo impreso de CV ATS A4 | Etapa A | Sí | **Completado** |
| **E** | Maquetación APA 7 y exportación de la memoria a DOCX y PDF | Etapas B, C y D | Sí | **Completado** |
| **F** | Revisión visual íntegra página por página de la memoria técnica | Etapa E | Sí | **Completado** |
| **G** | Preparación del material de defensa (14 láminas), guion oral y banco de preguntas | Etapa E | Paralelo | **Completado** |
| **H** | Empaquetado final, impresión a color y respaldo digital offline | Etapas F y G | Sí | **Pendiente de completar** |

*Nota.* Secuencia representada gráficamente en la Red PERT de la Figura 31 (Anexo 7.10).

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
| **Versión final integrada (`c629460`)** | **Privacidad GraphQL, cargas binarias, B2B/Outbox y módulo académico** | **`417/417`** | **`420/420` (`72` suites)** | **`11/11` sobre SQL Server 2022** | **837/837 core + 11/11 SQL** |

*Nota.* El modelo relacional EF Core (`39` entidades, `67` claves foráneas y `38` migraciones) se mantiene sin deriva. Las 21 pruebas adicionales de backend verifican autorización GraphQL, suscripciones, alcance docente, regularidad y procesamiento Outbox; las 11 pruebas de concurrencia se ejecutan de forma separada directamente contra SQL Server 2022.

[PAGE_BREAK]

La Tabla 8 resume los controles técnicos, de persistencia y de ejecución verificados sobre el entorno integrado.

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
| Correo SMTP local | Mensajes de prueba revisados en Mailpit y en archivos `.eml` locales. |
| Base demo e integridad | Backup verificado, migraciones canónicas, sembrado doble idempotente y cero violaciones relacionales. |
| Microsoft Entra ID | El 4 de agosto de 2026 una cuenta institucional completó el acceso, la selección de carrera y el ingreso al muro; `PR-04` sigue pendiente para cancelación, errores, cierre de sesión y segunda cuenta. |

*Nota.* Todos los controles de compilación, persistencia, tiempo real y navegación por roles fueron ejecutados sobre el entorno integrado del proyecto.

**Comandos canónicos de verificación**

Antes de ejecutar `dotnet test` con `--no-restore`, es necesario restaurar el proyecto de pruebas (o ejecutar una primera compilación sin esa bandera). Para correr la batería separada `GOB12SqlConcurrency` contra SQL Server 2022, se deben habilitar las variables `ONEITB_RUN_GOB12_SQL` y la cadena de conexión segura `ONEITB_GOB12_SQL_ADMIN` según se detalla en `docs/audit/RUNBOOK_DEV.md`.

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

Los controles propios de la aplicación (registro público exclusivo para estudiantes `@itbeltran.com.ar` con anti-enumeración y rate limiting, alcance docente acotado por carrera y enmascaramiento de perfiles privados en servidor) se encuentran implementados y cubiertos por pruebas automatizadas. La puesta en producción institucional requiere resolver las siguientes brechas y completar las pruebas de aceptación en destino:

- **`GAP-FILE-01`:** la entrega estática por `/uploads/{file}` carece de autorización por objeto. Para un piloto abierto queda pendiente la entrega privada con autorización por recurso o URL firmada. Los adjuntos privados del chat ya utilizan un endpoint autenticado.
- **`GAP-INFRA-01`:** la plantilla admite una conexión SQL configurada externamente; queda pendiente validar el certificado y la conexión TLS en el servidor de destino.
- **`GAP-OPS-01`:** la API dispone de logs estructurados, identificadores de correlación y sondas de salud; queda pendiente aceptar la plataforma central de observabilidad y alertas.
- **`PR-01`, `PR-02`, `PR-03`:** quedan pendientes la prueba de SMTP institucional, la de Redis administrado y la validación de Cloudinary con carga, baja y entrega privada.
- **`PR-04`:** el acceso con una cuenta institucional llegó al muro; quedan pendientes cancelación, manejo de errores, cierre de sesión y aislamiento con una segunda cuenta.
- **`PR-05`:** el benchmark BCrypt fue verificado en el equipo de defensa y corresponde repetirlo si cambia el hardware de destino.
- **`PR-06`, `PR-07`:** quedan pendientes las alertas y política ante fallos persistentes de E/S, junto con la aceptación de un proveedor de antivirus o CDR para archivos subidos.

**Síntesis de verificación y preparación de la entrega**

- Compilación limpia en modo Release para backend (.NET 8) y bundle productivo para frontend (React 18 / Vite 8), con análisis estático (`oxlint`) en cero errores y cero advertencias.
- En el corte `c629460` aprobaron `837/837` pruebas de regresión (`417` xUnit y `420` Vitest en `72` suites) y, por separado en el mismo corte, `11/11` pruebas de concurrencia sobre SQL Server 2022. La validación integrada incluyó también pruebas HTTP contra Kestrel y SQL Server 2022.
- Validación en vivo de los seis roles institucionales (`Estudiante`, `Profesor`, `Egresado`, `Empleador`, `Moderador` y `Administrador`), sesiones simultáneas por WebSocket y base de demostración reproducible desde las 38 migraciones canónicas.
- La entrega académica incluye esta memoria en APA 7 con 30 figuras, la presentación de 14 láminas y el Paquete Maestro de defensa.
- Antes de la defensa se verificará la base demo con `scripts/validate-demo-database.ps1` en el equipo de exposición, y se prepararán la copia impresa encuadernada a color y el respaldo digital offline en pendrive.

### 5.4 Integración de Dimensiones de Cierre

La Tabla 9 consolida el estado de cierre de las dimensiones técnica, editorial, de presentación y de despliegue productivo externo.

**Tabla 9**

*Resumen consolidado de cierre técnico, editorial, de presentación y de despliegue productivo*

| Dimensión | Alcance incluido | Criterio de validación | Estado |
|---|---|---|---|
| **Cierre técnico** | Backend .NET 8, Frontend React 18, modelo EF Core (39 entidades / 38 migraciones) y seguridad (`c629460`) | Builds Release limpios, `837/837` pruebas core, `11/11` pruebas de concurrencia SQL, humo HTTP y QA de los 6 roles | **Verificado** |
| **Cierre editorial** | Memoria APA 7, 30 figuras, presentación de 14 láminas y Paquete Maestro | Revisión integral de paginación, coherencia entre figuras y texto, y verificación visual del PDF de imprenta | **Completado** |
| **Presentación presencial** | Copia impresa encuadernada a color, notebook con entorno local validado, adaptador HDMI y respaldo digital offline | Entorno autónomo operativo sin dependencia de Internet y ensayos cronometrados de 22–25 minutos | **Ensayos y logística pendientes de confirmación** |
| **Despliegue productivo externo** | SMTP institucional, Redis administrado, Cloudinary privado, tenant Entra ID completo y observabilidad central | Inyección de credenciales reales y pruebas de aceptación en infraestructura productiva de destino | **Aceptación en destino pendiente** |

*Nota.* La arquitectura contempla perfiles diferenciados entre ejecución local reproducible para la instancia académica y configuración *fail-closed* para despliegue productivo institucional.

---

## 6. MANUAL DE USUARIO

El manual de usuario está integrado en esta memoria. Las secciones siguientes describen los recorridos principales de la aplicación organizados por función y por rol.

### 6.1 Acceso y registro

1. Abrir la página principal de OneITB.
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

- El código fuente se entrega en el repositorio de distribución de OneITB. El documento `docs/project_docs/BRANCHING_STRUCTURE.md` describe su organización de ramas y cortes de versión.

### 7.2 Documentación técnica incluida en la entrega

La Tabla 10 enumera la documentación técnica y operativa incluida en el repositorio de entrega.

**Tabla 10**

*Documentación técnica y operativa incluida en la entrega de OneITB*

| Documento | Propósito |
|---|---|
| `README.md` | Presentación del proyecto, requisitos de entorno y puntos de entrada. |
| `docs/audit/RUNBOOK_DEV.md` | Instalación, configuración, validación y recuperación del entorno local. |
| `docs/project_docs/BRANCHING_STRUCTURE.md` | Ramas, versiones y cortes de entrega. |
| `docs/project_docs/architecture-and-design.md` | Componentes, modelo de datos, integraciones y brechas abiertas. |
| `docs/project_docs/scope-and-requirements.md` | Alcance, permisos, requerimientos y exclusiones. |

*Nota.* En caso de discrepancia entre documentos, prevalece el código ejecutable, el modelo EF Core y la evidencia verificada sobre el commit correspondiente.

### 7.3 Estructura principal del repositorio

```text
OneITB/
|-- README.md                     # Presentación del proyecto y puntos de entrada
|-- API Graphql/
|   |-- Data/                     # DbContext, migraciones y seeding
|   |-- Entities/                 # Entidades de dominio
|   |-- Services/                 # Reglas de negocio y adaptadores
|   |-- OneITB/                   # API .NET, GraphQL, REST y configuración
|   `-- Tests/Services.Tests/     # Pruebas xUnit e integración GraphQL
|-- FrontEnd/OneItb-FE/           # React, Apollo, Vite y Tailwind
|-- docs/
|   |-- audit/                    # Runbook de desarrollo local
|   `-- project_docs/             # Ramas, arquitectura y requerimientos
|-- scripts/                      # Scripts de instalación, validación y operación
|-- docker-compose.yml            # SQL Server para desarrollo local
|-- docker-compose.acceptance.yml # Redis y Mailpit para ensayos locales
|-- docker-compose.prod.yml       # Orquestación productiva
`-- .github/workflows/            # Controles de integración continua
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

Para cada cambio relevante, el equipo revisó su impacto en el modelo de datos, el contrato GraphQL y la caché del cliente. La comprobación combinó compilación de backend y frontend, pruebas proporcionales al riesgo, control de migraciones sin deriva y validación del flujo en ejecución. El documento `docs/audit/RUNBOOK_DEV.md` reúne los pasos para repetir esos controles.

### 7.7 Glosario

La Tabla 11 define los términos técnicos y siglas utilizados a lo largo de la memoria.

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

*Nota.* Los términos se definen en función de su uso efectivo dentro de la arquitectura OneITB.

### 7.8 Síntesis de calidad y alcance de la versión entregada

OneITB se entrega como versión candidata académica. Los **117/117 ítems** contabilizados están implementados (`46` con verificación runtime registrada y `71` como implementados). El corte `c629460` aprobó **837/837 pruebas** de regresión (`417` xUnit y `420` Vitest en `72` suites) y **11/11** pruebas de concurrencia sobre SQL Server 2022 por separado. Además, se recorrieron los seis roles y se comprobó la mensajería en tiempo real entre sesiones aisladas.

La demostración utiliza SQL Server 2022 en Docker, almacenamiento local, correo de prueba y un adaptador SIU simulado, de modo que los flujos locales pueden mostrarse de forma estable con el entorno preparado. Las brechas abiertas y la aceptación de proveedores externos para despliegue productivo se detallan en la sección 5.3.

### 7.9 Modalidad de presentación y equipamiento para la defensa

La exposición está prevista para la mesa del 11 de diciembre de 2026, de 18:00 a 22:00. El guion base dura de 22 a 25 minutos dentro del tiempo asignado de 20 a 30 minutos, e incluye una demostración en vivo y preguntas técnicas del tribunal.

El equipamiento y material previstos para la defensa comprenden:

1. Copia impresa a color de esta memoria técnica, debidamente anillada o encuadernada.
2. Presentación visual de apoyo en formato PowerPoint y PDF.
3. Notebook propia con OneITB instalado, configurado y verificado junto con su cargador.
4. Adaptador HDMI compatible con el equipo de exposición como resguardo adicional.
5. Pendrive de contingencia con una copia identificable del código, la memoria, la presentación y el instalador offline.
6. Equipo institucional disponible en sede como alternativa operativa, sujeto a confirmación al llegar al aula.

### 7.10 Gestión del proyecto

Este anexo reúne el cronograma general, un calendario de sprint de referencia y las dependencias de cierre del proyecto.

<!-- FIGURE_SLOT:macro-2023-2026 -->

<!-- FIGURE_SLOT:scrum-2w -->

<!-- FIGURE_SLOT:pert-critica -->

**Control de calidad y revisión del código**

El equipo condujo el relevamiento institucional, el diseño del modelo de datos, la arquitectura y el desarrollo de OneITB. En el cierre revisó permisos en GraphQL, privacidad de perfiles, validación de archivos y consistencia de sesión. Validó los cambios mediante compilación Release, análisis estático, regresiones en xUnit y Vitest y pruebas de concurrencia en SQL Server 2022.

---

## 8. REFERENCIAS BIBLIOGRÁFICAS

La selección, el orden y la presentación de las referencias siguen el estilo bibliográfico de la séptima edición de las normas APA. Se priorizaron especificaciones técnicas normativas, publicaciones originales y documentación oficial de cada tecnología utilizada en OneITB.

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
