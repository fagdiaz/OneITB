# Tasks: Spec 231 — Backend B1 — Entidades de Dominio y Capa de Datos (EF Core / Seeder)

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **53** · **Micro-lotes (1–3 archivos)**: **18** · **Auditor `R2`**: `gpt-6.2-sol`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/231-code-clarity-be-entities-and-data` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Data/DbInitializer.cs`, `API Graphql/Data/EnterpriseDemoSeeder.cs`, `API Graphql/Data/OneItbContext.cs`
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Data/Properties/AssemblyInfo.cs`, `API Graphql/Entities/Abstracts/EntityModel.cs`, `API Graphql/Entities/Enums/Countries.cs` *(3/3 excluidos por Principio XI §2: sin métodos no triviales)*
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Enums/States.cs`, `API Graphql/Entities/Models/AcademicProgress.cs`, `API Graphql/Entities/Models/AcademicProgressStatus.cs` *(3/3 excluidos por Principio XI §2: POCOs/enums)*
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/AcademicResource.cs`, `API Graphql/Entities/Models/AcademicResourceCategory.cs`, `API Graphql/Entities/Models/Account.cs` *(`Account.cs` +1 comentario; 2 excluidos por Principio XI §2)*
- [x] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/AuditLog.cs`, `API Graphql/Entities/Models/Career.cs`, `API Graphql/Entities/Models/Comment.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/CommentReaction.cs`, `API Graphql/Entities/Models/CommunityReport.cs`, `API Graphql/Entities/Models/CourseSection.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/EmployerEmailDeliveryStatus.cs`, `API Graphql/Entities/Models/EmployerOnboardingOutboxMessage.cs`, `API Graphql/Entities/Models/EmployerOutboxStatus.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/EmployerRequest.cs`, `API Graphql/Entities/Models/EmployerRequestStatus.cs`, `API Graphql/Entities/Models/EnrollmentStanding.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/Inquiry.cs`, `API Graphql/Entities/Models/JobApplication.cs`, `API Graphql/Entities/Models/JobApplicationCv.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T011 [US1] Micro-lote 10 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/JobApplicationStatus.cs`, `API Graphql/Entities/Models/JobOffer.cs`, `API Graphql/Entities/Models/MagicLink.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T012 [US1] Micro-lote 11 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/Message.cs`, `API Graphql/Entities/Models/MessageAttachment.cs`, `API Graphql/Entities/Models/ModerationAudit.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T013 [US1] Micro-lote 12 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/Notification.cs`, `API Graphql/Entities/Models/NotificationPreference.cs`, `API Graphql/Entities/Models/NotificationType.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T014 [US1] Micro-lote 13 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/PrivateUpload.cs`, `API Graphql/Entities/Models/Reaction.cs`, `API Graphql/Entities/Models/RegularStudentCertificate.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T015 [US1] Micro-lote 14 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/SectionEnrollment.cs`, `API Graphql/Entities/Models/SectionGrade.cs`, `API Graphql/Entities/Models/SectionInstructor.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T016 [US1] Micro-lote 15 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/SocialAttachment.cs`, `API Graphql/Entities/Models/Subject.cs`, `API Graphql/Entities/Models/SubjectPrerequisite.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T017 [US1] Micro-lote 16 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/User.cs`, `API Graphql/Entities/Models/UserCareer.cs`, `API Graphql/Entities/Models/UserCvEducation.cs` *(`User.cs` +1 comentario; 2 excluidos por Principio XI §2)*
- [x] T018 [US1] Micro-lote 17 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/UserCvExperience.cs`, `API Graphql/Entities/Models/UserCvLanguage.cs`, `API Graphql/Entities/Models/UserCvProject.cs` *(3/3 excluidos por Principio XI §2)*
- [x] T019 [US1] Micro-lote 18 (2 arch.) — aplicar estándar Modo `L` en: `API Graphql/Entities/Models/UserCvSkill.cs`, `API Graphql/Entities/Models/UserInteraction.cs` *(2/2 excluidos por Principio XI §2)*

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T020 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [x] T021 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-sol`, `high`)** sobre el diff del módulo y resolver cualquier observación *(R2 -> R3 -> R4 `RATIFICADO`)*
- [x] T022 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 231 (B1)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T023 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 53 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-sol`, `high`)** en `RATIFICADO`
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec