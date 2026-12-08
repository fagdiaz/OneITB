# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Include the validation needed to prove the acceptance scenarios. Compilation
alone is insufficient for GraphQL contracts, persistence, authentication, or browser flows.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend (.NET 8 / EF Core / HotChocolate)**: `API Graphql/Domain/`, `API Graphql/Data/`, `API Graphql/Services/`, `API Graphql/OneITB/`, `API Graphql/Tests/Services.Tests/`
- **Frontend (React 18 / Vite 8 / Apollo 3.7)**: `FrontEnd/OneItb-FE/src/`
- **Documentation & Scripts**: `docs/`, `scripts/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project structure per implementation plan
- [ ] T002 Initialize [language] project with [framework] dependencies
- [ ] T003 [P] Configure linting and formatting tools

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T004 Setup database schema and migrations framework
- [ ] T005 [P] Implement authentication/authorization framework
- [ ] T006 [P] Setup API routing and middleware structure

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) 🎯 MVP

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Implementation for User Story 1

- [ ] T007 [P] [US1] Create or update `[Entity1]` in `API Graphql/Domain/Entities/[Entity1].cs` and configure `API Graphql/Data/OneItbContext.cs`
- [ ] T010 [US1] Implement `[Service]` in `API Graphql/Services/[Area]/[Service].cs` and cover with xUnit tests in `API Graphql/Tests/Services.Tests/`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T011 [P] Documentation updates in docs/
- [ ] T012 Code cleanup and refactoring
- [ ] T013 Run quickstart.md validation
- [ ] T014 Run the applicable backend and frontend build commands
- [ ] T015 Execute the affected GraphQL or browser flow end to end
- [ ] T016 Record the executed validation evidence in this feature
- [ ] T017 Recalculate `docs/project_docs/ROADMAP.md` from its checklists
- [ ] T018 Insert one feature entry at the top of `docs/audit/DEVELOPMENT_LOG.md`
- [ ] T019 Verify `DEVELOPMENT_LOG.md` is ordered newest to oldest
- [ ] T020 Update `docs/audit/DOCUMENTATION_STATUS.md` when status or canonical docs changed

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
- **Polish (Final Phase)**: Depends on all desired user stories being complete

## Definition Of Done

- [ ] All required tasks are marked `[X]`
- [ ] Acceptance scenarios were validated with recorded evidence
- [ ] Backend and frontend builds pass when affected (`dotnet build -c Release`, `npm.cmd run build`)
- [ ] Core test suites (`dotnet test` filtered + `npm.cmd run test -- --run`) and `oxlint@1.94.0` pass; SQL concurrency reported separately when applicable
- [ ] `dotnet ef migrations has-pending-model-changes` reports zero model drift when EF Core is touched
- [ ] GraphQL schema and operation names match when affected
- [ ] Persistence survives reload when the feature stores data
- [ ] `speckit-stabilize` preflight passes (9/9 gates) on the target SHA
- [ ] `ROADMAP.md` reflects checklist evidence
- [ ] `DEVELOPMENT_LOG.md` contains exactly one new feature entry at the top
- [ ] Every log entry is ordered newest to oldest
- [ ] Unverified or blocked behavior is not reported as complete
