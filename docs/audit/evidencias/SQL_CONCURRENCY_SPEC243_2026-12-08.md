# Evidencia Opt-In de Concurrencia SQL Server 2022 (`GOB12SqlConcurrency`) — Cierre Programa `Specs 230–243` (`Spec 243`)

- **Fecha de ejecución:** 2026-12-08 20:03 (ART)
- **Rama:** `feature/2026-12-08-code-clarity-final-polish`
- **SHA exacto evaluado (árbol limpio `WorkingTreeClean: true`):** `c629460aa4c576aefc7dc7c41c0c59659204c38d` (mismo SHA que `PREFLIGHT_CERTIFIED_SPEC243_2026-12-08.json`; modelo EF Core `39` entidades / `67` FKs / `38` migraciones con `0` cambios ni drift respecto de `847f36c` y `305fe2b`)
- **Motor SQL real:** Microsoft SQL Server 2022 en contenedor Docker `oneitb23-sql` (`puerto 1433`, base desechable `OneITB_GOB12_<GUID>` creada y eliminada automáticamente por `Gob12SqlFixture`; conexión construida en memoria desde `dotnet user-secrets` vía `ONEITB_GOB12_SQL_ADMIN` sin credenciales en repositorio ni logs, limpiada en `finally`; contenedor detenido al finalizar)
- **Comando ejecutado:**
  ```powershell
  # ONEITB_RUN_GOB12_SQL=true y ONEITB_GOB12_SQL_ADMIN en memoria desde dotnet user-secrets (eliminadas en finally)
  dotnet test "API Graphql/Tests/Services.Tests/Services.Tests.csproj" -c Release --no-build --filter "Category=GOB12SqlConcurrency" --verbosity normal
  ```
- **Resultado:** **`11 / 11` PASS (`0` fallidas, `0` omitidas)** en `23,20 s` (`EXIT=0`), reportado por separado de la regresión ordinaria `837/837` core (`417` xUnit + `420` Vitest en `72` suites) conforme a la Constitución `v2.2.0` §IX.

## Detalle de Casos Verificados (`11 / 11`)

1. `SectionGradeSqlRaceTests.SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter(secondIsAdmin: False)` — **PASS** (`1 s`)
2. `SectionGradeSqlRaceTests.SameVersionBothValidated_BarrierBeforeSave_RowVersionRejectsLateWriter(secondIsAdmin: True)` — **PASS** (`364 ms`)
3. `SectionGradeSqlRaceTests.CurrentVersionAndAlreadyStaleVersion_OnlyCurrentWriterPersists(secondIsAdmin: False)` — **PASS** (`533 ms`)
4. `SectionGradeSqlRaceTests.CurrentVersionAndAlreadyStaleVersion_OnlyCurrentWriterPersists(secondIsAdmin: True)` — **PASS** (`480 ms`)
5. `SectionGradeSqlRaceTests.SqlControl_TwoTrackedCopies_RejectStaleUpdateAndPreserveWinningScore` — **PASS** (`299 ms`)
6. `PrivateUploadSqlRaceTests.OneUpload_TwoClientIds_ExactlyOneAtomicWinner(differentRecipients: False)` — **PASS** (`6 s`)
7. `PrivateUploadSqlRaceTests.OneUpload_TwoClientIds_ExactlyOneAtomicWinner(differentRecipients: True)` — **PASS** (`4 s`)
8. `PrivateUploadSqlRaceTests.SameClientMessageId_ConcurrentIdenticalCalls_ReturnTheSameOriginal(withUpload: True)` — **PASS** (`2 s`)
9. `PrivateUploadSqlRaceTests.SameClientMessageId_ConcurrentIdenticalCalls_ReturnTheSameOriginal(withUpload: False)` — **PASS** (`1 s`)
10. `PrivateUploadSqlRaceTests.SameClientMessageId_DifferentRecipients_ExactlyOneWinnerAndOneRejection` — **PASS** (`616 ms`)
11. `PrivateUploadSqlRaceTests.SqlCatalog_EnforcesFilteredIdempotencyAndUniqueAttachmentConsumption` — **PASS** (`159 ms`)
