# Simulacro de Tribunal Técnico — Explicado desde Cero (`DF-08`)

> **Propósito de este material:** Entrenar la defensa oral de **OneITB23** (Práctica Profesionalizante III · ISFT N.º 197) frente a **10 preguntas difíciles nuevas** que NO se repiten en las 20 preguntas del `Paquete Maestro`.
>
> **Cómo usarlo:** Para cada pregunta tenés:
> 1. **La pregunta del jurado** (formulada en tono exigente por `Pool A · 6.2 Astra` sobre el código real).
> 2. **Explicación como para alguien que NO sabe absolutamente nada de desarrollo** (analogías de la vida diaria para entender el concepto al 100 % y nunca memorizar de memoria).
> 3. **Qué responder en voz alta en la mesa (45–60 segundos)** (preciso, seguro y honesto).
> 4. **Dónde abrir y mostrar la prueba en vivo** (archivo, línea exacta y nombre exacto del test que lo demuestra).
> 5. **Trampa a evitar** (qué NO decir para no abrir flancos).

---

## Pregunta 1 — Privacidad en GraphQL, Filtros y DataLoader

### 1.1 Pregunta del jurado
> *«Si ocultaron el correo electrónico en la respuesta de GraphQL, ¿todavía podría alguien deducirlo filtrando ofertas laborales? ¿Y cómo logran que el Administrador sí vea el correo cuando `[UseProjection]` optimiza la consulta?»*

### 1.2 Explicación como para alguien que NO sabe nada de programación
Imaginá una oficina con un archivador lleno de fichas de personas:
- **Ocultar la respuesta** es como entregar fotocopias de las fichas pero con el renglón del correo tachado con fibrón negro. Nadie lee el correo en la hoja.
- **El truco del filtro (oráculo relacional)** es como decirle al empleado: *"No hace falta que me muestres el correo, pero traeme solo las ofertas cuyo empleador tenga un correo que empiece con la letra A"*. Si te trae una oferta, ¡ya adivinaste la primera letra sin leerla! Después preguntás por "Ab", "Ac", y reconstruís el correo completo. Por eso pusimos una **lista cerrada de filtros permitidos** (`JobOfferFilter`): solo te deja filtrar por título, empresa, ubicación o fecha — jamás por datos del empleador o de los postulantes.
- **Lista blanca explícita (`BindFieldsExplicitly`)** significa que en vez de decir *"mostrá todo menos estas 3 cosas"* (donde si mañana agregás un campo nuevo te olvidás y se filtra), decimos *"mostrá ÚNICAMENTE estos campos aprobados"*.
- **El problema de la optimización (`[UseProjection]`) y el DataLoader:** Para ahorrar tiempo, el servidor solo busca en la base de datos los cajones que le pediste. Si el Administrador pide el correo por un atajo directo (`users { email }`), el cajón principal de la cuenta puede no haberse abierto. Ahí entra el **DataLoader**: es como un asistente que primero pregunta *"¿sos el dueño o el Administrador?"*; si no lo sos, te responde vacío sin moverse; si SÍ lo sos, junta todos los pedidos de la lista y hace **un solo viaje** al archivo en vez de hacer 50 viajes separados.

### 1.3 Respuesta para decir en la mesa (45–60 seg)
> «Ocultar un campo en la salida no alcanza si alguien puede inferirlo filtrando por relaciones. Por eso en el cierre aplicamos tres capas juntas en `GraphQlTypeConfiguration.cs`: primero, `BindFieldsExplicitly()` en `User` y `Account` para que nunca se publique por accidente una navegación sensible como mensajes o notificaciones; segundo, registramos `JobOfferFilter` y `JobOfferSort` explícitamente en `jobOffers` y `myJobOffers`, limitando los filtros a campos propios de la oferta y rechazando oráculos sobre `employer` o `applications`; y tercero, en `User.email` primero validamos que el actor sea propietario o `Administrador`, y si la proyección EF no cargó `Account`, el `UserEmailByIdDataLoader` resuelve todos los correos autorizados en un único batch `AsNoTracking`. Además, los contadores de reportes (`totalReportsReceived` y `reportCount`) devuelven `0` a cualquier usuario que no sea `Administrador` o `Moderador`.»

### 1.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs` (líneas `26–27` filtros, `93` `BindFieldsExplicitly`, `132–149` `User.email` + `UserEmailByIdDataLoader`, `216–228` `totalReportsReceived`, `291–297` `Subject.AcademicResources` excluido).
  - `API Graphql/OneITB/GraphQL/JobOfferFilters.cs` (líneas `8–40`).
  - `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs` (líneas `7–36`, `UserEmailByIdDataLoader`).
- **Tests exactos (`API Graphql/Tests/Services.Tests/GraphQL/UserGraphQlPrivacyHardeningTests.cs`):**
  - `UserAndAccountSchema_ExcludesSensitiveNavigationsAndLockoutFields`
  - `JobOffers_RejectsRelationalFilterOracleOnEmployerAndApplications_AndAllowsWhitelistedFilters`
  - `UsersProjectedQuery_ResolvesSyntheticEmail_WhenAccountSelectedWithoutEmail_Obs02`
  - `ModerationReportCounters_AreMaskedToZeroForStudents_AndVisibleForModeratorAndAdmin`

### 1.5 Trampa a evitar
- **NO decir** que ocultar el campo en la respuesta protege los filtros, ni que el DataLoader "autoriza" (la autorización corre **antes** de invocar al DataLoader). Tampoco digas que un `0` en `totalReportsReceived` significa que el usuario no tiene denuncias: significa que el campo está oculto para quien no modera.

---

## Pregunta 2 — Adjuntos Privados HTTP 206 vs Brecha Abierta `GAP-FILE-01`

### 2.1 Pregunta del jurado
> *«Su descarga de adjuntos de chat devuelve correctamente HTTP 206 para el participante autorizado, pero ¿qué pasa si esos mismos bytes también quedan expuestos en `/uploads/{file}`?»*

### 2.2 Explicación como para alguien que NO sabe nada de programación
Pensá en un edificio con dos puertas:
- **La puerta blindada (`/api/message-attachments/{attachmentId}`)** es para los archivos privados del chat. Tiene un guardia que te pide el documento (JWT), revisa si sos el que mandó o recibió ese mensaje y recién ahí te entrega el archivo (incluso por partes si es un video o PDF grande — eso es el famoso **código 206**, como adelantar un video sin bajarlo entero). Y esos archivos privados se guardan en una **bóveda cerrada aparte** (`private_uploads/`), fuera de la carpeta pública.
- **La puerta sin guardia (`/uploads/{file}` — brecha `GAP-FILE-01`)** es donde están las imágenes públicas del muro y fotos de perfil. Si alguien adivina o recibe el enlace exacto de una foto del muro, el servidor se la da sin preguntar quién es.
- **La clave de la pregunta:** El guardia en la puerta blindada **NO** cierra la otra puerta. Por eso son dos cosas distintas: los adjuntos privados del chat SÍ están aislados en su bóveda propia, mientras que `/uploads/{file}` queda documentada honestamente como una brecha abierta (`GAP-FILE-01`) para resolver con almacenamiento privado/URLs firmadas antes de una salida a producción pública.

### 2.3 Respuesta para decir en la mesa (45–60 seg)
> «Exactamente: un código `206 Partial Content` solo demuestra transferencia por rangos, no exclusividad del archivo. Por eso separamos físicamente los adjuntos privados de chat: `UploadController` los escribe en `ContentRoot/private_uploads`, fuera de `wwwroot/uploads`, con nombre UUID sin ruta del cliente, y `MessageAttachmentsController` exige autenticación y valida que el solicitante sea emisor o receptor antes de abrir el archivo y habilitar rangos con `Cache-Control: private, no-store, no-cache`. Un tercero autenticado recibe `403 Forbidden`. Ahora bien, eso protege exclusivamente los adjuntos de chat: la carpeta estática `/uploads/{file}` del muro sigue servida por `UseStaticFiles` antes de autorización, y por honestidad técnica mantenemos abierta `GAP-FILE-01` hasta migrar a storage privado o URLs firmadas en producción.»

### 2.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/OneITB/Controllers/MessageAttachmentsController.cs` (línea `14` `[Authorize]`, líneas `47–49` control emisor/receptor -> `403`, líneas `53–65` apertura segura + `Cache-Control` + `enableRangeProcessing: true`).
  - `API Graphql/OneITB/Controllers/UploadController.cs` (líneas `153–216`, carpeta `private_uploads` fuera de `wwwroot` y limpieza si falla BD).
- **Tests exactos (`API Graphql/Tests/Services.Tests/Messaging/PrivateMessageAttachmentTests.cs`):**
  - `DownloadAttachment_ParticipantCanDownload_NonParticipantIsForbidden` (línea `223`)
  - `SendPrivateMessage_UploadOfAnotherUser_ThrowsArgumentException` (línea `80`)

### 2.5 Trampa a evitar
- **NO decir** que `HTTP 206` o `Cache-Control: no-store` resuelven `GAP-FILE-01`. Son controles complementarios; `/uploads/{file}` sigue siendo una brecha abierta documentada.

