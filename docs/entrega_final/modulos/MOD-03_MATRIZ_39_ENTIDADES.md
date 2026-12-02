# Dossier de Trabajo — `MOD-03`: Matriz Relacional Verificada de 39 Entidades EF Core

**Fecha:** 2026-12-01
**Estado:** VERIFICADO CONTRA CÓDIGO FUENTE (preparado para `DF-04` y auditoría de Canal 1 `6.2 Astra`)
**Fuentes de verdad inspeccionadas (read-only por subagente `research`):**
- `API Graphql/Data/OneItbContext.cs` (**39 `DbSet<>`**, **39 mapeos `ToTable(..., "dbo")`**)
- `API Graphql/Data/Migrations/OneItbContextModelSnapshot.cs` (EF Core 8.0.6, correspondencia exacta 39/39)

**Invariantes globales comprobados:**
- **`DeleteBehavior`:** `Users.Id -> Accounts.Id` (1:1) es la **única** FK `Cascade`; todas las demás FKs del esquema utilizan `DeleteBehavior.Restrict`.
- **Tipos de PK:** `Careers.Id` y `Subjects.Id` son `int IDENTITY`; 4 tablas asociativas usan PK compuesta (`UserCareers`, `SubjectPrerequisites`, `SectionInstructors`, `SectionEnrollments`); `Users.Id` y `JobApplicationCvs.ApplicationId` usan PK+FK compartida `uniqueidentifier`; las 31 restantes usan `uniqueidentifier` (`ValueGeneratedNever`).

---

## 1. Matriz Entidad–Tabla–PK–FK–Restricciones–Vista DER (39/39 Entidades)

Partición balanceada **13 / 13 / 13** en tres vistas A4 de alto contraste (`07a`, `07b`, `07c`) exportadas a `2720×3440 px` (~`446 DPI` a `6,1 in`) para equilibrar completitud de las 39 entidades en 3 hojas A4 individuales (sin fragmentar el DER en 6 láminas) y minimizar cruces entre hojas. *Compromiso físico explícito (`generate-df04-diagrams.mjs`):* las cabeceras de entidad imprimen a `8,14 pt` y los atributos a `6,85 pt` (inferior al rango `9–10 pt` del cuerpo narrativo, nítido a 446 DPI y sujeto a verificación física en la prueba de 2 páginas `LG-01`):

| # | Entidad C# (`dbo.Tabla`) | Clave Primaria | Claves Foráneas (`FK -> Destino`, Cardinalidad, DeleteBehavior) | Índices Únicos, Checks, `RowVersion`, QueryFilter | DER Previo | Vista `DF-04` |
|---:|---|---|---|---|---|---|
| 1 | `Account` (`Accounts`) | `Id` (`Guid`) | *(Principal de `Users`)* | `UX(Email)`; `UX_Filt(ExternalProvider,ExternalTenantId,ExternalSubjectId)`; `CK_ExternalIdentityCompleteness`; `CK_AuthenticationCredential` | En `07a` | **07a** |
| 2 | `User` (`Users`) | `Id` (`Guid`, PK+FK) | `Id -> Accounts.Id` (1:1, **Cascade**) | `IsActive`, `IsPublicProfile`, `MutedUntil` | En `07a`+`07b` | **07a** *(stub en `07b`,`07c`)* |
| 3 | `MagicLink` (`MagicLinks`) | `Id` (`Guid`) | `AccountId -> Accounts.Id` (N:1, Restrict) | `IsUsed`, `ExpiresAt` | En `07a` | **07a** |
| 4 | `EmployerRequest` (`EmployerRequests`) | `Id` (`Guid`) | `ProcessedByAdminId -> Users.Id` (N:0..1, Restrict); `ProvisionedUserId -> Users.Id` (N:0..1, Restrict) | `UX_Filt(Email)` y `UX_Filt(TaxId)` WHERE `Status IN ('Pending','Approved')`; `CK_Status`; **`RowVersion`** | En `07a` *(sin líneas a User)* | **07a** |
| 5 | `EmployerOnboardingOutboxMessage` (`EmployerOnboardingOutboxMessages`) | `Id` (`Guid`) | `EmployerRequestId -> EmployerRequests.Id` (0..1:1, Restrict) | `UX(EmployerRequestId)`; `CK_Status`; `CK_Attempts>=0`; **`RowVersion`** | En `07a` | **07a** |
| 6 | `UserCvExperience` (`UserCvExperiences`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict) | `IX(UserId,SortOrder)`; `IsHidden` | En `07b` | **07a** |
| 7 | `UserCvEducation` (`UserCvEducations`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict) | `IX(UserId,SortOrder)`; `IsHidden` | En `07b` | **07a** |
| 8 | `UserCvProject` (`UserCvProjects`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict) | `IX(UserId,SortOrder)`; `IsHidden` | En `07b` | **07a** |
| 9 | `UserCvSkill` (`UserCvSkills`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict) | `IX(UserId,SortOrder)`; `IsHidden` | En `07b` | **07a** |
| 10 | `UserCvLanguage` (`UserCvLanguages`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict) | `IX(UserId,SortOrder)`; `IsHidden` | En `07b` | **07a** |
| 11 | `JobOffer` (`JobOffers`) | `Id` (`Guid`) | `EmployerId -> Users.Id` (N:1, Restrict) | `IsActive`; `IX(IsActive,CreatedAt)` | En `07b` | **07a** |
| 12 | `JobApplication` (`JobApplications`) | `Id` (`Guid`) | `JobOfferId -> JobOffers.Id` (N:1, Restrict); `ApplicantId -> Users.Id` (N:1, Restrict) | `UX(JobOfferId,ApplicantId)`; `IX(JobOfferId,Status,AppliedAt)` | En `07b` | **07a** |
| 13 | `JobApplicationCv` (`JobApplicationCvs`) | `ApplicationId` (`Guid`, PK+FK) | `ApplicationId -> JobApplications.Id` (0..1:1, Restrict) | `CK_PayloadJson` (`ISJSON=1`); `SchemaVersion`, `CapturedAtUtc` | **OMITIDA (#1)** | **07a** |
| 14 | `UserInteraction` (`UserInteractions`) | `Id` (`Guid`) | `ObserverId -> Users.Id` (N:1, Restrict); `TargetId -> Users.Id` (N:1, Restrict) | `UX(ObserverId,TargetId,Type)` | En `07a` | **07b** |
| 15 | `Inquiry` (`Inquiries`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict); `SubjectId -> Subjects.Id` (N:1, Restrict) | **QueryFilter (`IsActive && !IsHiddenByModerator`)**; `PreferAttachmentCover` | En `07a` | **07b** |
| 16 | `Comment` (`Comments`) | `Id` (`Guid`) + `AK(Id,InquiryId)` | `InquiryId -> Inquiries.Id` (N:1, Restrict); `UserId -> Users.Id` (N:1, Restrict); `ParentCommentId -> Comments.Id` (N:0..1, Restrict); `ReplyToUserId -> Users.Id` (N:0..1, Restrict) | **QueryFilter (`IsActive && !IsHiddenByModerator`)**; `AK(Id,InquiryId)` | En `07a` | **07b** |
| 17 | `Reaction` (`Reactions`) | `Id` (`Guid`) | `InquiryId -> Inquiries.Id` (N:1, Restrict); `UserId -> Users.Id` (N:1, Restrict) | `UX(InquiryId,UserId)`; **QueryFilter** | En `07a` | **07b** |
| 18 | `CommentReaction` (`CommentReactions`) | `Id` (`Guid`) | `CommentId -> Comments.Id` (N:1, Restrict); `UserId -> Users.Id` (N:1, Restrict) | `UX(CommentId,UserId)`; **QueryFilter** | En `07a` | **07b** |
| 19 | `SocialAttachment` (`SocialAttachments`) | `Id` (`Guid`) | `InquiryId -> Inquiries.Id` (N:0..1, Restrict); `CommentId -> Comments.Id` (N:0..1, Restrict) | `CK_ExactlyOneOwner` (XOR `InquiryId`/`CommentId`); `IX(FileUrl)` | En `07a` | **07b** |
| 20 | `CommunityReport` (`CommunityReports`) | `Id` (`Guid`) | `InquiryId -> Inquiries.Id` (N:1, Restrict); `ReporterId -> Users.Id` (N:1, Restrict); `(CommentId,InquiryId) -> Comments(Id,InquiryId)` (N:0..1 comp., Restrict) | `UX_Filt` Pending por Inquiry y por Comment; **QueryFilter (`Inquiry.IsActive`)** | En `07a` | **07b** |
| 21 | `ModerationAudit` (`ModerationAudits`) | `Id` (`Guid`) | `ActorUserId -> Users.Id` (N:1, Restrict); `TargetUserId`, `TargetInquiryId`, `TargetCommentId`, `TargetReportId` (N:0..1, Restrict) | Índices en `CreatedAt` y 5 FKs | En `07b` | **07b** |
| 22 | `Message` (`Messages`) | `Id` (`Guid`) | `SenderId -> Users.Id` (N:1, Restrict); `ReceiverId -> Users.Id` (N:1, Restrict) | `UX_Filt(SenderId,ClientMessageId)` WHERE NOT NULL; `IsRead` | En `07a` | **07b** |
| 23 | `PrivateUpload` (`PrivateUploads`) | `Id` (`Guid`) | `OwnerId -> Users.Id` (N:1, Restrict) | `IsConsumed`, `ExpiresAtUtc`; `IX(OwnerId,IsConsumed,ExpiresAtUtc)` | **OMITIDA (#2)** | **07b** |
| 24 | `MessageAttachment` (`MessageAttachments`) | `Id` (`Guid`) | `MessageId -> Messages.Id` (N:1, Restrict); `UploadId -> PrivateUploads.Id` (0..1:1, Restrict) | `UX(UploadId)` | **OMITIDA (#3)** | **07b** |
| 25 | `Notification` (`Notifications`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict); `RelatedInquiryId -> Inquiries.Id` (N:0..1, Restrict) | `UX_Filt(UserId,GroupKey)`; **`RowVersion`**; `AggregateCount` | En `07a` | **07b** |
| 26 | `NotificationPreference` (`NotificationPreferences`) | `Id` (`Guid`) | `UserId -> Users.Id` (N:1, Restrict) | `UX(UserId,Type)`; `IsEnabled` | En `07a` | **07b** |
| 27 | `Career` (`Careers`) | `Id` (`int IDENTITY`) | *(Principal de `Subjects`, `UserCareers`, `EnrollmentStandings`)* | `UX(Name)`; `IsActive` | En `07b` | **07c** |
| 28 | `UserCareer` (`UserCareers`) | `(UserId, CareerId)` | `UserId -> Users.Id` (N:1, Restrict); `CareerId -> Careers.Id` (N:1, Restrict) | Tabla puente pura M:N | En `07b` | **07c** |
| 29 | `Subject` (`Subjects`) | `Id` (`int IDENTITY`) | `CareerId -> Careers.Id` (N:1, Restrict) | `UX(Name)`, `UX(Code)`; `CK_Year (1..6)` | En `07b` | **07c** *(stub en `07b`)* |
| 30 | `SubjectPrerequisite` (`SubjectPrerequisites`) | `(SubjectId, PrerequisiteId)` | `SubjectId -> Subjects.Id` (N:1, Restrict); `PrerequisiteId -> Subjects.Id` (N:1, Restrict) | `CK_NoSelfReference` | En `07b` | **07c** |
| 31 | `AcademicResource` (`AcademicResources`) | `Id` (`Guid`) | `SubjectId -> Subjects.Id` (N:1, Restrict); `UploaderId -> Users.Id` (N:1, Restrict) | **QueryFilter (`IsActive`)**; `CK_Content`; `CK_Version>=1` | En `07b` | **07c** |
| 32 | `AcademicProgress` (`AcademicProgress`) | `Id` (`Guid`) | `UserId -> Users.Id`, `SubjectId -> Subjects.Id`, `AssignedById -> Users.Id` (N:1, Restrict) | `UX(UserId,SubjectId)`; `CK_Score (0..10)` | En `07b` | **07c** |
| 33 | `CourseSection` (`CourseSections`) | `Id` (`Guid`) | `SubjectId -> Subjects.Id` (N:1, Restrict) | `UX(SubjectId,Term,Code)` | **OMITIDA (#4)** | **07c** |
| 34 | `SectionInstructor` (`SectionInstructors`) | `(SectionId, ProfessorId)` | `SectionId -> CourseSections.Id`, `ProfessorId -> Users.Id` (N:1, Restrict) | `AssignedAtUtc` | **OMITIDA (#5)** | **07c** |
| 35 | `SectionEnrollment` (`SectionEnrollments`) | `(SectionId, StudentId)` | `SectionId -> CourseSections.Id`, `StudentId -> Users.Id` (N:1, Restrict) | `EnrolledAtUtc` | **OMITIDA (#6)** | **07c** |
| 36 | `SectionGrade` (`SectionGrades`) | `Id` (`Guid`) | `SectionId -> CourseSections.Id`, `StudentId -> Users.Id`, `(SectionId,StudentId) -> SectionEnrollments` (0..1:1 comp., Restrict), `AssignedById -> Users.Id` | `UX(SectionId,StudentId)`; `CK_Score (0..10)`; **`RowVersion`** | **OMITIDA (#7)** | **07c** |
| 37 | `EnrollmentStanding` (`EnrollmentStandings`) | `Id` (`Guid`) | `StudentId -> Users.Id`, `CareerId -> Careers.Id` (N:1, Restrict) | `IX(StudentId,CareerId,Term)`; `ValidFromUtc`, `ValidUntilUtc`, `RevokedAtUtc` | **OMITIDA (#8)** | **07c** |
| 38 | `RegularStudentCertificate` (`RegularStudentCertificates`) | `Id` (`Guid`) | `StandingId -> EnrollmentStandings.Id` (N:1, Restrict) | `IX(StandingId)`; campos snapshot de emisión | **OMITIDA (#9)** | **07c** |
| 39 | `AuditLog` (`AuditLogs`) | `Id` (`Guid`) | `ActorUserId -> Users.Id` (N:0..1, Restrict) | `IX(EntityName,EntityId,CreatedAt)`, `IX(CreatedAt)`, `IX(ActorUserId)`; `CorrelationId`, `OldValuesJson`, `NewValuesJson` | En `07b` | **07c** |

---

## 2. Alucinaciones y Errores del DER Anterior Corregidos

Al depurar el DER legado (`07a-modelo-dominio-der-izq.mmd` / `07b-modelo-dominio-der-der.mmd`), se eliminaron 10 discrepancias contra EF Core:
1. `Careers` y `Subjects` tenían `uuid Id` y campos inexistentes (`Description`, `Semester`); reales: `int Id IDENTITY`.
2. `UserCareers` y `SubjectPrerequisites` tenían PK subrogada `uuid` y columnas falsas (`IsPrimary`, `Status`); reales: PK compuestas puras.
3. `Inquiries` y `Comments` incluían columnas inexistentes (`AuthorId`, `CareerId`, `ViewCount`, `UpvotesCount`, `IsPinned`, `IsClosed`, `IsResolved`, `IsSolution`); reales: `UserId`, `SubjectId`, `PublishDate`, `IsActive`, `IsHiddenByModerator`, `PreferAttachmentCover`, `ReplyToUserId`, `AK(Id,InquiryId)`.
4. `Reactions` y `CommentReactions` inventaban columna `Type`.
5. `CommunityReports` y `ModerationAudits` usaban `TargetType`/`TargetId` polimórficos; reales: FKs tipadas explícitas incluida FK compuesta `(CommentId,InquiryId)`.
6. `NotificationPreferences` figuraba 1:1 con flags de canal; real: 1:N con `UX(UserId,Type)` y `IsEnabled`.
7. `JobOffers` y `JobApplications` inventaban `Requirements`, `SalaryRange`, `ExpiresAt`, `CoverLetter`; reales: campos exactos + `JobApplicationCvs` 1:0..1.
8. `AuditLogs` inventaba `IpAddress`/`Timestamp`/`ActorId`; reales: `ActorUserId`, `CorrelationId`, `OldValuesJson`, `NewValuesJson`, `CreatedAt`.
9. `UserInteractions` usaba `UserId`/`TargetUserId`; reales: `ObserverId`/`TargetId`.
10. `UserCv*` inventaban `Position`, `DisplayOrder`, `ProficiencyLevel`; reales: `Role`, `SortOrder`, `IsHidden`, `Name`, `Level`.

---

## 3. Referencias Cruzadas entre Vistas (`07a` · `07b` · `07c`)

- **`07a`** (13 entidades): 100% autocontenida (0 stubs externos).
- **`07b`** (13 entidades + 2 stubs compactos: `Users [07a]` y `Subjects [07c]`): única FK no-User entre vistas es `Inquiries.SubjectId -> Subjects.Id`.
- **`07c`** (13 entidades + 1 stub compacto: `Users [07a]`): todas las FKs externas apuntan únicamente a `Users.Id`.
