# Implementation Plan: Spec 230 — Gobernanza de Claridad de Código, Higiene M0 y Pilotos

**Feature directory:** `specs/230-code-clarity-governance-and-hygiene`
**Branch:** `feature/2026-12-08-code-clarity-final-polish` *(rama dedicada desde `847f36c`, preservando `release/2026-11-19-etapa-final-code-freeze` intacta hasta Spec 243)*
**Date:** 2026-12-08
**Specification:** [spec.md](./spec.md)
**Risk:** LOW
**Code Freeze impact:** Explicitly approved final polish scope on dedicated branch

## 1. Summary
Establece la base normativa y operativa del programa de claridad de código (Specs 230–243): ejecuta dos pilotos de riesgo mínimo (1 utilidad frontend + 1 controlador backend en modo `L`), valida el criterio de `0` cambios funcionales, incorpora el Principio XI en `.specify/memory/constitution.md` (`v2.2.0`), cierra documentalmente la higiene M0 y asegura la regla de minuta obligatoria en `docs/audit/DEVELOPMENT_LOG.md` + `speckit-stabilize` tras cada spec.

## 2. Technical Context
| Concern | Decision for this feature |
|---|---|
| Backend | .NET 8 / ASP.NET Core — solo piloto `MessageAttachmentsController.cs` (modo `L`) |
| Frontend | React 18 / Vite 8 — solo piloto `safeInternalPath.js` (modo `L`) |
| Persistence | Sin cambios (`0` migraciones, `0` cambios EF Core) |
| GraphQL | Sin cambios de schema |
| Testing | `safeInternalPath.test.js` + `PrivateMessageAttachmentTests` + builds + `oxlint@1.94.0` + `speckit-stabilize` |
| Governance | `.specify/memory/constitution.md` (`v2.1.0 -> v2.2.0`), `AGENTS.md`, `GUIA_SPECKIT.md` |

## 3. Constitution Check
| Principle | Pre-design | Post-design | Plan evidence / decision |
|---|---|---|---|
| I–VI. Arquitectura, seguridad, datos, sesión, rendimiento | PASS | PASS | Sin cambios de lógica, contratos ni rendimiento en runtime |
| VII. Evidence and release truth | PASS | PASS | Tests focalizados, builds, `oxlint`, `speckit-stabilize` y cotejo de citas |
| IX. Single-spec execution | PASS | PASS | Única spec activa en `.specify/feature.json`; `speckit-stabilize` antes de pasar a Spec 231 |
| X. 3-pool routing & preventive context | PASS | PASS | `gpt-6.2-sol` (pilotos) + Local AGY (validación/log) + `gpt-6.2-astra` (`R2` constitucional) + `/compact` |