---

## Pregunta 3 — Magic Link B2B, Fragmento `#token`, Consumo Único y Outbox

### 3.1 Pregunta del jurado
> *«Si dos peticiones intentan canjear al mismo tiempo el mismo Magic Link de un empleador, o si el servidor se cae en el medio del envío del correo de bienvenida, ¿qué garantiza cada mecanismo y qué NO garantiza?»*

### 3.2 Explicación como para alguien que NO sabe nada de programación
Imaginá una entrada de cine digital de un solo uso que te mandan por mail:
- **Por qué el código va detrás de un `#` (`#token=...`):** Todo lo que va detrás del símbolo `#` en una dirección web se queda en tu navegador y **no viaja al servidor web ni queda guardado en los registros de los routers/proxies** cuando hacés clic. Ojo: si alguien te instala un virus en el navegador o mira tu historial local, igual podría verlo — no es magia contra todo, es una buena práctica para no dejar la llave en logs de red.
- **Cómo se evita que dos personas entren a la vez con la misma entrada (consumo atómico):** En vez de mirar *"¿está libre?"* y un segundo después marcarla *"usada"* (en ese segundo entrarían dos personas), le damos a la base de datos **una sola orden indivisible**: *"tachá esta entrada SOLO si todavía no está tachada y no venció, y decime cuántas tachaste"*. Si SQL Server responde `1`, te da acceso (JWT); al segundo que llegó milisegundos después le responde `0` y le cierra la puerta.
- **Qué hace el Outbox si se cae la luz al mandar el mail:** Cuando un Administrador aprueba una empresa, en la **misma caja cerrada** (transacción) crea el usuario y anota un papelito en una bandeja de salida (`Outbox`): *"pendiente mandar correo de bienvenida"*. Un proceso en segundo plano lee esa bandeja y reintenta si el servidor de correo falló o se cortó la luz. Lo que el Outbox garantiza es *"al menos un intento trazable hasta entregar o agotar reintentos"*, no telepatía: si el correo se envió justo un milisegundo antes de cortarse la luz, puede haber un reintento.

### 3.3 Respuesta para decir en la mesa (45–60 seg)
> «Separamos tres responsabilidades distintas. Primero, el token del Magic Link tiene 256 bits de entropía, solo persistimos su hash SHA-256 con 15 minutos de vigencia y viaja en el fragmento `#token` para no exponerse en logs HTTP/proxies (sabiendo que no reemplaza protección contra XSS ni historial local). Segundo, contra un canje simultáneo, en bases relacionales `EmployerAuthService` ejecuta un `ExecuteUpdateAsync` atómico condicionado a `!IsUsed && ExpiresAt > now`: solo la petición que afecta exactamente una fila recibe el JWT. Tercero, en la aprobación B2B, cuenta, solicitud y mensaje de `Outbox` se guardan juntos en una transacción `Serializable`; luego `EmployerOnboardingDeliveryProcessor` procesa con lease y reintentos acotados (y recupera leases vencidos agotados a estado `Failed`). Eso nos da entrega *at-least-once* resiliente a caídas, sin prometer *exactly-once* externo con un proveedor SMTP.»

### 3.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/Services/Auth/EmployerAuthService.cs` (línea `182` `ExecuteUpdateAsync` atómico, líneas `239–256` 32 bytes + SHA-256 + fragmento `#token`).
  - `API Graphql/OneITB/Infrastructure/EmployerOnboardingDeliveryProcessor.cs` (líneas `31–157`, lease, reintentos y recuperación terminal `A2-04`).
- **Tests exactos:**
  - `API Graphql/Tests/Services.Tests/Auth/EmployerAuthServiceTests.cs`: `LoginWithMagicLink_IssuesJwtAndConsumesLinkOnce` (línea `21`), `RequestMagicLink_DeliversCredentialAndPersistsOnlyItsDigest` (línea `82`).
  - `API Graphql/Tests/Services.Tests/EmployerOnboarding/EmployerOnboardingDeliveryProcessorTests.cs`: `ProcessNext_MarksRequestAndOutboxDelivered` (línea `14`), `ProcessNext_TransitionsExpiredLeaseWithExhaustedAttemptsToFailed_A204` (línea `61`).

### 3.5 Trampa a evitar
- **NO confundir** consumo único del link con envío de mail "exactamente una vez", ni presentar el fragmento `#` como defensa contra XSS.

---

## Pregunta 4 — Carrera Concurrente Real en Calificaciones (`RowVersion` + `GOB12`)

### 4.1 Pregunta del jurado
> *«Si una prueba unitaria rechaza guardar una nota sin enviar versión, ¿por qué eso todavía NO alcanza para demostrar que dos docentes editando a la vez no se pisan la nota en SQL Server?»*

### 4.2 Explicación como para alguien que NO sabe nada de programación
Imaginá dos docentes corrigiendo la misma planilla de papel al mismo tiempo:
- **La prueba secuencial** (en memoria, rápida) prueba que si un docente intenta tachar una nota sin decir *"yo estaba mirando la hoja versión 1"*, secretaría le rechaza el papel. Eso prueba la **regla de la ventanilla**, pero todavía no probó qué pasa si los dos docentes llegan al mostrador exactamente en el mismo segundo.
- **La carrera concurrente real (`GOB12` sobre SQL Server 2022)** hace el experimento real: pone a dos docentes en dos computadoras distintas, ambos leen la versión 1, los frenamos en una **barrera sincronizada** (`Barrier`) para que aprieten "Guardar" al unísono contra SQL Server real. SQL Server tiene un sello automático irrepetible (`RowVersion`) que cambia cada vez que alguien guarda. El primero que llega cambia el sello de `v1` a `v2`; al segundo, SQL Server le dice *"la fila ya no tiene sello `v1`, devolvé error de conflicto (`DbUpdateConcurrencyException`)"* y la nota del ganador queda intacta sin pisarse.

### 4.3 Respuesta para decir en la mesa (45–60 seg)
> «Porque una prueba en memoria solo valida la lógica del servicio en orden secuencial, no la carrera física del motor. En `SaveSectionGradeAsync`, toda actualización exige `ExpectedVersion` en Base64 y rechaza su omisión o desajuste; pero si dos docentes leen la misma versión `v1` antes de que ninguno guarde, el control real recae en la columna `RowVersion` de SQL Server configurada como token de concurrencia en EF Core. Por eso tenemos dos baterías separadas: en la regresión core probamos las reglas del servicio (`UpdatingExistingGradeWithoutExpectedVersionThrowsConcurrencyConflict`), y en la batería opt-in `GOB12SqlConcurrency` ejecutamos 11 pruebas reales contra SQL Server 2022 usando dos `DbContext` independientes y una barrera de sincronización (`SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter`) que demuestran que exactamente uno gana y el otro recibe conflicto sin pérdida silenciosa.»

### 4.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/Services/Academic/AcademicService.cs` (líneas `592–688`, `SaveSectionGradeAsync` + `ExpectedVersion`).
  - `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs` (líneas `348–366`, `SectionGrade.version` en Base64).
- **Tests exactos:**
  - Regresión core (`API Graphql/Tests/Services.Tests/Academic/AcademicSectionGradeTests.cs`): `SaveSectionGradeAsync_AC_A_UpdatingExistingGradeWithoutExpectedVersionThrowsConcurrencyConflict` (línea `203`) y `SaveSectionGradeAsync_AC_A_StaleVersionThrowsConcurrencyConflict` (línea `164`).
  - Concurrencia SQL Server 2022 (`API Graphql/Tests/Services.Tests/Hardening/Gob12/SectionGradeSqlRaceTests.cs`): `SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter` (línea `139`).

### 4.5 Trampa a evitar
- **NO mezclar** pruebas InMemory con pruebas reales de SQL Server, ni decir que las 11 pruebas `GOB12` están sumadas adentro del número core (siempre se reportan por separado: `837` core + `11/11` SQL).

---

## Pregunta 5 — Alcance del Profesor (`UserCareer` + Comisión) y Constancia de Regularidad

### 5.1 Pregunta del jurado
> *«Un Profesor pertenece a la carrera de Sistemas (`UserCareer`) y un alumno aprobó una materia, pero su regularidad venció o cambió de estado: ¿puede el profesor calificar cualquier comisión de la carrera, y esa materia aprobada le habilita la constancia de alumno regular?»*

### 5.2 Explicación como para alguien que NO sabe nada de programación
Acá hay dos confusiones muy comunes en la vida real que el sistema separa tajantemente:
1. **Ser profesor de la carrera ≠ poder poner notas en cualquier curso:** Que un profesor pertenezca al departamento de Análisis de Sistemas (`UserCareer`) no le da llave maestra para poner notas en las materias de otros colegas. Para leer el padrón (`sectionRoster`) o cargar una nota tiene que cumplir **las dos condiciones juntas**: estar asignado a esa comisión puntual (`SectionInstructor`) **Y** seguir perteneciendo hoy a la carrera de esa materia (`UserCareer`). Si le retiran la carrera, pierde el acceso al instante. Y un `Moderador` de la red social tampoco puede espiar el padrón de notas.
2. **Aprobar una materia ≠ ser alumno regular hoy:** Vos podés haber aprobado Base de Datos el año pasado, pero si este cuatrimestre no te reinscribiste o dejaste de ser regular, el instituto no puede darte un certificado de alumno regular vigente. La constancia mira únicamente el registro de acreditación institucional (`EnrollmentStanding`): que diga `"Regular"`, que la fecha de hoy esté dentro de la vigencia y que no haya sido revocada (tanto al emitirla como al volver a consultarla).

### 5.3 Respuesta para decir en la mesa (45–60 seg)
> «No en ninguno de los dos casos. Primero, para comisiones (`GetMyCourseSectionsAsync`, `GetSectionRosterPageAsync` y `SaveSectionGradeAsync`) aplicamos doble control: el profesor debe estar asignado específicamente a esa comisión en `SectionInstructor` y mantener su vínculo vigente con la carrera en `UserCareer` — incluso tras nuestra auditoría cerramos el caso de revocación de `UserCareer` y retiramos a `Moderador` del padrón académico. Segundo, aprobar una materia jamás genera ni renueva regularidad: tanto `IssueRegularStudentCertificateAsync` como `GetMyRegularStudentCertificateAsync` exigen un `EnrollmentStanding` propio de ese alumno y carrera, con estado `Regular`, dentro de su ventana `[ValidFromUtc, ValidUntilUtc]` y sin revocación. Además, en la demo aclaramos que esa acreditación es sintética hasta acordar el padrón real del instituto.»

### 5.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/Services/Academic/AcademicService.cs` (líneas `484–623` doble control `SectionInstructor` + `UserCareer` y exclusión de `Moderador`; líneas `728–815` validación de `EnrollmentStanding` en emisión y consulta).
- **Tests exactos (`API Graphql/Tests/Services.Tests/Academic/AcademicSectionGradeTests.cs`):**
  - `SaveSectionGradeAsync_AC_A_AssignedProfessorCannotGradeAnotherSection` (línea `34`)
  - `ProfessorWithRevokedUserCareer_IsDeniedSectionRosterAndGradeWrite_A301` (línea `375`)
  - `Moderator_IsDeniedSectionRosterRead_A302` (línea `415`)
  - `IssueRegularStudentCertificateAsync_AC_B_ExpiredOrRevokedStandingIsRejected` (línea `280`)
  - `GetMyRegularStudentCertificate_ReturnsNullWhenStandingStatusIsNoLongerRegular_A305` (línea `440`)

### 5.5 Trampa a evitar
- **NO afirmar** que `UserCareer` autoriza a calificar toda la carrera, ni que los datos de `EnrollmentStanding` de la demo provienen del SIU Guaraní real.

---

## Pregunta 6 — Borrado Lógico, `IgnoreQueryFilters()` y `DeleteBehavior.Restrict`

### 6.1 Pregunta del jurado
> *«Si en el muro aplican borrado lógico, ¿por qué sus DataLoaders de métricas usan `IgnoreQueryFilters()`? ¿Y qué aporta entonces `DeleteBehavior.Restrict` si no oculta publicaciones?»*

### 6.2 Explicación como para alguien que NO sabe nada de programación
Imaginá la biblioteca y el libro de actas del instituto:
- **Borrado lógico (`IsActive = false` / oculto por moderador):** En vez de arrancar una hoja del libro de actas y tirarla a la basura, le ponemos un sello rojo de *"Archivado / Oculto"*. En el muro normal la gente ya no la ve (eso lo hace el filtro automático de EF Core), pero el registro sigue ahí para auditoría o moderación.
- **`IgnoreQueryFilters()` en métricas:** Cuando el sistema calcula contadores históricos totales (por ejemplo, cuántos reportes recibió un usuario para que el Administrador evalúe si lo suspende), le dice a la base: *"para este conteo, mirá también los ítems que ya fueron ocultados, así el infractor no borra su historial ocultando posts"*. Por eso hay que decir honestamente que son métricas históricas, no solo publicaciones actualmente visibles.
- **`DeleteBehavior.Restrict`:** Es una regla distinta, puesta directamente en SQL Server: prohíbe el "efecto dominó" (borrado en cascada). Si alguien intenta borrar físicamente un usuario o una inscripción que tiene notas o auditorías colgadas, SQL Server frena la operación en seco para no destruir la historia académica del instituto.

### 6.3 Respuesta para decir en la mesa (45–60 seg)
> «Son mecanismos para problemas diferentes. El borrado lógico retira publicaciones o comentarios de las vistas normales mediante filtros globales, preservando trazabilidad para moderación. Los DataLoaders de métricas usan `IgnoreQueryFilters()` deliberadamente para reflejar conteos históricos acumulados —por ejemplo, para que un moderador vea el historial de reportes incluso si una publicación ya fue ocultada—, y restringimos los contadores de denuncias únicamente a `Administrador` y `Moderador`. `DeleteBehavior.Restrict`, en cambio, opera en las 67 claves foráneas de SQL Server para impedir borrados físicos en cascada que destruyan dependencias críticas como notas, inscripciones o auditoría.»

### 6.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs` (líneas `60`, `88`, `116`, `144`, `170`, `200`).
  - `API Graphql/Data/OneItbContext.cs` (configuración de las 67 FKs con `DeleteBehavior.Restrict`).
- **Tests exactos:**
  - `API Graphql/Tests/Services.Tests/GraphQL/UserGraphQlPrivacyHardeningTests.cs`: `ModerationReportCounters_AreMaskedToZeroForStudents_AndVisibleForModeratorAndAdmin` y `CommentReportCount_IsMaskedToZeroForStudents_AndVisibleForModeratorAndAdmin_Obs02`.

### 6.5 Trampa a evitar
- **NO decir** que el borrado lógico elimina físicamente los datos, ni que `DeleteBehavior.Restrict` oculta contenido en el feed.

---

## Pregunta 7 — Registro Público (`GAP-AUTH-01`) y Seguimiento Unilateral (`GAP-PRIV-01`)

### 7.1 Pregunta del jurado
> *«Si manipulo la petición de registro mandando `role: "Profesor"` y luego sigo unilateralmente a un alumno con perfil privado, ¿qué dos controles independientes en servidor me bloquean?»*

### 7.2 Explicación como para alguien que NO sabe nada de programación
Dos cerraduras independientes, pensadas para no confiar jamás en lo que dice la pantalla del navegador:
1. **Cerradura 1 — Registro público (`GAP-AUTH-01`):** Aunque alguien modifique la página web en su computadora y mande un formulario diciendo *"anotame como Profesor o Administrador"*, el servidor ignora ese pedido y solo permite alta pública como **`Estudiante`** con correo institucional `@itbeltran.com.ar`, con límite de intentos y mensajes genéricos para no revelar qué correos ya existen. Los demás roles se otorgan por canales controlados.
2. **Cerradura 2 — Seguir no es permiso (`GAP-PRIV-01`):** En una red social cualquiera puede apretar "Seguir" a otro usuario sin pedirle permiso. Antes existía el riesgo de que seguir a alguien abriera su perfil privado; hoy `Follow` **no otorga ningún permiso de lectura**. Si un perfil es privado, solo lo ven el propio dueño, el `Administrador` o el `Moderador`; y el correo electrónico ni siquiera se muestra en perfiles públicos a otros compañeros.

### 7.3 Respuesta para decir en la mesa (45–60 seg)
> «Dos barreras independientes en el backend, porque el frontend nunca es frontera de seguridad. Primero, `GAP-AUTH-01`: el registro público impone `Estudiante` en servidor con dominio institucional `@itbeltran.com.ar`, anti-enumeración y rate limiting; enviar otro rol desde el cliente es rechazado o ignorado por la política de registro. Segundo, `GAP-PRIV-01`: el seguimiento unilateral no forma parte del predicado de privacidad. En `GraphQlTypeConfiguration.CanViewProfileFields`, un perfil privado solo se expone a su dueño, `Administrador` o `Moderador`; y `CanViewAccountOrEmail` es aún más estricto —solo dueño o `Administrador`—, incluso cuando el perfil es público.»

### 7.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `API Graphql/OneITB/GraphQL/GraphQlTypeConfiguration.cs` (líneas `437–461`, `CanViewAccountOrEmail` y `CanViewProfileFields`).
- **Tests exactos:**
  - `API Graphql/Tests/Services.Tests/GraphQL/PublicProfilePrivacyGraphQLTests.cs`: `PublicProfile_MasksSensitiveFields_WhenViewerOnlyFollowsPrivateProfile` (línea `132`) y `QuerySchema_DoesNotExposeLegacyUnmaskedUserById` (línea `17`).
  - `API Graphql/Tests/Services.Tests/GraphQL/UserGraphQlPrivacyHardeningTests.cs`: `InquiriesPage_MasksPrivateAuthorEmailAccountAndProfileFields_ForPeerStudent` y `InquiriesPage_HidesEmailAccountAndMutedUntil_EvenWhenAuthorProfileIsPublic`.

### 7.5 Trampa a evitar
- **NO decir** que ocultar el desplegable de roles en React impide registrarse como Profesor, ni confundir "perfil público" con "email público".

---

## Pregunta 8 — Sesión Multi-Pestaña, `sessionEpoch` y Mensajes Rezagados

### 8.1 Pregunta del jurado
> *«Si la misma persona cierra sesión en una pestaña y vuelve a iniciar sesión con su misma cuenta mientras llega una respuesta atrasada de la sesión anterior, ¿por qué comparar el `userId` no alcanza?»*

### 8.2 Explicación como para alguien que NO sabe nada de programación
Imaginá que pedís una pizza por teléfono, te arrepentís, cancelás el pedido y media hora después hacés un pedido nuevo desde la misma casa:
- El repartidor mira la dirección (`userId`) y dice *"¡es la misma casa!"*, pero el pedido viejo **ya estaba cancelado**.
- En OneITB23, cada vez que iniciás sesión nace una **"época de sesión" (`sessionEpoch`)** nueva — como un número de boleto distinto cada vez que entrás.
- Cuando cerrás sesión en la Pestaña A, un canal interno del navegador (`BroadcastChannel`) le avisa al instante a la Pestaña B: se corta el cable de mensajes en vivo (WebSocket), se vacía la memoria caché de Apollo y sube el número de época. Si 2 segundos después llega por internet una respuesta atrasada de la época vieja (aunque sea del mismo usuario), el cliente ve que trae boleto viejo y **la descarta sin tocar la pantalla ni la caché**.

### 8.3 Respuesta para decir en la mesa (45–60 seg)
> «Porque identidad (`userId`) y vigencia de sesión son dimensiones distintas. Si una petición HTTP o un evento WebSocket nació antes de un logout, pertenece a una sesión terminada aunque vuelva a entrar la misma cuenta. Por eso `GraphqlProvider.js` envuelve Apollo Client con una época monotónica (`sessionEpoch`) sincronizada entre pestañas vía `BroadcastChannel`: al cerrar sesión o reemplazar cuenta, se cierran los transportes WebSocket, se purga el store de Apollo y se incrementa la época, de modo que cualquier respuesta rezagada con época anterior se descarta antes de escribir caché o estado UI.»

### 8.4 Dónde ir a buscar la prueba en vivo
- **Código:**
  - `FrontEnd/OneItb-FE/src/data/graphql/GraphqlProvider.js` (gestión de `sessionEpoch`, `BroadcastChannel` y cierre de transporte WS).
  - `FrontEnd/OneItb-FE/src/Components/chat/useChatSubscription.js`.
- **Tests exactos (`FrontEnd/OneItb-FE/src/context/sessionTabs.adversarial.test.jsx`):**
  - `MT-01: remote logout removes committed and optimistic data and terminates transport once` (línea `63`)
  - `MT-03: an old logout notification delivered after login B cannot delete B` (línea `102`)
  - `MT-04: a delayed frame from the old epoch never reaches the observer or cache of B` (línea `119`)

### 8.5 Trampa a evitar
- **NO decir** que cerrar el WebSocket cancela automáticamente todas las peticiones HTTP ya en vuelo, ni que coincidir el `userId` hace válida una respuesta anterior al logout.

---

## Pregunta 9 — Honestidad Técnica: Por qué los Tests Verdes NO Certifican Producción Pública

### 9.1 Pregunta del jurado
> *«Tienen más de 800 pruebas en verde, 11 pruebas de concurrencia SQL y cero drift en EF Core. ¿Entonces ya está listo para abrirlo mañana a todos los alumnos de internet?»*

### 9.2 Explicación como para alguien que NO sabe nada de programación
Imaginá que construís un auto de competición y pasa todas las pruebas de taller y pista cerrada con 10 puntos:
- Eso demuestra que el motor, los frenos y el chasis funcionan de maravilla (**Release Candidate académico**).
- Pero para salir a la autopista pública con pasajeros reales todavía necesitás **habilitaciones externas que no se prueban adentro del taller**: seguro real, VTV del servidor donde va a correr, casilla de correo oficial del instituto (no el buzón de prueba local), antivirus para los archivos que suba el público, un sistema de alertas 24/7 si se cae de madrugada, y que el instituto conecte su cuenta oficial real de Microsoft 365.
- Además, "cero drift" solo garantiza que los planos de la base de datos coinciden con las migraciones en tu código — **no** prueba por sí solo que el servidor nuevo del instituto ya las haya instalado.

### 9.3 Respuesta para decir en la mesa (45–60 seg)
> «No: clasificamos honestamente el sistema como **Release Candidate académico**, no como apto para producción pública abierta. Los recibos del preflight oficial sobre árbol limpio (pruebas core xUnit + Vitest), la batería separada `11/11` `GOB12SqlConcurrency` en SQL Server 2022 y el `0` drift de las 38 migraciones acreditan calidad de ingeniería sobre un SHA exacto reproducible. Sin embargo, abrirlo a producción pública requiere cerrar las compuertas externas `PR-*` y brechas abiertas documentadas en `ROADMAP.md`: correo SMTP institucional (`PR-01`), Redis administrado (`PR-02`), almacenamiento privado/URLs firmadas para cerrar `GAP-FILE-01` (`PR-03`), aceptación completa del tenant real de Microsoft Entra (`PR-04`), certificado TLS verificado en el SQL destino (`GAP-INFRA-01`), observabilidad centralizada (`GAP-OPS-01` / `PR-06`) y escaneo antivirus de archivos (`PR-07`).»

### 9.4 Dónde ir a buscar la prueba en vivo
- **Documentos y recibos:**
  - `docs/project_docs/ROADMAP.md` (§1 y §6.5 tabla `PR-*`).
  - `docs/audit/FINAL_AUDIT_REPORT.md` y `docs/audit/CANDIDATE_MANIFEST_RC.md`.
  - `docs/audit/evidencias/PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json` y `SQL_CONCURRENCY_MOD08_2026-12-02.md`.

### 9.5 Trampa a evitar
- **NO decir** "está listo para producción" ni sumar resultados de commits distintos como si fueran del mismo corte.

---

## Pregunta 10 — Gobernanza Multi-Agente (Constitución `v2.2.0` / `v2.1.0`, 3 Pools y Control Humano)

### 10.1 Pregunta del jurado
> *«Usaron múltiples agentes de IA durante el cierre. ¿Cómo garantizan que no fue una IA aprobándose a sí misma, y dónde queda su criterio técnico como desarrollador?»*

### 10.2 Explicación como para alguien que NO sabe nada de programación
Imaginá una obra de construcción con tres roles bien separados:
- **El constructor (Integrador local — Pool B)** edita los planos, escribe código, corre las pruebas reales en la computadora y arma los entregables.
- **El inspector externo de otra empresa (Auditor `read-only` — Pool A Codex o Pool C Anthropic)** tiene **prohibido tocar un solo ladrillo** (`read-only`): solo entra a inspeccionar lo que hizo el constructor, busca grietas y firma un acta (`APROBADO` o `BLOQUEADO`). Si detecta grietas (como cuando encontró `JobOfferFilter` sin registrar o `A3-01` en `AcademicService`), el constructor tiene que arreglarlas y volver a pasar inspección.
- **El dueño de la obra (el alumno):** Ninguna IA puede aprobar el proyecto, salir del Code Freeze ni publicar en GitHub por su cuenta. Además, la palabra de una IA **nunca** reemplaza una prueba real ejecutada: cada hallazgo tiene que probarse con un test automatizado real que cualquiera puede volver a correr en esta computadora.

### 10.3 Respuesta para decir en la mesa (45–60 seg)
> «La Constitución `v2.2.0` (evolución sobre `v2.1.0` con Principio XI de claridad del flujo) prohíbe explícitamente la autorratificación y separa deberes en tres pools independientes: integración local en `Pool B` (Gemini 4), auditoría externa `read-only` en `Pool A` (Codex `6.2 Astra`) y respaldo independiente *cross-family* en `Pool C` (Anthropic Claude). Los auditores no tienen permisos de escritura y dejan actas fechadas con rango de commits y hashes verificados —por ejemplo, en este cierre `6.2 Astra` bloqueó una primera pasada por 6 hallazgos documentales y detectó hallazgos reales en `AcademicService` que convertimos en regresiones automatizadas. Aun así, ningún dictamen de IA certifica el software: lo que certifica es el código, el preflight ejecutable sobre árbol limpio y la decisión técnica humana de aceptar cada cambio y riesgo.»

### 10.4 Dónde ir a buscar la prueba en vivo
- **Documentos y actas:**
  - `.specify/memory/constitution.md` (§IX y §X).
  - `docs/project_docs/MULTI_AGENT_FRAMEWORK.md`.
  - `docs/audit/ratificaciones/RATIFICACION_FINAL_MOD08_2026-12-02_R2.md`, `RATIFICACION_HARDENING_GRAPHQL_2026-12-02.md` y `AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md`.

### 10.5 Trampa a evitar
- **NO presentar** la opinión de un agente como sustituto de pruebas ejecutables ni delegar la autoría o responsabilidad de las decisiones técnicas del proyecto.
