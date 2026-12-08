# Estructura y Gobernanza de Ramas Git - OneITB23

**Fecha de Normalización:** 2026-12-07<br>
**Estado:** Release Candidate Académico (117/117 Alcance Completo · Code Freeze Operativo)<br>
**Repositorio Oficial:** `https://github.com/fagdiaz/OneITB.git`

---

## 1. Referencias para reproducir el corte

| Referencia | SHA / Tag | Uso |
| --- | --- | --- |
| `origin/release/2026-11-19-etapa-final-code-freeze` (rama activa) | `e3d1421` (corte vigente al 07/12/2026) | Rama activa de cierre académico: hardening GraphQL + auditoría `A1–A3` (`8952144`), recibos `837/837` + `11/11` SQL (`305fe2b`/`55156ca`), Memoria `v3.2` (`882a797`) e instalador guiado/offline Windows (`7ca8fb6`/`e3d1421`). |
| Tag canónico `v1.0.0-rc` (objeto `9faddd9` en `origin`) | `d806822102eb7eec7542318c3d134eadadd390ea` | Corte histórico inmutable del Release Candidate (`CF-01`–`CF-06`, 785 pruebas core; anclado al corte de código ensayado `37ed3608887f3871a8ca2c555004ab63fd6d1e6a` y ratificado en `RATIFICACION_TAG_ORIGIN_RC_2026-11-18.md`). |
| `origin/feature/2026-11-01-debugger-cv-builder` *(antecedente)* | `d8e45c2c49da801a076fab1d6e3a6245ce086be3` | Rama histórica de integración previa a `release/2026-11-19-etapa-final-code-freeze` (`GOB-12`–`GOB-14`). |
| `origin/release/candidate-2026` *(antecedente)* | `2292985dab194e1beab4da283ca1d5d901e7b517` | Referencia nominal temprana de RC (equivalente a `codex/199-ux-b2b-academic-onboarding`). |

Para reproducir la rama activa desde una **copia nueva**:

```powershell
git clone --branch release/2026-11-19-etapa-final-code-freeze https://github.com/fagdiaz/OneITB.git OneITB23-revision
git -C OneITB23-revision rev-parse HEAD
```

Para inspeccionar el tag inmutable `v1.0.0-rc`, utilizar `git checkout v1.0.0-rc`.
Las ramas pueden avanzar. La mesa prevista para el 07/08/2026 no se realizó; la convocatoria oficial vigente quedó aceptada en SIU Guaraní para el **viernes 11/12/2026, 18:00–22:00** (Tercer Turno Diciembre 2026 · PP3 Regular TN · ISFT N.º 197 Sede Avellaneda).

---

## 2. Tags Canónicos (Hitos Registrados)

Para evitar la proliferación de ramas muertas en GitHub, los hitos clave están grabados mediante Git Tags inmutables:

* **`v1.0.0-rc`**: Tag anotado oficial de Release Candidate (`CF-06`, sobre `d806822` / código `37ed360`, objeto `9faddd9` verificado en `origin`).
* **`v1.0.0-rc.1-2026-10-31`**: Release Candidate preliminar consolidado tras el preflight de 8 compuertas (`speckit-stabilize`).
* **`hpt-2026-10-30-multi-agent-merge`** *(hito histórico)*: Integración distribuida (PC + Notebook Dell).
* **`hpt-2026-08-08-feature-complete`** *(hito histórico)*: Alcance funcional 117/117 completado (cierre Spec 198).

---

## 3. Depuración de Ramas Efímeras

Se han eliminado de `origin` (GitHub) las ramas temporales que ya fueron 100% integradas y verificadas:
- `feature/mod-admin-academic` ➔ *Fusionada en `1b1c00e` (Eliminada)*
- `feature/mod-chat-refactor` ➔ *Fusionada en `6104378` (Eliminada)*
- `feature/mod-jobs-hardening` ➔ *Fusionada en `1b1c00e` (Eliminada)*
- `feature/ui-academic-admin-hardening` ➔ *Fusionada en `f13819d` (Eliminada)*
- `feature/ui-auth-profile-hardening` ➔ *Fusionada en `f13819d` (Eliminada)*
- `sync/notebook-transfer` ➔ *Transferencia temporal (Eliminada)*

---

## 4. Convención de Nombres para Futuras Ramas

Cuando un agente o desarrollador deba implementar un arreglo o módulo:

```text
feature/<año>-<mes>-<dia>-<modulo>
```
*Ejemplo:* `feature/2026-11-01-debugger-cv-builder`

1. **Base de despegue:** Partir del SHA de integración acordado para la spec y verificarlo con `git rev-parse` antes de crear la rama.
2. **Ciclo de vida:** Tras ser aprobada y mergeada sin conflictos, la rama remota se elimina para mantener limpio el árbol de GitHub.
