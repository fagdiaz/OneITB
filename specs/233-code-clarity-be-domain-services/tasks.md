# Tasks: Spec 233 — Backend B3 — Servicios de Dominio (Académico, Empleo, Social, Chat y Moderación)

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `T` · **Archivos exactos**: **38** · **Micro-lotes (1–3 archivos)**: **13** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [ ] T001 Confirmar cierre de la spec anterior, activar `specs/233-code-clarity-be-domain-services` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `T`)
- [ ] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Academic/AcademicSectionTypes.cs`, `API Graphql/Services/Academic/AcademicService.cs`, `API Graphql/Services/Academic/AcademicStudentPage.cs`
- [ ] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Academic/IAcademicService.cs`, `API Graphql/Services/Academic/InstitutionalEnrollmentModels.cs`, `API Graphql/Services/Academic/IStudentEnrollmentService.cs`
- [ ] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Academic/SelfDeclaredInstitutionalEnrollmentProvider.cs`, `API Graphql/Services/Academic/StudentEnrollmentService.cs`, `API Graphql/Services/Academic/UserCareerAssignmentService.cs`
- [ ] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Jobs/ApplicationCv.cs`, `API Graphql/Services/Jobs/CapturedApplicationCv.cs`, `API Graphql/Services/Jobs/IJobService.cs`
- [ ] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Jobs/JobOfferTopics.cs`, `API Graphql/Services/Jobs/JobService.ApplicationCv.cs`, `API Graphql/Services/Jobs/JobService.cs`
- [ ] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/LinkPreviews/ILinkPreviewService.cs`, `API Graphql/Services/LinkPreviews/LinkPreviewService.cs`, `API Graphql/Services/Messaging/IMessagingService.cs`
- [ ] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Messaging/MessagingService.cs`, `API Graphql/Services/Moderation/IModerationService.cs`, `API Graphql/Services/Moderation/ModerationService.cs`
- [ ] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Notifications/INotificationService.cs`, `API Graphql/Services/Notifications/NotificationService.cs`, `API Graphql/Services/Notifications/NotificationTopics.cs`
- [ ] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Siu/ISiuIntegrationService.cs`, `API Graphql/Services/Siu/MockSiuIntegrationService.cs`, `API Graphql/Services/Siu/SiuGradeRecord.cs`
- [ ] T011 [US1] Micro-lote 10 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Siu/SiuSyncResult.cs`, `API Graphql/Services/Social/InquiryPage.cs`, `API Graphql/Services/Social/ISocialGraphService.cs`
- [ ] T012 [US1] Micro-lote 11 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Social/ISocialService.cs`, `API Graphql/Services/Social/ReactionUserPage.cs`, `API Graphql/Services/Social/SocialGraphService.cs`
- [ ] T013 [US1] Micro-lote 12 (3 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Social/SocialService.cs`, `API Graphql/Services/Uploads/IUploadCleanupService.cs`, `API Graphql/Services/Uploads/UploadCleanupOptions.cs`
- [ ] T014 [US1] Micro-lote 13 (2 arch.) — aplicar estándar Modo `T` en: `API Graphql/Services/Uploads/UploadCleanupResult.cs`, `API Graphql/Services/Uploads/UploadCleanupService.cs`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [ ] T015 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [ ] T016 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación
- [ ] T017 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 233 (B3)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `T`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [ ] T018 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [ ] Todos los micro-lotes cubren exactamente los 38 archivos del inventario (`0` cambios fuera de alcance)
- [ ] Compilación, pruebas focalizadas y `git diff --check` en `PASS`
- [ ] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO`
- [ ] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [ ] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec