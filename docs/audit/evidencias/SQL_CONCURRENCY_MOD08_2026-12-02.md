# Evidencia Opt-In de Concurrencia SQL Server 2022 (`GOB12SqlConcurrency`) — Cierre `MOD-08`

- **Fecha de ejecución:** 2026-12-02 00:27 (ART)
- **Rama:** `release/2026-11-19-etapa-final-code-freeze`
- **SHA exacto evaluado (árbol limpio `WorkingTreeClean: true`):** `5b092845b8462e56825160046716a3119695a6f8` (mismo SHA que `PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`; código backend `API Graphql/` 100 % inmutable respecto de `37ed360`)
- **Motor SQL real:** Microsoft SQL Server 2022 en contenedor Docker `oneitb23-sql` (`Up`, `healthy`, puerto `1433`, base desechable creada/eliminada automáticamente por `Gob12SqlFixture`; conexión obtenida dinámicamente desde `dotnet user-secrets` vía `ONEITB_GOB12_SQL_ADMIN` sin credenciales en repositorio ni logs)
- **Comando ejecutado:**
  ```powershell
  # ONEITB_RUN_GOB12_SQL=true y ONEITB_GOB12_SQL_ADMIN desde dotnet user-secrets (en memoria de proceso)
  dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-build --filter "Category=GOB12SqlConcurrency" --verbosity normal
  ```
- **Resultado:** **`11 / 11` PASS (`0` fallidas, `0` omitidas)** en `15,50 s` (`EXIT=0`), reportado por separado de la regresión ordinaria `816/816` core conforme a la Constitución `v2.1.0` §IX.

## Detalle de Casos Verificados (`11 / 11`)

1. `SectionGradeSqlRaceTests.SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter(secondIsAdmin: False)` — **PASS** (`570 ms`)
2. `SectionGradeSqlRaceTests.SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter(secondIsAdmin: True)` — **PASS** (`166 ms`)
3. `SectionGradeSqlRaceTests.CurrentVersionAndAlreadyStaleVersion_OnlyCurrentWriterPersists(secondIsAdmin: False)` — **PASS** (`207 ms`)
4. `SectionGradeSqlRaceTests.CurrentVersionAndAlreadyStaleVersion_OnlyCurrentWriterPersists(secondIsAdmin: True)` — **PASS** (`200 ms`)
5. `SectionGradeSqlRaceTests.SqlControl_TwoTrackedCopies_RejectStaleUpdateAndPreserveWinningScore` — **PASS** (`112 ms`)
6. `PrivateUploadSqlRaceTests.OneUpload_TwoClientIds_ExactlyOneAtomicWinner(differentRecipients: False)` — **PASS** (`2 s`)
7. `PrivateUploadSqlRaceTests.OneUpload_TwoClientIds_ExactlyOneAtomicWinner(differentRecipients: True)` — **PASS** (`4 s`)
8. `PrivateUploadSqlRaceTests.SameClientMessageId_ConcurrentIdenticalCalls_ReturnTheSameOriginal(withUpload: True)` — **PASS** (`2 s`)
9. `PrivateUploadSqlRaceTests.SameClientMessageId_ConcurrentIdenticalCalls_ReturnTheSameOriginal(withUpload: False)` — **PASS** (`1 s`)
10. `PrivateUploadSqlRaceTests.SameClientMessageId_DifferentRecipients_ExactlyOneWinnerAndOneRejection` — **PASS** (`629 ms`)
11. `PrivateUploadSqlRaceTests.SqlCatalog_EnforcesFilteredIdempotencyAndUniqueAttachmentConsumption` — **PASS** (`158 ms`)
