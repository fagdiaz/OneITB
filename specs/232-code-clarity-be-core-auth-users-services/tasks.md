# Tasks: Spec 232 — Backend B2 — Servicios Core, Identidad, Auth, Empleadores y Usuarios

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **26** · **Micro-lotes (1–3 archivos)**: **9** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [ ] T001 Confirmar cierre de la spec anterior, activar `specs/232-code-clarity-be-core-auth-users-services` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [ ] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Accounts/AccountsService.cs`, `API Graphql/Services/Accounts/IAccountService.cs`, `API Graphql/Services/Auth/BcryptPasswordHasher.cs`
- [ ] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Auth/EmployerAuthService.cs`, `API Graphql/Services/Auth/IEmployerAuthService.cs`, `API Graphql/Services/Auth/IJwtTokenService.cs`
- [ ] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Auth/IPasswordHasher.cs`, `API Graphql/Services/Auth/JwtTokenOptions.cs`, `API Graphql/Services/Auth/JwtTokenService.cs`
- [ ] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Auth/MagicLinkDeliveryOptions.cs`, `API Graphql/Services/Auth/MicrosoftEntraAuthService.cs`, `API Graphql/Services/Auth/MicrosoftEntraContracts.cs`
- [ ] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Auth/MicrosoftEntraOptions.cs`, `API Graphql/Services/Auth/MicrosoftEntraTokenValidator.cs`, `API Graphql/Services/Auth/PasswordHashingOptions.cs`
- [ ] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/DTOs.cs`, `API Graphql/Services/Email/IEmailSender.cs`, `API Graphql/Services/EmployerOnboarding/EmployerRequestContracts.cs`
- [ ] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/EmployerOnboarding/EmployerRequestService.cs`, `API Graphql/Services/EmployerOnboarding/EmployerRequestValidation.cs`, `API Graphql/Services/Interfaces/IUnitOfWork.cs`
- [ ] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Pagination/OffsetCursor.cs`, `API Graphql/Services/Repositories/UnitOfWork.cs`, `API Graphql/Services/Users/IUsersService.cs`
- [ ] T010 [US1] Micro-lote 09 (2 arch.) — aplicar estándar Modo `L` en: `API Graphql/Services/Users/PublicRegistrationPolicy.cs`, `API Graphql/Services/Users/UsersService.cs`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [ ] T011 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [ ] T012 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación
- [ ] T013 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 232 (B2)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [ ] T014 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [ ] Todos los micro-lotes cubren exactamente los 26 archivos del inventario (`0` cambios fuera de alcance)
- [ ] Compilación, pruebas focalizadas y `git diff --check` en `PASS`
- [ ] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO`
- [ ] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [ ] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec