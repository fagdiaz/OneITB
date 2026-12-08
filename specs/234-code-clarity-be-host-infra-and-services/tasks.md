# Tasks: Spec 234 — Backend B4 — Infraestructura del Host, Email, Seguridad y Storage

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **32** · **Micro-lotes (1–3 archivos)**: **11** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [ ] T001 Confirmar cierre de la spec anterior, activar `specs/234-code-clarity-be-host-infra-and-services` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [ ] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Infrastructure/AuditSaveChangesInterceptor.cs`, `API Graphql/OneITB/Infrastructure/CorrelationIdMiddleware.cs`, `API Graphql/OneITB/Infrastructure/DatabaseReadinessHealthCheck.cs`
- [ ] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Infrastructure/EmployerOnboardingDeliveryProcessor.cs`, `API Graphql/OneITB/Infrastructure/EmployerOnboardingHostedService.cs`, `API Graphql/OneITB/Infrastructure/EmployerOnboardingOptions.cs`
- [ ] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Infrastructure/GraphQLErrorFilter.cs`, `API Graphql/OneITB/Infrastructure/GraphQLMetricsDataLoaders.cs`, `API Graphql/OneITB/Infrastructure/SecurityHeadersMiddleware.cs`
- [ ] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Infrastructure/UnreadMessageReminderHostedService.cs`, `API Graphql/OneITB/Services/Email/EmailDeliveryConfiguration.cs`, `API Graphql/OneITB/Services/Email/PickupDirectoryEmailService.cs`
- [ ] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Email/SmtpEmailService.cs`, `API Graphql/OneITB/Services/Email/SmtpEmailSettings.cs`, `API Graphql/OneITB/Services/Security/EmployerRequestRateLimiter.cs`
- [ ] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Security/IMagicLinkRateLimiter.cs`, `API Graphql/OneITB/Services/Security/InMemoryMagicLinkRateLimiter.cs`, `API Graphql/OneITB/Services/Security/MagicLinkRateLimitKeyFactory.cs`
- [ ] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Security/MagicLinkRateLimitOptions.cs`, `API Graphql/OneITB/Services/Security/MicrosoftEntraRateLimiting.cs`, `API Graphql/OneITB/Services/Security/PublicRegistrationRateLimiter.cs`
- [ ] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Security/RedisMagicLinkRateLimiter.cs`, `API Graphql/OneITB/Services/Storage/CloudinarySettings.cs`, `API Graphql/OneITB/Services/Storage/CloudinaryStorageService.cs`
- [ ] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Storage/FileContentInspector.cs`, `API Graphql/OneITB/Services/Storage/FileStorageOptions.cs`, `API Graphql/OneITB/Services/Storage/FileStorageRegistration.cs`
- [ ] T011 [US1] Micro-lote 10 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Storage/FileStorageUnavailableException.cs`, `API Graphql/OneITB/Services/Storage/IFileContentInspector.cs`, `API Graphql/OneITB/Services/Storage/IFileStorageService.cs`
- [ ] T012 [US1] Micro-lote 11 (2 arch.) — aplicar estándar Modo `L` en: `API Graphql/OneITB/Services/Storage/LocalFileStorageService.cs`, `API Graphql/OneITB/Services/UploadCleanupHostedService.cs`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [ ] T013 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [ ] T014 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación
- [ ] T015 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 234 (B4)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [ ] T016 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [ ] Todos los micro-lotes cubren exactamente los 32 archivos del inventario (`0` cambios fuera de alcance)
- [ ] Compilación, pruebas focalizadas y `git diff --check` en `PASS`
- [ ] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO`
- [ ] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [ ] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec