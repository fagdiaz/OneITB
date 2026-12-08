# Estado Vivo de Sesión Modular y Protocolo Anti-Pérdida de Contexto — OneITB23

**Última actualización:** 2026-12-07 (Reconciliación `v3.2`, corte certificado `305fe2b`/`55156ca` e instalador Windows `7ca8fb6`/`e3d1421`)
**Rama activa:** `release/2026-11-19-etapa-final-code-freeze` (`HEAD e3d1421`; recibos `837/837` + `11/11` SQL certificados sobre árbol limpio `305fe2b` en `55156ca`)
**Marco operativo:** Constitución `v2.1.0` (Enmienda Minor 3-Pools `GOB-20261201-03` sobre base `v2.0.0` ratificada en `GOB-20261201-01-R2`) · **Mesa oficial:** viernes `11/12/2026`, `18:00–22:00` (SIU Guaraní)

---

## 1. Tablero de Cierre de Módulos (`MOD-00` a `MOD-08` + Actualización `v3.2`)

*(Nota de trazabilidad: los dossiers individuales `MOD-00`..`MOD-07` se conservan como actas históricas de su fase original; este tablero refleja el estado vivo consolidado al `2026-12-07`.)*

| Módulo | Estado consolidado (`2026-12-07`) | Evidencia / Artefactos en disco | Observación / Próxima compuerta |
|---|---|---|---|
| **MOD-00** | **COMPLETADO (`6/6` ROLES PASS EN VIVO)** | [MOD-00_CHECKLIST_QA_5_ROLES.md](./MOD-00_CHECKLIST_QA_5_ROLES.md) | `0` errores consola/GraphQL en recorrido de los 6 roles; posteriormente se integró hardening GraphQL + `A1–A3` (`d715598`, `8952144`) con `0` cambios en modelo EF Core. |
| **MOD-01** | **COMPLETADO Y ACTUALIZADO A `v3.2`** | [MOD-01_ESTADO_Y_CIFRAS.md](./MOD-01_ESTADO_Y_CIFRAS.md), [FIGURE_MANIFEST.md](../diagramas_fuente/FIGURE_MANIFEST.md) `v3.2` | **30 figuras APA 7**, versión vigente **`v3.2`**, cifras certificadas **`837/837` core + `11/11` SQL**. |
| **MOD-02** | **COMPLETADO (QA VISUAL PASS)** | [MOD-02_INFOGRAFIAS.md](./MOD-02_INFOGRAFIAS.md), `oneitb-infografia-v3.png` (`2480×3508`), `01-*.png` | Binarios legacy huérfanos retirados con `git rm` en `5ea6b18`. |
| **MOD-03** | **COMPLETADO (QA VISUAL PASS)** | [MOD-03_DIAGRAMAS_Y_DF04.md](./MOD-03_DIAGRAMAS_Y_DF04.md), `generate-df04-diagrams.mjs`, `07a–07c` (`2720×3440`), `07d`, `06`, `11–13` | 39 entidades / 67 FKs verificadas contra EF Core; 16 binarios legacy retirados. |
| **MOD-04** | **COMPLETADO (`11` CAPTURAS EN `v3.2`)** | [MOD-04_GUION_CAPTURAS_HD.md](./MOD-04_GUION_CAPTURAS_HD.md), `assets/mockups/mockup-01..10.png` + `mockup-05b-cv-ats-ejemplo.png` | En `882a797` se añadió `Figura 19` (`mockup-05b-cv-ats-ejemplo.png`) y se actualizó `mockup-02-registro.png`. |
| **MOD-05A** | **COMPLETADO Y ENDURECIDO** | [MOD-05A_TOOLCHAIN_REPRODUCIBLE.md](./MOD-05A_TOOLCHAIN_REPRODUCIBLE.md), `scripts/docs-build/`, [GUIA_MAQUETACION_FINAL.md](../GUIA_MAQUETACION_FINAL.md) `v4.2` | `build-all.ps1`, `generate-df04-diagrams.mjs`, `sync-defense-deck.ps1`, `build-master-packet.mjs` verificados. |
| **MOD-05B** | **COMPLETADO (`v3.2` CONSOLIDADO)** | [MOD-05B_MEMORIA_APA7.md](./MOD-05B_MEMORIA_APA7.md), `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` | `39` entidades, `30` figuras APA 7, **`38` referencias**, portada con logo OneITB y mesa `11/12/2026`. |
| **MOD-06** | **`v3.0` CERRADA (`73` págs. PASS) · DELTA `v3.2` (`84` págs.) PENDIENTE** | [MOD-06_ACTA_VISUAL_V3_OFICIAL.md](./MOD-06_ACTA_VISUAL_V3_OFICIAL.md), `salida/OneITB23_Memoria_Tecnica_PP3_2026_v3_OFICIAL.{docx,pdf,provenance.json}` | `v3.2` PDF (`SHA-256: C0E19A7C...51E5C689B`, `84` págs., `2026-12-03`) figura con `EditorialAuditStatus: PENDIENTE_ACTAS_VISUALES_MOD06`; completar delta visual antes de `LG-01`. |
| **MOD-07** | **COMPLETADO (`14/14` SLIDES + PAQUETE MAESTRO `03/12`)** | [MOD-07_DEFENSA_TOOLCHAIN.md](./MOD-07_DEFENSA_TOOLCHAIN.md), `OneITB23-Defensa.pptx`, `OneITB23-Diapositivas.pdf` (`14/14` PASS), `OneITB23-Paquete-maestro.pdf` (`SHA-256: 8602A273...`) | `OneITB23-Paquete-maestro.pdf` regenerado `2026-12-03` con portada `v3.2` y mesa `11/12/2026`. |
| **MOD-08** | **TÉCNICO CERTIFICADO (`305fe2b`/`55156ca`) · LOGÍSTICO `[P]`** | [EXPORT_CHECKLIST.md](../EXPORT_CHECKLIST.md), `PREFLIGHT_CERTIFIED_MOD08_2026-12-02.json`, `SQL_CONCURRENCY_MOD08_2026-12-02.md`, `AUDITORIA_MODULAR_A1_A2_A3_2026-12-02.md`, `AUDITORIA_INSTALADOR_WORKSTATION_2026-12-02.md` | Cierre técnico `837/837` + `11/11` SQL ratificado; instalador guiado/offline (`7ca8fb6`/`e3d1421`) verificado en Dell; restan delta visual `v3.2`, ensayos `DF-08` y logística `LG-01..05`. |

