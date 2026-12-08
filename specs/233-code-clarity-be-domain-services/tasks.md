# Tasks: Spec 233 — Backend B3 — Servicios de Dominio (Académico, Empleo, Social, Chat y Moderación)

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `T` · **Archivos exactos**: **38** · **Micro-lotes (1–3 archivos)**: **13** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior (`434437e`), activar `specs/233-code-clarity-be-domain-services` en `.specify/feature.json` y verificar árbol en `feature/2026-12-08-code-clarity-final-polish` (`D prompt.txt` previo preservado fuera de alcance)

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `T`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Academic/AcademicSectionTypes.cs` (excluido: records), `API Graphql/Services/Academic/AcademicService.cs` (`+34`), `API Graphql/Services/Academic/AcademicStudentPage.cs` (excluido: DTO)
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Academic/IAcademicService.cs` (excluido: interfaz), `API Graphql/Services/Academic/InstitutionalEnrollmentModels.cs` (`+3`), `API Graphql/Services/Academic/IStudentEnrollmentService.cs` (excluido: interfaz)
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Academic/SelfDeclaredInstitutionalEnrollmentProvider.cs` (`+1`), `API Graphql/Services/Academic/StudentEnrollmentService.cs` (`+3`), `API Graphql/Services/Academic/UserCareerAssignmentService.cs` (`+1`)
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Jobs/ApplicationCv.cs` (`+2`), `API Graphql/Services/Jobs/CapturedApplicationCv.cs` (`+4`), `API Graphql/Services/Jobs/IJobService.cs` (excluido: interfaz)
- [x] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Jobs/JobOfferTopics.cs` (excluido: constante), `API Graphql/Services/Jobs/JobService.ApplicationCv.cs` (`+5`, `CaptureAsync` top-down), `API Graphql/Services/Jobs/JobService.cs` (`+11`)
- [x] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/LinkPreviews/ILinkPreviewService.cs` (excluido: interfaz/factory trivial), `API Graphql/Services/LinkPreviews/LinkPreviewService.cs` (`+13`), `API Graphql/Services/Messaging/IMessagingService.cs` (excluido: interfaz)
- [x] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Messaging/MessagingService.cs` (`+10`), `API Graphql/Services/Moderation/IModerationService.cs` (excluido: interfaz), `API Graphql/Services/Moderation/ModerationService.cs` (`+8`)
- [x] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Notifications/INotificationService.cs` (excluido: interfaz), `API Graphql/Services/Notifications/NotificationService.cs` (`+17`), `API Graphql/Services/Notifications/NotificationTopics.cs` (excluido: helper 1 línea)
- [x] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Siu/ISiuIntegrationService.cs` (excluido: interfaz), `API Graphql/Services/Siu/MockSiuIntegrationService.cs` (`+1`), `API Graphql/Services/Siu/SiuGradeRecord.cs` (excluido: record)
- [x] T011 [US1] Micro-lote 10 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Siu/SiuSyncResult.cs` (excluido: record), `API Graphql/Services/Social/InquiryPage.cs` (excluido: DTO), `API Graphql/Services/Social/ISocialGraphService.cs` (excluido: interfaz)
- [x] T012 [US1] Micro-lote 11 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Social/ISocialService.cs` (excluido: interfaz), `API Graphql/Services/Social/ReactionUserPage.cs` (excluido: DTO), `API Graphql/Services/Social/SocialGraphService.cs` (`+6`)
- [x] T013 [US1] Micro-lote 12 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Social/SocialService.cs` (`+24`, `BuildInquiriesQuery` y `VisibleInquiries` debajo de `ReportCommentAsync`), `API Graphql/Services/Uploads/IUploadCleanupService.cs` (excluido: interfaz), `API Graphql/Services/Uploads/UploadCleanupOptions.cs` (excluido: POCO)
- [x] T014 [US1] Micro-lote 13 (2 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Uploads/UploadCleanupResult.cs` (excluido: record), `API Graphql/Services/Uploads/UploadCleanupService.cs` (`+2`)

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T015 Ejecutar el comando de verificación del módulo (`plan.md §4`: `dotnet build -c Release` `0/0`, `101/101` focal tests PASS) y `git diff --check` (`0`) confirmando `0` errores y `0` archivos fuera del inventario
- [x] T016 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo (`R2 OBSERVADO` -> 6 hallazgos `R2-233-01..06` remediados -> **`R3`/`R3b RATIFICADO`**)
- [x] T017 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 233 (B3)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `T`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T018 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"`), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 38 archivos del inventario (`17` con lógica real + `21` declarativos/triviales excluidos; `0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas (`101/101`) y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO` (`R3`/`R3b`)
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` ejecutado sobre `feature/2026-12-08-code-clarity-final-polish` (ver resultado exacto en `DEVELOPMENT_LOG.md`) y `/compact` recomendado antes de activar la siguiente spec