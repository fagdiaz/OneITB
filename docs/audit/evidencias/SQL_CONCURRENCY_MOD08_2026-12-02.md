# Evidencia Opt-In de Concurrencia SQL Server 2022 (`GOB12SqlConcurrency`) — Cierre `MOD-08` + Hardening GraphQL

- **Fecha de ejecución:** 2026-12-02 14:02 (ART)
- **Rama:** `release/2026-11-19-etapa-final-code-freeze`
- **SHA exacto evaluado (árbol limpio `WorkingTreeClean: true`):** `1b92b588f7c9474f809d4a6f7b0e217eeeb4a867` (mismo SHA que `PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`; modelo EF Core `39` entidades / `67` FKs / `38` migraciones `100 %` sin cambios ni drift respecto de `37ed360`, con endurecimiento quirúrgico del esquema/privacidad GraphQL)
- **Motor SQL real:** Microsoft SQL Server 2022 en contenedor Docker `oneitb23-sql` (`Up`, `healthy`, puerto `1433`, base desechable creada/eliminada automáticamente por `Gob12SqlFixture`; conexión obtenida dinámicamente desde `dotnet user-secrets` vía `ONEITB_GOB12_SQL_ADMIN` sin credenciales en repositorio ni logs)
- **Comando ejecutado:**
  ```powershell
  # ONEITB_RUN_GOB12_SQL=true y ONEITB_GOB12_SQL_ADMIN desde dotnet user-secrets (en memoria de proceso)
  dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-build --filter "Category=GOB12SqlConcurrency" --verbosity normal
  ```
- **Resultado:** **`11 / 11` PASS (`0` fallidas, `0` omitidas)** en `16,61 s` (`EXIT=0`), reportado por separado de la regresión ordinaria `829/829` core (`409` xUnit + `420` Vitest en `72` suites) conforme a la Constitución `v2.1.0` §IX.

## Detalle de Casos Verificados (`11 / 11`)

1. `SectionGradeSqlRaceTests.SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter(secondIsAdmin: False)` — **PASS** (`566 ms`)
2. `SectionGradeSqlRaceTests.SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter(secondIsAdmin: True)` — **PASS** (`172 ms`)
3. `SectionGradeSqlRaceTests.CurrentVersionAndAlreadyStaleVersion_OnlyCurrentWriterPersists(secondIsAdmin: False)` — **PASS** (`221 ms`)
4. `SectionGradeSqlRaceTests.CurrentVersionAndAlreadyStaleVersion_OnlyCurrentWriterPersists(secondIsAdmin: True)` — **PASS** (`211 ms`)
5. `SectionGradeSqlRaceTests.SqlControl_TwoTrackedCopies_RejectStaleUpdateAndPreserveWinningScore` — **PASS** (`118 ms`)
6. `PrivateUploadSqlRaceTests.OneUpload_TwoClientIds_ExactlyOneAtomicWinner(differentRecipients: False)` — **PASS** (`4 s`)
7. `PrivateUploadSqlRaceTests.OneUpload_TwoClientIds_ExactlyOneAtomicWinner(differentRecipients: True)` — **PASS** (`4 s`)
8. `PrivateUploadSqlRaceTests.SameClientMessageId_ConcurrentIdenticalCalls_ReturnTheSameOriginal(withUpload: True)` — **PASS** (`2 s`)
9. `PrivateUploadSqlRaceTests.SameClientMessageId_ConcurrentIdenticalCalls_ReturnTheSameOriginal(withUpload: False)` — **PASS** (`1 s`)
10. `PrivateUploadSqlRaceTests.SameClientMessageId_DifferentRecipients_ExactlyOneWinnerAndOneRejection` — **PASS** (`620 ms`)
11. `PrivateUploadSqlRaceTests.SqlCatalog_EnforcesFilteredIdempotencyAndUniqueAttachmentConsumption` — **PASS** (`167 ms`)
