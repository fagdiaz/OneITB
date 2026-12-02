# Auditoría Modular Profunda (`Módulos A1, A2 y A3`) y Remediación Quirúrgica (`OBS-02` + Hallazgos Confirmados)

- **Fecha:** 2026-12-02
- **Auditor independiente (`read-only`):** `Pool A · Canal 1 [OneITB] Auditoría & Arquitectura` · `6.2 Astra` (`gpt-6-astra`, `model_reasoning_effort="high"`)
- **Integración y pruebas:** `Local AGY [Pool B]` (`Gemini 4 Neon`)
- **Rama:** `release/2026-11-19-etapa-final-code-freeze` (`0` cambios de modelo EF Core / `0` migraciones nuevas; 39 entidades / 67 FKs / 38 migraciones sin drift)

---

## 1. Resumen Ejecutivo por Módulo Auditado

| Módulo | Alcance Auditado (`read-only`) | Hallazgos Críticos | Hallazgos Altos Nuevos | Hallazgos Medios/Bajos | Remediación Aplicada en Código/Tests |
|---|---|---:|---:|---:|---|
| **A1 — Uploads & Adjuntos HTTP 206** | `UploadController.cs`, `MessageAttachmentsController.cs`, `UploadCleanupService.cs`, `UploadCleanupHostedService.cs`, `Startup.cs` | 0 | 0 *(solo `GAP-FILE-01` ya documentada)* | 3 (`A1-02`, `A1-03`, `A1-04`) | **`A1-03` y `A1-04` CERRADOS** (`UploadController.cs` compensa archivo privado si falla `SaveChangesAsync`; `MessageAttachmentsController.cs` abre directamente sin TOCTOU `File.Exists`). `A1-01` (`GAP-FILE-01`) y `A1-02` conservados como deuda documentada. |
| **A2 — B2B Empleadores, Outbox y Magic Link** | `EmployerRequestService.cs`, `EmployerAuthService.cs`, `EmployerOnboardingDeliveryProcessor.cs`, `EmployerRequestRateLimiter.cs`, `Mutation.cs` | 0 | 0 | 4 (`A2-01`..`A2-04`) | **`A2-04` CERRADO** (`EmployerOnboardingDeliveryProcessor.cs` recupera leases `Processing` vencidos con intentos agotados hacia estado terminal `Failed` + test unitario). `A2-01..A2-03` documentados como mejoras de defensa en profundidad post-defensa. |
| **A3 — Académico, Comisiones, `RowVersion` y Regularidad** | `AcademicService.cs`, `StudentEnrollmentService.cs`, `Query.cs`, `Mutation.cs` | 0 | **2** (`A3-01`, `A3-02`) | 3 (`A3-03`..`A3-05`) | **`A3-01`, `A3-02`, `A3-04` y `A3-05` CERRADOS** (`AcademicService.cs` exige `UserCareer` vigente junto a `SectionInstructor`, retira acceso transversal de `Moderador` al padrón `sectionRoster`, valida `Standing.Status == "Regular"` y vigencia en `GetMyRegularStudentCertificateAsync`; `Query.cs` propaga `CancellationToken` en los 4 resolvers académicos; `+3` tests en `AcademicSectionGradeTests.cs`). |
| **OBS-02 (de `RATIFICACION_HARDENING_GRAPHQL`)** | `UserGraphQlPrivacyHardeningTests.cs` | 0 | 0 | 1 (`OBS-02`) | **CERRADA 100 %** (`+4` tests: `Comment.reportCount`, `users { id email account { createdAt } }`, `myJobOffers` filter oracle, y `MessageReceived` subscription real con `GlobalState` sin `HttpContext`). |

---

## 2. Matriz Trazable de Hallazgos y Disposición

| ID | Módulo | Severidad | Archivo:línea | Disposición | Evidencia / Test |
|---|---|---|---|---|---|
| `A1-01` | A1 | ALTA *(conocida)* | `Startup.cs:316` | **DOCUMENTADA (`GAP-FILE-01`)** | Brecha abierta preexistente en `ROADMAP.md` y memoria; no bloquea defensa controlada. |
| `A1-02` | A1 | MEDIA | `UploadCleanupService.cs:23,41-49` | **DIFERIDA POST-DEFENSA** | Ventana mitigada por antigüedad mínima; limpieza no recorre `private_uploads/`. |
| `A1-03` | A1 | MEDIA | `UploadController.cs:201-215` | **CERRADA** | `try/catch` en `SaveChangesAsync` elimina el archivo privado huérfano si falla la persistencia. |
| `A1-04` | A1 | BAJA | `MessageAttachmentsController.cs:51-62` | **CERRADA** | Apertura directa de `FileStream` capturando `FileNotFoundException`/`DirectoryNotFoundException` -> `404` sin carrera TOCTOU. |
| `A2-01` | A2 | MEDIA | `Mutation.cs:287`, `EmployerRequestRateLimiter.cs:78` | **DIFERIDA POST-DEFENSA** | Cuota independiente por email vs `email\|CUIT` registrada como endurecimiento futuro. |
| `A2-02` | A2 | MEDIA | `EmployerAuthService.cs:62,79-88` | **DIFERIDA POST-DEFENSA** | Canal temporal de envío síncrono; mitigado por rate limiting y respuesta genérica. |
| `A2-03` | A2 | MEDIA | `EmployerOnboardingDeliveryProcessor.cs:83` | **DIFERIDA POST-DEFENSA** | Reemisión ante caída post-SMTP (at-least-once estándar de Outbox sin idempotency-key de proveedor externo). |
| `A2-04` | A2 | MEDIA | `EmployerOnboardingDeliveryProcessor.cs:33-85` | **CERRADA** | Recuperación de leases `Processing` expirados con `Attempts >= MaxAttempts` -> `Failed` (`LeaseExpiredExhausted`); test `ProcessNext_TransitionsExpiredLeaseWithExhaustedAttemptsToFailed_A204`. |
| `A3-01` | A3 | **ALTA** | `AcademicService.cs:483,523,599` | **CERRADA** | `GetMyCourseSectionsAsync`, `GetSectionRosterPageAsync` y `SaveSectionGradeAsync` exigen `UserCareer` vigente además de `SectionInstructor`; test `ProfessorWithRevokedUserCareer_IsDeniedSectionRosterAndGradeWrite_A301` y `Gob12SqlFixture.cs` actualizado. |
| `A3-02` | A3 | **ALTA** | `AcademicService.cs:531`, `Query.cs:592` | **CERRADA** | `Moderador` retirado de `sectionRoster` y `GetSectionRosterPageAsync` (solo `Administrador` y `Profesor` asignado con carrera vigente); test `Moderator_IsDeniedSectionRosterRead_A302`. |
| `A3-03` | A3 | MEDIA | `AcademicService.cs:64,189,206,498` | **DIFERIDA POST-DEFENSA** | Paginación futura de listas acotadas por materia/usuario (requiere cambio de contrato GraphQL/FE bajo Code Freeze). |
| `A3-04` | A3 | MEDIA | `Query.cs:473,500,527,542` | **CERRADA** | Propagación de `CancellationToken` en `GetAcademicResources`, `GetResourcesBySubject`, `GetMyAcademicProgress` y `GetAcademicProgressForUser`. |
| `A3-05` | A3 | MEDIA | `AcademicService.cs:789` | **CERRADA** | `GetMyRegularStudentCertificateAsync` valida `Standing.Status == "Regular"` y rango `[ValidFromUtc, ValidUntilUtc]`; test `GetMyRegularStudentCertificate_ReturnsNullWhenStandingStatusIsNoLongerRegular_A305`. |
| `OBS-02` | GraphQL | MEDIA | `UserGraphQlPrivacyHardeningTests.cs` | **CERRADA** | `+4` pruebas: `UsersProjectedQuery_ResolvesSyntheticEmail_WhenAccountSelectedWithoutEmail_Obs02`, `CommentReportCount_IsMaskedToZeroForStudents_AndVisibleForModeratorAndAdmin_Obs02`, `MyJobOffers_RejectsRelationalFilterOracleOnEmployerAndApplications_Obs02` y `MessageReceivedSubscription_MasksPrivateSenderFields_ForPeerRecipient_Obs02`. |
