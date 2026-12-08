# Tasks: Spec 241 — Frontend F5 — Componentes de Muro Social, Chat Realtime y Notificaciones

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)
**Modo**: `L` · **Archivos exactos**: **30** · **Micro-lotes (1–3 archivos)**: **10** · **Auditor `R2`**: `gpt-6.2-astra`

## Phase 1: Activación y Baseline
- [x] T001 Confirmar cierre de la spec anterior, activar `specs/241-code-clarity-fe-social-chat-notifications` en `.specify/feature.json` y verificar árbol limpio en `feature/2026-12-08-code-clarity-final-polish`

## Phase 2: Micro-Lotes Quirúrgicos (Codex `gpt-6.2-sol`, `high`, Modo `L`)
- [x] T002 [US1] Micro-lote 01 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/chat/chatCache.js`, `FrontEnd/OneItb-FE/src/Components/chat/ChatSidebar.jsx`, `FrontEnd/OneItb-FE/src/Components/chat/ChatWindow.jsx`
- [x] T003 [US1] Micro-lote 02 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/chat/MiniChatWidget.jsx`, `FrontEnd/OneItb-FE/src/Components/chat/PrivateAttachmentDraft.jsx`, `FrontEnd/OneItb-FE/src/Components/chat/PrivateAttachmentView.jsx`
- [x] T004 [US1] Micro-lote 03 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/chat/PrivateChat.jsx`, `FrontEnd/OneItb-FE/src/Components/chat/useChatSubscription.js`, `FrontEnd/OneItb-FE/src/Components/notifications/NotificationBell.jsx`
- [x] T005 [US1] Micro-lote 04 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/notifications/NotificationPreferencesModal.jsx`, `FrontEnd/OneItb-FE/src/Components/notifications/NotificationProvider.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/AttachmentDraftPicker.jsx`
- [x] T006 [US1] Micro-lote 05 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/publication/CommentThread.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/ExpandableText.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/Feed.jsx`
- [x] T007 [US1] Micro-lote 06 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/publication/FeedPaginationControls.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/MediaAttachment.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/MediaComponent.jsx`
- [x] T008 [US1] Micro-lote 07 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/publication/MediaGalleryModal.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/MediaGrid.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/MediaViewerModal.jsx`
- [x] T009 [US1] Micro-lote 08 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/publication/MentionText.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/ModerationReasonModal.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/PdfFirstPageThumbnail.jsx`
- [x] T010 [US1] Micro-lote 09 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/publication/ReactionUsersModal.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/RichPublicationText.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/sharePostLink.js`
- [x] T011 [US1] Micro-lote 10 (3 arch.) — aplicar estándar Modo `L` en: `FrontEnd/OneItb-FE/src/Components/publication/SilenceUserModal.jsx`, `FrontEnd/OneItb-FE/src/Components/publication/UserAvatar.jsx`, `FrontEnd/OneItb-FE/src/Components/social/FollowButton.jsx`

## Phase 3: Validación Local, Auditoría Codex `R2`, Minuta, `speckit-stabilize` y `/compact`
- [x] T012 Ejecutar el comando de verificación del módulo (`plan.md §4`) y `git diff --check` confirmando `0` errores y `0` archivos fuera del inventario
- [x] T013 Ejecutar auditoría breve `read-only` con **Codex (`gpt-6.2-astra`, `high`)** sobre el diff del módulo y resolver cualquier observación
- [x] T014 **MINUTA OBLIGATORIA:** registrar el cierre de **Spec 241 (F5)** en el tope de `docs/audit/DEVELOPMENT_LOG.md` (archivos tocados, modo `L`, pruebas corridas y dictamen de Codex; sin alterar historial previo)
- [x] T015 Marcar las tareas previas `[x]`, ejecutar `speckit-stabilize` (`preflight_stabilize.ps1 -RunTests $true -Certify -AuthorizedBranch "feature/2026-12-08-code-clarity-final-polish"), ejecutar `/compact` preventivo y esperar autorización explícita del titular para commit / siguiente spec

## Definition Of Done
- [x] Todos los micro-lotes cubren exactamente los 30 archivos del inventario (`0` cambios fuera de alcance)
- [x] Compilación, pruebas focalizadas, ``oxlint@1.94.0`` y `git diff --check` en `PASS`
- [x] Breve auditoría `read-only` de **Codex (`gpt-6.2-astra`, `high`)** en `RATIFICADO`
- [x] **Minuta registrada** inmediatamente debajo del encabezado de `docs/audit/DEVELOPMENT_LOG.md`
- [x] `speckit-stabilize` (9/9) en `PASS` sobre `feature/2026-12-08-code-clarity-final-polish` y `/compact` ejecutado antes de activar la siguiente spec