---

## 2. Separación de Compuertas de Cierre

1. **Cierre Técnico (`MOD-00` + Hardening GraphQL + Auditoría Modular `A1–A3` + `MOD-08`):** `417/417` xUnit + `420/420` Vitest (`72` suites) = **`837/837` core** + **`11/11` `GOB12SqlConcurrency`** (SQL Server 2022) + smoke HTTP `6/6` Kestrel + `oxlint 0/0` + EF `0` drift (`39` entidades / `67` FKs / `38` migraciones) + `6/6` roles en vivo + preflight certificado `9/9` sobre árbol limpio (`305fe2b`/`55156ca`) + instalador Windows verificado en Dell (`e3d1421`).
2. **Cierre Editorial (`v3.2`):** `DOCUMENTO_BASE_PRACTICA_PROFESIONAL.md` (`v3.2`, `30` figs., `38` refs., mesa `11/12/2026`), `v3_OFICIAL.{docx,pdf}` (`84` págs.), `OneITB23-Defensa.pptx`/`Diapositivas.pdf` (`14/14`) y `OneITB23-Paquete-maestro.pdf` (`03/12`, `8602A273...`) sincronizados con `EXPORT_CHECKLIST.md`, `ROADMAP.md`, `CANDIDATE_MANIFEST_RC.md`, `DOCUMENTATION_STATUS.md` y `RUNBOOK_DEV.md`; resta únicamente el acta visual delta `MOD-06` sobre `v3.2` (`84` págs.) antes de imprenta.
3. **Cierre Logístico (`DF-08` + `LG-01..05`):** Conservado explícitamente `[ ] [P]` hasta ejecución presencial del titular para la mesa del **viernes 11/12/2026, 18:00–22:00** (2 ensayos cronometrados 22–25 min, copia impresa color encuadernada, notebook Dell + HDMI, pendrive saneado con kit offline y snapshot local).
