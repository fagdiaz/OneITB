#!/usr/bin/env node
/**
 * scripts/docs-build/generate-df04-diagrams.mjs
 *
 * Generador reproducible y versionado de los 6 entregables DF-04 de OneITB23:
 *  - 3 vistas DER completas de las 39 entidades EF Core (13/13/13, 67 FKs verificadas contra
 *    OneItbContext.cs y OneItbContextModelSnapshot.cs) con conectores visuales ortogonales
 *    en notación Crow's Foot equivalentes entre el XML .drawio editable y el PNG >=300 DPI.
 *  - 3 gráficos de gestión (11 Cronograma Macro, 12 Calendario Scrum, 13 Red PERT).
 *
 * Legibilidad física A4 verificada:
 *  - Lienzo DER: 680 x 860 CSS px renderizado a 4x = 2720 x 3440 px (~446 DPI a 6.1 in).
 *  - Escala física a 6.1 in (439.2 pt): 0.6459 pt/px -> cabecera 12.6px (8.14 pt), atributos 10.6px (6.85 pt) nítidos a 446 DPI sin recortes.
 *
 * Uso:
 *   node scripts/docs-build/generate-df04-diagrams.mjs [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');
const DRAWIO_DIR = path.join(ROOT, 'docs/entrega_final/diagramas_fuente/drawio');
const OUT_DIR = path.join(ROOT, 'docs/entrega_final/diagramas');
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const DRY_RUN = process.argv.includes('--dry-run');

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// ============================================================================
// 1. EXACT 39-ENTITY EF CORE MODEL (13 / 13 / 13) VERIFIED AGAINST
//    API Graphql/Entities/Models/*.cs & OneItbContextModelSnapshot.cs
// ============================================================================
const GROUP_COLORS = {
  auth:    { bg: '#eff6ff', border: '#1d4ed8', headBg: '#1e3a8a', headTx: '#ffffff', edge: '#1d4ed8' },
  b2b:     { bg: '#fffbeb', border: '#b45309', headBg: '#92400e', headTx: '#ffffff', edge: '#b45309' },
  cv:      { bg: '#f0fdfa', border: '#0f766e', headBg: '#115e59', headTx: '#ffffff', edge: '#0f766e' },
  social:  { bg: '#eff6ff', border: '#0369a1', headBg: '#0c4a6e', headTx: '#ffffff', edge: '#0369a1' },
  mod:     { bg: '#fff7ed', border: '#c2410c', headBg: '#9a3412', headTx: '#ffffff', edge: '#c2410c' },
  chat:    { bg: '#eef2ff', border: '#4338ca', headBg: '#312e81', headTx: '#ffffff', edge: '#4338ca' },
  notif:   { bg: '#f0fdfa', border: '#0f766e', headBg: '#134e4a', headTx: '#ffffff', edge: '#0f766e' },
  cat:     { bg: '#eff6ff', border: '#1d4ed8', headBg: '#1e3a8a', headTx: '#ffffff', edge: '#1d4ed8' },
  acad:    { bg: '#f0fdf4', border: '#15803d', headBg: '#166534', headTx: '#ffffff', edge: '#15803d' },
  spec220: { bg: '#eef2ff', border: '#4338ca', headBg: '#3730a3', headTx: '#ffffff', edge: '#4338ca' },
  audit:   { bg: '#f8fafc', border: '#334155', headBg: '#0f172a', headTx: '#ffffff', edge: '#334155' },
  stub:    { bg: '#f1f5f9', border: '#64748b', headBg: '#475569', headTx: '#ffffff', edge: '#475569' },
};

const DER_SHEETS = [
  {
    id: '07a-der-identidad-cv-empleabilidad',
    title: 'DER OneITB23 (Vista 1/3) — Identidad, Seguridad, CV ATS y Empleo B2B',
    subtitle: '13 entidades propietarias (0 stubs) · EF Core 8.0.6 · Todas las FKs Restrict salvo Users→Accounts (Cascade)',
    entities: [
      // Left Column (7)
      { id: 'Accounts', table: 'dbo.Accounts', group: 'auth', col: 0, attrs: [
        'PK Id : uniqueidentifier · MagicLinkEnabled',
        'UX Email · PasswordHash : char(60)',
        'ExternalProvider · ExternalTenantId',
        'FailedLoginAttempts · LockoutEnd',
      ]},
      { id: 'MagicLinks', table: 'dbo.MagicLinks', group: 'auth', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK AccountId → Accounts.Id',
        'Token : nvarchar(256) [SHA-256]',
        'ExpiresAt · IsUsed · CreatedAt',
      ]},
      { id: 'UserCvExperiences', table: 'dbo.UserCvExperiences', group: 'cv', col: 0, attrs: [
        'PK Id : uniqueidentifier · FK UserId → Users',
        'Company · Role · StartDate · EndDate',
        'IsHidden · IX (UserId, SortOrder)',
      ]},
      { id: 'UserCvEducations', table: 'dbo.UserCvEducations', group: 'cv', col: 0, attrs: [
        'PK Id : uniqueidentifier · FK UserId → Users',
        'Institution · Degree · StartDate · EndDate',
        'IsHidden · IX (UserId, SortOrder)',
      ]},
      { id: 'UserCvProjects', table: 'dbo.UserCvProjects', group: 'cv', col: 0, attrs: [
        'PK Id : uniqueidentifier · FK UserId → Users',
        'Name · Role · Url · StartDate · EndDate',
        'IsHidden · IX (UserId, SortOrder)',
      ]},
      { id: 'UserCvSkills', table: 'dbo.UserCvSkills', group: 'cv', col: 0, attrs: [
        'PK Id : uniqueidentifier · FK UserId → Users',
        'Name · Level · IsHidden · IX SortOrder',
      ]},
      { id: 'UserCvLanguages', table: 'dbo.UserCvLanguages', group: 'cv', col: 0, attrs: [
        'PK Id : uniqueidentifier · FK UserId → Users',
        'Name · Level · IsHidden · IX SortOrder',
      ]},
      // Right Column (6)
      { id: 'Users', table: 'dbo.Users', group: 'auth', col: 1, attrs: [
        'PK,FK Id : uniqueidentifier → Accounts (1:1)',
        'FirstName · LastName · Role : varchar(20)',
        'Biography · AvatarUrl · LinkedIn · Phone',
        'IsActive · IsPublicProfile · MutedUntil',
      ]},
      { id: 'EmployerRequests', table: 'dbo.EmployerRequests', group: 'b2b', col: 1, attrs: [
        'PK Id : uniqueidentifier',
        'FK ProcessedByAdminId, ProvisionedUserId',
        'CompanyName · ContactName · UX_F Email/TaxId',
        'Status · EmailDeliveryStatus · RV RowVersion',
      ]},
      { id: 'EmployerOnboardingOutboxMessages', table: 'dbo.EmployerOnboardingOutboxMessages', group: 'b2b', col: 1, smallHead: true, attrs: [
        'PK Id : uniqueidentifier',
        'FK,UX EmployerRequestId → EmployerRequests',
        'Status · Attempts · NextAttemptAt',
        'LeaseExpiresAt · ProcessedAt · RV RowVersion',
      ]},
      { id: 'JobOffers', table: 'dbo.JobOffers', group: 'b2b', col: 1, attrs: [
        'PK Id : uniqueidentifier · FK EmployerId',
        'Title · Company · Location · Description',
        'IsActive · CreatedAt · IX (IsActive, CreatedAt)',
      ]},
      { id: 'JobApplications', table: 'dbo.JobApplications', group: 'b2b', col: 1, attrs: [
        'PK Id : uniqueidentifier',
        'FK,UX JobOfferId · FK,UX ApplicantId',
        'Status : varchar · AppliedAt',
      ]},
      { id: 'JobApplicationCvs', table: 'dbo.JobApplicationCvs', group: 'b2b', col: 1, badge: 'NUEVA', attrs: [
        'PK,FK ApplicationId → JobApplications',
        'SchemaVersion : int · CapturedAtUtc',
        'PayloadJson : nvarchar(max) [CK ISJSON=1]',
      ]},
    ],
    relations: [
      { from: 'Accounts', to: 'Users', start: 'one', end: 'one', label: '1:1 Casc.', color: '#1d4ed8' },
      { from: 'Accounts', to: 'MagicLinks', start: 'one', end: 'many', label: '1:N', color: '#1d4ed8', side: 'left' },
      { from: 'Users', to: 'EmployerRequests', start: 'zeroOne', end: 'many', label: '0..1:N', color: '#b45309', side: 'right' },
      { from: 'EmployerRequests', to: 'EmployerOnboardingOutboxMessages', start: 'one', end: 'zeroOne', label: '1:0..1', color: '#b45309', side: 'right' },
      { from: 'Users', to: 'JobOffers', start: 'one', end: 'many', label: '1:N', color: '#b45309', side: 'right' },
      { from: 'JobOffers', to: 'JobApplications', start: 'one', end: 'many', label: '1:N', color: '#b45309', side: 'right' },
      { from: 'Users', to: 'JobApplications', start: 'one', end: 'many', label: '1:N', color: '#b45309' },
      { from: 'JobApplications', to: 'JobApplicationCvs', start: 'one', end: 'zeroOne', label: '1:0..1', color: '#b45309', side: 'right' },
      { from: 'Users', to: 'UserCvExperiences', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
      { from: 'Users', to: 'UserCvEducations', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
      { from: 'Users', to: 'UserCvProjects', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
      { from: 'Users', to: 'UserCvSkills', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
      { from: 'Users', to: 'UserCvLanguages', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
    ],
  },
  {
    id: '07b-der-social-mensajeria-moderacion',
    title: 'DER OneITB23 (Vista 2/3) — Comunidad Social, Chat, Moderación y Notif.',
    subtitle: '13 entidades propietarias + 2 refs. externas (Users [07a], Subjects [07c]) · Todas las FKs Restrict',
    entities: [
      // Left Column (8 — compact stubs + social)
      { id: 'Users_Ref', table: 'ref: dbo.Users [Vista 07a]', group: 'stub', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'Hub: Autor / Emisor / Receptor / Actor',
      ]},
      { id: 'Subjects_Ref', table: 'ref: dbo.Subjects [Vista 07c]', group: 'stub', col: 0, attrs: [
        'PK Id : int IDENTITY (Ref. externa Inquiries)',
      ]},
      { id: 'Inquiries', table: 'dbo.Inquiries', group: 'social', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK UserId → Users · FK SubjectId : int',
        'Title · Content · PublishDate',
        'QF IsActive · IsHiddenByModerator',
      ]},
      { id: 'Comments', table: 'dbo.Comments', group: 'social', col: 0, attrs: [
        'PK Id : uniqueidentifier · AK (Id, InquiryId)',
        'FK InquiryId · FK UserId · FK ParentCommentId',
        'FK ReplyToUserId · Content · FileUrl',
        'QF IsActive · IsHiddenByModerator',
      ]},
      { id: 'SocialAttachments', table: 'dbo.SocialAttachments', group: 'social', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK InquiryId (0..1) · FK CommentId (0..1) [XOR]',
        'FileUrl · OriginalFileName · Size : bigint',
      ]},
      { id: 'Reactions', table: 'dbo.Reactions', group: 'social', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK,UX InquiryId · FK,UX UserId · CreatedAt · QF',
      ]},
      { id: 'CommentReactions', table: 'dbo.CommentReactions', group: 'social', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK,UX CommentId · FK,UX UserId · CreatedAt · QF',
      ]},
      { id: 'UserInteractions', table: 'dbo.UserInteractions', group: 'social', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK,UX ObserverId · FK,UX TargetId · UX Type',
      ]},
      // Right Column (7 — mod, chat, notif)
      { id: 'CommunityReports', table: 'dbo.CommunityReports', group: 'mod', col: 1, attrs: [
        'PK Id : uniqueidentifier · FK ReporterId',
        'FK InquiryId · FK (CommentId, InquiryId) → AK',
        'UX_F Pending · Reason · Status · QF',
      ]},
      { id: 'ModerationAudits', table: 'dbo.ModerationAudits', group: 'mod', col: 1, attrs: [
        'PK Id : uniqueidentifier',
        'FK ActorUserId · TargetUserId · TargetInquiryId',
        'FK TargetCommentId · TargetReportId',
        'Action · Summary · CreatedAt',
      ]},
      { id: 'Messages', table: 'dbo.Messages', group: 'chat', col: 1, attrs: [
        'PK Id : uniqueidentifier · UX_F ClientMessageId',
        'FK SenderId · FK ReceiverId',
        'Content (nullable) · SentAt · IsRead',
      ]},
      { id: 'PrivateUploads', table: 'dbo.PrivateUploads', group: 'chat', col: 1, badge: 'NUEVA', attrs: [
        'PK Id : uniqueidentifier · FK OwnerId → Users',
        'StorageKey · FileName · ContentType',
        'ByteSize : bigint · IsConsumed · ExpiresAtUtc',
      ]},
      { id: 'MessageAttachments', table: 'dbo.MessageAttachments', group: 'chat', col: 1, badge: 'NUEVA', attrs: [
        'PK Id : uniqueidentifier',
        'FK MessageId · FK,UX UploadId → PrivateUploads',
        'FileName · ContentType · ByteSize · OrderIndex',
      ]},
      { id: 'Notifications', table: 'dbo.Notifications', group: 'notif', col: 1, attrs: [
        'PK Id : uniqueidentifier · FK UserId',
        'FK RelatedInquiryId · UX_F GroupKey',
        'AggregateCount · Type · IsRead · RowVersion',
      ]},
      { id: 'NotificationPreferences', table: 'dbo.NotificationPreferences', group: 'notif', col: 1, attrs: [
        'PK Id : uniqueidentifier',
        'FK,UX UserId · UX Type · IsEnabled · UpdatedAt',
      ]},
    ],
    relations: [
      { from: 'Users_Ref', to: 'Inquiries', start: 'one', end: 'many', label: '1:N', color: '#0369a1', side: 'left' },
      { from: 'Subjects_Ref', to: 'Inquiries', start: 'one', end: 'many', label: '1:N', color: '#0369a1', side: 'left' },
      { from: 'Inquiries', to: 'Comments', start: 'one', end: 'many', label: '1:N', color: '#0369a1', side: 'left' },
      { from: 'Inquiries', to: 'SocialAttachments', start: 'zeroOne', end: 'many', label: 'XOR', color: '#0369a1', side: 'left' },
      { from: 'Comments', to: 'SocialAttachments', start: 'zeroOne', end: 'many', label: 'XOR', color: '#0369a1', side: 'left' },
      { from: 'Inquiries', to: 'Reactions', start: 'one', end: 'many', label: '1:N', color: '#0369a1', side: 'left' },
      { from: 'Comments', to: 'CommentReactions', start: 'one', end: 'many', label: '1:N', color: '#0369a1', side: 'left' },
      { from: 'Users_Ref', to: 'UserInteractions', start: 'one', end: 'many', label: '1:N', color: '#475569', side: 'left' },
      { from: 'Inquiries', to: 'CommunityReports', start: 'one', end: 'many', label: '1:N', color: '#c2410c' },
      { from: 'Comments', to: 'CommunityReports', start: 'zeroOne', end: 'many', label: 'FK AK', color: '#c2410c' },
      { from: 'CommunityReports', to: 'ModerationAudits', start: 'zeroOne', end: 'many', label: '0..1:N', color: '#c2410c', side: 'right' },
      { from: 'Users_Ref', to: 'Messages', start: 'one', end: 'many', label: '1:N', color: '#4338ca' },
      { from: 'Users_Ref', to: 'PrivateUploads', start: 'one', end: 'many', label: '1:N', color: '#4338ca' },
      { from: 'Messages', to: 'MessageAttachments', start: 'one', end: 'many', label: '1:N', color: '#4338ca', side: 'right' },
      { from: 'PrivateUploads', to: 'MessageAttachments', start: 'one', end: 'zeroOne', label: '1:0..1', color: '#4338ca', side: 'right' },
      { from: 'Users_Ref', to: 'Notifications', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
      { from: 'Users_Ref', to: 'NotificationPreferences', start: 'one', end: 'many', label: '1:N', color: '#0f766e' },
    ],
  },
  {
    id: '07c-der-academico-comisiones-auditoria',
    title: 'DER OneITB23 (Vista 3/3) — Catálogo Académico, Comisiones y Auditoría',
    subtitle: '13 entidades propietarias (incluye 6 entidades Spec 220) + 1 ref. externa (Users [07a]) · Todas las FKs Restrict',
    entities: [
      // Left Column (7)
      { id: 'Users_Ref', table: 'ref: dbo.Users [Vista 07a]', group: 'stub', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'Ref.: Estudiante / Profesor / Uploader / Actor',
      ]},
      { id: 'Careers', table: 'dbo.Careers', group: 'cat', col: 0, attrs: [
        'PK Id : int IDENTITY',
        'UX Name · Code · IsActive',
      ]},
      { id: 'UserCareers', table: 'dbo.UserCareers', group: 'cat', col: 0, attrs: [
        'PK,FK UserId : uniqueidentifier → Users',
        'PK,FK CareerId : int → Careers (Puente M:N)',
      ]},
      { id: 'Subjects', table: 'dbo.Subjects', group: 'cat', col: 0, attrs: [
        'PK Id : int IDENTITY · FK CareerId : int',
        'UX Name · UX Code · Year (CK 1..6) · IsActive',
      ]},
      { id: 'SubjectPrerequisites', table: 'dbo.SubjectPrerequisites', group: 'cat', col: 0, attrs: [
        'PK,FK SubjectId : int · PK,FK PrerequisiteId : int',
        'CK SubjectId <> PrerequisiteId',
      ]},
      { id: 'AcademicResources', table: 'dbo.AcademicResources', group: 'acad', col: 0, attrs: [
        'PK Id : uniqueidentifier',
        'FK SubjectId : int · FK UploaderId : Guid',
        'Title · Category · ResourceType · Version : int',
        'FileUrl / ExternalUrl · QF IsActive',
      ]},
      { id: 'AcademicProgress', table: 'dbo.AcademicProgress', group: 'acad', col: 0, attrs: [
        'PK Id : uniqueidentifier · FK AssignedById',
        'FK,UX UserId · FK,UX SubjectId : int',
        'Status · Score : decimal(5,2) (CK 0..10)',
      ]},
      // Right Column (7)
      { id: 'CourseSections', table: 'dbo.CourseSections', group: 'spec220', col: 1, badge: 'SPEC 220', attrs: [
        'PK Id : uniqueidentifier · FK,UX SubjectId : int',
        'UX Term : nvarchar(20) · UX Code : nvarchar(30)',
        'CreatedAtUtc : datetime2',
      ]},
      { id: 'SectionInstructors', table: 'dbo.SectionInstructors', group: 'spec220', col: 1, badge: 'SPEC 220', attrs: [
        'PK,FK SectionId : Guid → CourseSections',
        'PK,FK ProfessorId : Guid → Users',
        'AssignedAtUtc : datetime2',
      ]},
      { id: 'SectionEnrollments', table: 'dbo.SectionEnrollments', group: 'spec220', col: 1, badge: 'SPEC 220', attrs: [
        'PK,FK SectionId : Guid → CourseSections',
        'PK,FK StudentId : Guid → Users',
        'EnrolledAtUtc : datetime2',
      ]},
      { id: 'SectionGrades', table: 'dbo.SectionGrades', group: 'spec220', col: 1, badge: 'SPEC 220', attrs: [
        'PK Id : uniqueidentifier · FK AssignedById',
        'FK,UX (SectionId, StudentId) → Enrollments',
        'Status · Score (CK 0..10) · RV RowVersion',
      ]},
      { id: 'EnrollmentStandings', table: 'dbo.EnrollmentStandings', group: 'spec220', col: 1, badge: 'SPEC 220', attrs: [
        'PK Id : Guid · FK StudentId · FK CareerId : int',
        'Term · Source · Status · IX (StudentId,CareerId)',
        'ValidFromUtc · ValidUntilUtc · RevokedAtUtc',
      ]},
      { id: 'RegularStudentCertificates', table: 'dbo.RegularStudentCertificates', group: 'spec220', col: 1, badge: 'SPEC 220', attrs: [
        'PK Id : uniqueidentifier · FK StandingId',
        'FullName · CareerName · Term · IssuedAt',
      ]},
      { id: 'AuditLogs', table: 'dbo.AuditLogs', group: 'audit', col: 1, attrs: [
        'PK Id : uniqueidentifier · FK ActorUserId (0..1)',
        'EntityName · EntityId · Action · CorrelationId',
        'OldValuesJson · NewValuesJson · CreatedAt',
      ]},
    ],
    relations: [
      { from: 'Users_Ref', to: 'UserCareers', start: 'one', end: 'many', label: '1:N', color: '#1d4ed8', side: 'left' },
      { from: 'Careers', to: 'UserCareers', start: 'one', end: 'many', label: '1:N', color: '#1d4ed8', side: 'left' },
      { from: 'Careers', to: 'Subjects', start: 'one', end: 'many', label: '1:N', color: '#1d4ed8', side: 'left' },
      { from: 'Subjects', to: 'SubjectPrerequisites', start: 'one', end: 'many', label: '1:N', color: '#1d4ed8', side: 'left' },
      { from: 'Subjects', to: 'AcademicResources', start: 'one', end: 'many', label: '1:N', color: '#15803d', side: 'left' },
      { from: 'Subjects', to: 'AcademicProgress', start: 'one', end: 'many', label: '1:N', color: '#15803d', side: 'left' },
      { from: 'Subjects', to: 'CourseSections', start: 'one', end: 'many', label: '1:N', color: '#4338ca' },
      { from: 'CourseSections', to: 'SectionInstructors', start: 'one', end: 'many', label: '1:N', color: '#4338ca', side: 'right' },
      { from: 'CourseSections', to: 'SectionEnrollments', start: 'one', end: 'many', label: '1:N', color: '#4338ca', side: 'right' },
      { from: 'SectionEnrollments', to: 'SectionGrades', start: 'one', end: 'zeroOne', label: '1:0..1', color: '#4338ca', side: 'right' },
      { from: 'Careers', to: 'EnrollmentStandings', start: 'one', end: 'many', label: '1:N', color: '#4338ca' },
      { from: 'Users_Ref', to: 'EnrollmentStandings', start: 'one', end: 'many', label: '1:N', color: '#4338ca' },
      { from: 'EnrollmentStandings', to: 'RegularStudentCertificates', start: 'one', end: 'many', label: '1:N', color: '#4338ca', side: 'right' },
      { from: 'Users_Ref', to: 'AuditLogs', start: 'zeroOne', end: 'many', label: '0..1:N', color: '#334155' },
    ],
  },
];

// ============================================================================
// 2. SHARED GEOMETRY ENGINE (EXACT EQUIVALENCE BETWEEN .drawio AND SVG/PNG)
// ============================================================================
const SHEET_W = 680;
const SHEET_H = 860;
const HEADER_H = 44;
const FOOTER_H = 24;
const CONTENT_TOP = HEADER_H + 6;
const CONTENT_BOTTOM = SHEET_H - FOOTER_H - 6;
const LEFT_X = 24;
const BOX_W = 280;
const RIGHT_X = 376; // central corridor = 304..376 (72 px wide!), side corridors = 24 px each
const HEAD_BOX_H = 22;
const ATTR_LINE_H = 15.6;
const BOX_PAD_Y = 6;

function computeSheetLayout(sheet) {
  const cols = [[], []];
  for (const e of sheet.entities) {
    cols[e.col].push(e);
  }

  const boxes = {};
  for (let colIdx = 0; colIdx < 2; colIdx++) {
    const list = cols[colIdx];
    const heights = list.map((e) => HEAD_BOX_H + e.attrs.length * ATTR_LINE_H + BOX_PAD_Y);
    const totalBoxH = heights.reduce((a, b) => a + b, 0);
    const availH = CONTENT_BOTTOM - CONTENT_TOP;
    const gap = list.length > 1 ? Math.floor((availH - totalBoxH) / (list.length - 1)) : 0;
    if (gap < 4) {
      throw new Error(`Overflow vertical en ${sheet.id} col ${colIdx}: gap=${gap}px (totalBoxH=${totalBoxH}, avail=${availH})`);
    }
    const clampedGap = Math.min(gap, 16);
    const usedH = totalBoxH + clampedGap * (list.length - 1);
    let curY = CONTENT_TOP + Math.floor((availH - usedH) / 2);
    const x = colIdx === 0 ? LEFT_X : RIGHT_X;

    list.forEach((e, idx) => {
      const h = heights[idx];
      boxes[e.id] = { entity: e, x, y: curY, w: BOX_W, h, col: colIdx };
      curY += h + clampedGap;
    });
  }

  return boxes;
}

// ============================================================================
// 3. CROW'S FOOT SVG MARKER & ORTHOGONAL ROUTER
// ============================================================================
function drawCrowFootEnd(x, y, dir, kind, color) {
  // dir: 'right' (enters left edge pointing right -> x is box left edge),
  //      'left'  (enters right edge pointing left -> x is box right edge)
  const s = dir === 'right' ? -1 : 1; // offset outward from box edge
  const parts = [];
  if (kind === 'one') {
    // Two vertical bars ||
    parts.push(`<line x1="${x + s * 5}" y1="${y - 4.5}" x2="${x + s * 5}" y2="${y + 4.5}" stroke="${color}" stroke-width="1.5"/>`);
    parts.push(`<line x1="${x + s * 9}" y1="${y - 4.5}" x2="${x + s * 9}" y2="${y + 4.5}" stroke="${color}" stroke-width="1.5"/>`);
  } else if (kind === 'zeroOne') {
    // Bar + open circle o|
    parts.push(`<line x1="${x + s * 4.5}" y1="${y - 4.5}" x2="${x + s * 4.5}" y2="${y + 4.5}" stroke="${color}" stroke-width="1.5"/>`);
    parts.push(`<circle cx="${x + s * 10}" cy="${y}" r="3.2" fill="#ffffff" stroke="${color}" stroke-width="1.4"/>`);
  } else {
    // Crow's foot 3 prongs + bar (-<)
    parts.push(`<line x1="${x + s * 9}" y1="${y}" x2="${x}" y2="${y - 5.5}" stroke="${color}" stroke-width="1.4"/>`);
    parts.push(`<line x1="${x + s * 9}" y1="${y}" x2="${x}" y2="${y}" stroke="${color}" stroke-width="1.4"/>`);
    parts.push(`<line x1="${x + s * 9}" y1="${y}" x2="${x}" y2="${y + 5.5}" stroke="${color}" stroke-width="1.4"/>`);
    parts.push(`<line x1="${x + s * 11.5}" y1="${y - 4.5}" x2="${x + s * 11.5}" y2="${y + 4.5}" stroke="${color}" stroke-width="1.4"/>`);
  }
  return parts.join('');
}

function buildSvgConnectors(sheet, boxes) {
  const centerRels = [];
  const leftRels = [];
  const rightRels = [];

  for (const r of sheet.relations) {
    const a = boxes[r.from];
    const b = boxes[r.to];
    if (!a || !b) continue;
    if (r.side === 'left' && a.col === 0 && b.col === 0) leftRels.push(r);
    else if (r.side === 'right' && a.col === 1 && b.col === 1) rightRels.push(r);
    else centerRels.push(r);
  }

  // Port allocation per box edge so lines never stack on exact same Y
  const edgePorts = {};
  const registerPort = (boxId, side) => {
    const key = `${boxId}:${side}`;
    if (!edgePorts[key]) edgePorts[key] = [];
    return edgePorts[key];
  };

  // Pre-count ports
  const relEntries = [];
  const addEntry = (r, channel, idx, total) => {
    const a = boxes[r.from];
    const b = boxes[r.to];
    const fromSide = channel === 'left' ? 'L' : channel === 'right' ? 'R' : (a.col === 0 ? 'R' : 'L');
    const toSide = channel === 'left' ? 'L' : channel === 'right' ? 'R' : (b.col === 0 ? 'R' : 'L');
    const entry = { r, channel, idx, total, fromSide, toSide };
    registerPort(r.from, fromSide).push(entry);
    registerPort(r.to, toSide).push(entry);
    relEntries.push(entry);
  };

  centerRels.forEach((r, i) => addEntry(r, 'center', i, centerRels.length));
  leftRels.forEach((r, i) => addEntry(r, 'left', i, leftRels.length));
  rightRels.forEach((r, i) => addEntry(r, 'right', i, rightRels.length));

  // Assign spread Y coordinates along each box's full outer edge (avoids stacked Crow's Foot symbols)
  const portY = new Map();
  for (const [key, list] of Object.entries(edgePorts)) {
    const [boxId] = key.split(':');
    const box = boxes[boxId];
    const topPad = list.length >= 3 ? 9 : HEAD_BOX_H + 5;
    const botPad = 8;
    const span = Math.max(12, box.h - topPad - botPad);
    list.forEach((entry, idx) => {
      const frac = list.length === 1 ? 0.5 : idx / (list.length - 1);
      const y = +(box.y + topPad + frac * span).toFixed(1);
      portY.set(`${entry.r.from}->${entry.r.to}:${key}:${entry.idx}`, y);
    });
  }

  const svgPaths = [];
  const svgSymbols = [];

  for (const e of relEntries) {
    const a = boxes[e.r.from];
    const b = boxes[e.r.to];
    const color = e.r.color || '#334155';
    const x1 = e.fromSide === 'R' ? a.x + a.w : a.x;
    const x2 = e.toSide === 'R' ? b.x + b.w : b.x;
    const y1 = portY.get(`${e.r.from}->${e.r.to}:${e.r.from}:${e.fromSide}:${e.idx}`);
    const y2 = portY.get(`${e.r.from}->${e.r.to}:${e.r.to}:${e.toSide}:${e.idx}`);

    let laneX;
    if (e.channel === 'center') {
      const minX = LEFT_X + BOX_W + 16;
      const maxX = RIGHT_X - 16;
      const step = e.total > 1 ? (maxX - minX) / (e.total - 1) : 0;
      laneX = +(minX + (e.total > 1 ? e.idx * step : (maxX - minX) / 2)).toFixed(1);
    } else if (e.channel === 'left') {
      const minX = 6;
      const maxX = LEFT_X - 13;
      const step = e.total > 1 ? (maxX - minX) / (e.total - 1) : 0;
      laneX = +(maxX - (e.total > 1 ? e.idx * step : (maxX - minX) / 2)).toFixed(1);
    } else {
      const minX = RIGHT_X + BOX_W + 13;
      const maxX = SHEET_W - 6;
      const step = e.total > 1 ? (maxX - minX) / (e.total - 1) : 0;
      laneX = +(minX + (e.total > 1 ? e.idx * step : (maxX - minX) / 2)).toFixed(1);
    }

    const d = `M ${x1} ${y1} L ${laneX} ${y1} L ${laneX} ${y2} L ${x2} ${y2}`;
    svgPaths.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="1.35" stroke-linejoin="round" opacity="0.92"/>`);

    // Start Crow's Foot glyph at x1
    const startDir = e.fromSide === 'R' ? 'left' : 'right';
    const endDir = e.toSide === 'R' ? 'left' : 'right';
    svgSymbols.push(drawCrowFootEnd(x1, y1, startDir, e.r.start, color));
    svgSymbols.push(drawCrowFootEnd(x2, y2, endDir, e.r.end, color));
  }

  return `<svg class="edges-svg" viewBox="0 0 ${SHEET_W} ${SHEET_H}" width="${SHEET_W}" height="${SHEET_H}" xmlns="http://www.w3.org/2000/svg">
    ${svgPaths.join('\n    ')}
    ${svgSymbols.join('\n    ')}
  </svg>`;
}

// ============================================================================
// 4. DRAW.IO XML BUILDER (100% EQUIVALENT GEOMETRY + CROW'S FOOT EDGES)
// ============================================================================
function buildDerDrawioXml(sheet, boxes) {
  let nextId = 2;
  const cellIds = {};
  const cells = [];

  // Scale 1.8x in Draw.io workspace for comfortable interactive editing
  const S = 1.8;
  cells.push(
    `<mxCell id="${nextId++}" value="${esc(sheet.title)}" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;fontSize=16;fontStyle=1;fontColor=#0f172a;" vertex="1" parent="1"><mxGeometry x="24" y="10" width="1180" height="28" as="geometry"/></mxCell>`
  );
  cells.push(
    `<mxCell id="${nextId++}" value="${esc(sheet.subtitle)}" style="text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;fontSize=11;fontColor=#475569;" vertex="1" parent="1"><mxGeometry x="24" y="38" width="1180" height="20" as="geometry"/></mxCell>`
  );

  for (const e of sheet.entities) {
    const b = boxes[e.id];
    const c = GROUP_COLORS[e.group] || GROUP_COLORS.audit;
    const entId = nextId++;
    cellIds[e.id] = entId;
    const dashed = e.group === 'stub' ? 'dashed=1;' : '';
    const gx = Math.round(b.x * S);
    const gy = Math.round(b.y * S);
    const gw = Math.round(b.w * S);
    const gh = Math.round(b.h * S);
    const headH = Math.round(HEAD_BOX_H * S);
    const rowH = Math.round(ATTR_LINE_H * S);

    cells.push(
      `<mxCell id="${entId}" value="${esc(e.table)}" style="swimlane;fontStyle=1;align=left;spacingLeft=8;startSize=${headH};fillColor=${c.headBg};fontColor=${c.headTx};strokeColor=${c.border};strokeWidth=2;rounded=1;arcSize=6;${dashed}swimlaneFillColor=${c.bg};fontSize=13;" vertex="1" parent="1"><mxGeometry x="${gx}" y="${gy}" width="${gw}" height="${gh}" as="geometry"/></mxCell>`
    );
    e.attrs.forEach((attr, idx) => {
      const aId = nextId++;
      const isKey = attr.startsWith('PK') || attr.startsWith('FK') || attr.startsWith('UX');
      cells.push(
        `<mxCell id="${aId}" value="${esc(attr)}" style="text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;spacingLeft=8;spacingRight=6;overflow=hidden;fontSize=11;fontStyle=${isKey ? 1 : 0};fontColor=#0f172a;" vertex="1" parent="${entId}"><mxGeometry y="${headH + idx * rowH}" width="${gw}" height="${rowH}" as="geometry"/></mxCell>`
      );
    });
  }

  const arrowOf = (k) => (k === 'many' ? 'ERmany' : k === 'zeroOne' ? 'ERzeroToOne' : 'ERmandOne');
  for (const r of sheet.relations) {
    const src = cellIds[r.from];
    const tgt = cellIds[r.to];
    if (!src || !tgt) continue;
    cells.push(
      `<mxCell id="${nextId++}" value="${esc(r.label)}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;orthogonalLoop=1;jettySize=auto;html=1;strokeColor=${r.color || '#334155'};strokeWidth=1.5;startArrow=${arrowOf(r.start)};startFill=0;endArrow=${arrowOf(r.end)};endFill=0;fontSize=10;fontColor=#0f172a;labelBackgroundColor=#ffffff;" edge="1" parent="1" source="${src}" target="${tgt}"><mxGeometry relative="1" as="geometry"/></mxCell>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="OneITB23-Generator" modified="2026-12-01T20:35:00.000Z" agent="scripts/docs-build/generate-df04-diagrams.mjs" version="24.0.0">
  <diagram id="${esc(sheet.id)}" name="${esc(sheet.id)}">
    <mxGraphModel dx="1280" dy="1600" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1240" pageHeight="1560" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${cells.join('\n        ')}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;
}

// ============================================================================
// 5. HIGH-LEGIBILITY A4 HTML+SVG RENDERER (~8.7–9.4 pt REAL PRINT FONT, 446 DPI)
// ============================================================================
function buildDerHtml(sheet, boxes) {
  const cardsHtml = sheet.entities
    .map((e) => {
      const b = boxes[e.id];
      const c = GROUP_COLORS[e.group] || GROUP_COLORS.audit;
      const borderStyle = e.group === 'stub' ? `1.6px dashed ${c.border}` : `1.6px solid ${c.border}`;
      const badge = e.badge
        ? `<span class="badge">${esc(e.badge)}</span>`
        : '';
      const rows = e.attrs
        .map((a) => {
          const isPk = a.startsWith('PK');
          const isFk = a.startsWith('FK');
          const isUx = a.startsWith('UX') || a.startsWith('QF') || a.startsWith('CK');
          const color = isPk ? '#1e3a8a' : isFk ? '#0f766e' : isUx ? '#9a3412' : '#1e293b';
          const weight = isPk || isFk ? '700' : '500';
          return `<div class="attr" style="color:${color};font-weight:${weight};">${esc(a)}</div>`;
        })
        .join('');
      const headCls = e.smallHead ? 'ehead small-head' : 'ehead';
      return `<div class="entity" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;background:${c.bg};border:${borderStyle};">
        <div class="${headCls}" style="background:${c.headBg};color:${c.headTx};"><span>${esc(e.table)}</span>${badge}</div>
        <div class="ebody">${rows}</div>
      </div>`;
    })
    .join('\n');

  const edgesSvg = buildSvgConnectors(sheet, boxes);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${SHEET_W}px; height: ${SHEET_H}px; overflow: hidden; background: #ffffff; color: #0f172a; font-family: "Segoe UI", Arial, sans-serif; }
  .sheet { position: relative; width: ${SHEET_W}px; height: ${SHEET_H}px; }
  .header { position: absolute; left: 14px; right: 14px; top: 6px; height: ${HEADER_H - 6}px; border-bottom: 2px solid #0f172a; }
  .header h1 { font-size: 14.8px; font-weight: 800; line-height: 1.18; color: #0f172a; }
  .header p { font-size: 10.6px; font-weight: 600; color: #475569; margin-top: 2px; }
  .edges-svg { position: absolute; left: 0; top: 0; z-index: 1; pointer-events: none; }
  .entity { position: absolute; z-index: 2; border-radius: 5px; overflow: hidden; box-shadow: 0 1px 2px rgba(15,23,42,0.08); }
  .ehead { height: ${HEAD_BOX_H}px; padding: 0 7px; font-size: 12.6px; font-weight: 800; display: flex; align-items: center; gap: 5px; white-space: nowrap; }
  .ehead.small-head { font-size: 11.4px; letter-spacing: -0.02em; }
  .badge { margin-left: auto; background: #fef08a; color: #713f12; font-size: 8.5px; font-weight: 800; padding: 1px 5px; border-radius: 999px; }
  .ebody { padding: 3px 6px 3px 6px; display: flex; flex-direction: column; }
  .attr { height: ${ATTR_LINE_H}px; line-height: ${ATTR_LINE_H}px; font-size: 10.6px; letter-spacing: -0.018em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border-bottom: 0.5px solid rgba(148,163,184,0.25); }
  .attr:last-child { border-bottom: none; }
  .footer { position: absolute; left: 14px; right: 14px; bottom: 3px; height: ${FOOTER_H - 3}px; border-top: 1px solid #cbd5e1; display: flex; align-items: center; justify-content: space-between; font-size: 9.2px; font-weight: 600; color: #334155; white-space: nowrap; }
  .cf-leg { display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; }
  .cf-sym { font-family: "Cascadia Mono", Consolas, monospace; font-weight: 800; color: #0f172a; }
</style>
</head>
<body>
  <div class="sheet">
    <header class="header">
      <h1>${esc(sheet.title)}</h1>
      <p>${esc(sheet.subtitle)}</p>
    </header>
    ${edgesSvg}
    ${cardsHtml}
    <footer class="footer">
      <span class="cf-leg">
        <span><b>Crow's Foot:</b> <span class="cf-sym">||</span> = 1</span>
        <span><span class="cf-sym">o|</span> = 0..1</span>
        <span><span class="cf-sym">|&lt;</span> = N</span>
        <span>· PK / FK / UX / QF / RV</span>
      </span>
      <span>Fuente editable: diagramas_fuente/drawio/${esc(sheet.id)}.drawio</span>
    </footer>
  </div>
</body>
</html>`;
}

// ============================================================================
// 6. MANAGEMENT CHARTS 11, 12, 13 (DF-04) — DRAW.IO XML + 300-DPI PNG (2400x1500)
// ============================================================================
function buildSimpleDrawio(id, title, subtitle, boxes, edges) {
  let nid = 2;
  const ids = {};
  const cells = [];
  cells.push(`<mxCell id="${nid++}" value="${esc(title)}" style="text;html=1;strokeColor=none;fillColor=none;align=left;fontSize=18;fontStyle=1;fontColor=#0f172a;" vertex="1" parent="1"><mxGeometry x="30" y="16" width="1140" height="30" as="geometry"/></mxCell>`);
  cells.push(`<mxCell id="${nid++}" value="${esc(subtitle)}" style="text;html=1;strokeColor=none;fillColor=none;align=left;fontSize=11;fontColor=#475569;" vertex="1" parent="1"><mxGeometry x="30" y="46" width="1140" height="22" as="geometry"/></mxCell>`);
  for (const b of boxes) {
    const cid = nid++;
    ids[b.id] = cid;
    cells.push(`<mxCell id="${cid}" value="${esc(b.label)}" style="rounded=1;whiteSpace=wrap;html=1;fillColor=${b.fill};strokeColor=${b.stroke};strokeWidth=2;fontColor=${b.text || '#0f172a'};fontSize=12;fontStyle=1;" vertex="1" parent="1"><mxGeometry x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" as="geometry"/></mxCell>`);
  }
  for (const e of edges) {
    cells.push(`<mxCell id="${nid++}" value="${esc(e.label || '')}" style="edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;strokeColor=${e.color || '#334155'};strokeWidth=${e.width || 2};endArrow=classic;fontSize=11;fontColor=#0f172a;labelBackgroundColor=#ffffff;" edge="1" parent="1" source="${ids[e.from]}" target="${ids[e.to]}"><mxGeometry relative="1" as="geometry"/></mxCell>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<mxfile host="OneITB23-Generator" modified="2026-12-01T20:35:00.000Z" agent="scripts/docs-build/generate-df04-diagrams.mjs" version="24.0.0">
  <diagram id="${esc(id)}" name="${esc(id)}">
    <mxGraphModel dx="1200" dy="760" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="1200" pageHeight="750" math="0" shadow="0">
      <root>
        <mxCell id="0"/>
        <mxCell id="1" parent="0"/>
        ${cells.join('\n        ')}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
`;
}

const CHART_11_DRAWIO = buildSimpleDrawio(
  '11-cronograma-macro-2023-2026',
  'Cronograma Macro Evolutivo OneITB23 (2023–2026) — Reconstrucción Respaldada por Historial',
  'Evolución desde concepción inicial de la Tecnicatura hasta Release Candidate académico y cierre documental (sin fecha de defensa inventada)',
  [
    { id: 'y23', x: 40,  y: 120, w: 250, h: 170, fill: '#eff6ff', stroke: '#1d4ed8', label: '2023 — Concepción y Prototipo\n• Relevamiento institucional ITB\n• Primeros wireframes y modelo base\n• Selección stack .NET + React' },
    { id: 'y24', x: 330, y: 120, w: 250, h: 170, fill: '#f0fdfa', stroke: '#0f766e', label: '2024 — Núcleo GraphQL y Datos\n• API HotChocolate + EF Core\n• Autenticación JWT/BCrypt\n• Muro social, carreras y materias' },
    { id: 'y25', x: 620, y: 120, w: 250, h: 170, fill: '#fffbeb', stroke: '#b45309', label: '2025 — Módulos Integrales\n• Hub académico y recursos\n• Mensajería privada WebSocket\n• Bolsa de empleo B2B y CV ATS' },
    { id: 'y26a', x: 910, y: 120, w: 250, h: 170, fill: '#eef2ff', stroke: '#4338ca', label: '2026 (Abr–Ago) — Hardening\n• Specs 157–218: Entra ID PKCE\n• Seguridad, privacidad, 38 mig.\n• Mesa 07/08 postergada (hist.)' },
    { id: 'y26b', x: 330, y: 390, w: 540, h: 160, fill: '#0f172a', stroke: '#2563eb', text: '#ffffff', label: '2026 (Ago–Dic) — Release Candidate y Cierre Documental\n• Certificación CF-01..CF-06 · Tag histórico v1.0.0-rc · 39 entidades EF Core\n• Auditoría manual por roles · Refinamiento integral DF-01..DF-08 y APA 7\n• Defensa final: pendiente de convocatoria institucional (sin fecha documentada)' },
  ],
  [
    { from: 'y23', to: 'y24', label: 'Base validada' },
    { from: 'y24', to: 'y25', label: 'Contratos core' },
    { from: 'y25', to: 'y26a', label: 'Alcance 117/117' },
    { from: 'y26a', to: 'y26b', label: 'Extensión RC' },
  ]
);

const CHART_11_HTML = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1200px;height:750px;overflow:hidden;background:#fff;font-family:"Segoe UI",Arial,sans-serif;color:#0f172a}
  .wrap{width:1200px;height:750px;padding:34px 40px 26px 40px;display:flex;flex-direction:column;justify-content:space-between}
  .hd{border-bottom:2.5px solid #0f172a;padding-bottom:10px}
  .hd h1{font-size:22px;font-weight:800;margin-bottom:4px}
  .hd p{font-size:13px;color:#475569;font-weight:600}
  .timeline{display:grid;grid-template-columns:repeat(4,1fr);gap:18px;position:relative;margin-top:6px}
  .card{border-radius:14px;border:2px solid #1d4ed8;background:#f8fafc;padding:18px;display:flex;flex-direction:column;gap:8px}
  .card.c2{border-color:#0f766e} .card.c3{border-color:#b45309} .card.c4{border-color:#4338ca}
  .yr{display:inline-block;align-self:flex-start;background:#1e3a8a;color:#fff;font-size:13px;font-weight:800;padding:4px 12px;border-radius:999px}
  .c2 .yr{background:#0f766e} .c3 .yr{background:#b45309} .c4 .yr{background:#4338ca}
  .card h3{font-size:15.5px;font-weight:800;color:#0f172a}
  .card ul{padding-left:18px;font-size:13px;line-height:1.48;color:#334155}
  .rc-banner{background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);color:#fff;border-radius:16px;padding:22px 28px;display:grid;grid-template-columns:1.35fr 1fr;gap:24px;align-items:center}
  .rc-banner h2{font-size:18px;font-weight:800;color:#93c5fd;margin-bottom:6px}
  .rc-banner p{font-size:13.5px;line-height:1.48;color:#e2e8f0}
  .rc-pills{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .pill{background:rgba(255,255,255,0.1);border:1px solid rgba(147,197,253,0.35);border-radius:10px;padding:10px 12px;font-size:12.5px;font-weight:700;color:#f8fafc}
  .pill span{display:block;font-size:11px;color:#93c5fd;font-weight:600;margin-bottom:2px}
  .ft{font-size:12px;color:#64748b;font-weight:600;display:flex;justify-content:space-between;border-top:1px solid #cbd5e1;padding-top:8px}
</style></head><body><div class="wrap">
  <header class="hd">
    <h1>Cronograma Macro Evolutivo OneITB23 (2023–2026)</h1>
    <p>Reconstrucción respaldada por historial de desarrollo y especificaciones · La mesa del 07/08/2026 no se realizó (sin fecha nueva documentada)</p>
  </header>
  <section class="timeline">
    <article class="card"><span class="yr">2023</span><h3>Concepción y Diseño Base</h3><ul><li>Relevamiento de necesidades del ISFT N.º 197 (ITB).</li><li>Definición de actores y primeros wireframes.</li><li>Selección arquitectónica .NET + React + SQL.</li></ul></article>
    <article class="card c2"><span class="yr">2024</span><h3>Núcleo GraphQL y Datos</h3><ul><li>API HotChocolate (/graphql) y EF Core.</li><li>Autenticación JWT + hash BCrypt.</li><li>Muro académico, carreras, materias y perfil.</li></ul></article>
    <article class="card c3"><span class="yr">2025</span><h3>Expansión Funcional</h3><ul><li>Hub de recursos versionados y notas.</li><li>Chat privado y notificaciones WebSocket.</li><li>Bolsa de empleo B2B y editor CV ATS A4.</li></ul></article>
    <article class="card c4"><span class="yr">2026 · Abr–Ago</span><h3>Hardening y Seguridad</h3><ul><li>Specs 157–218: Entra ID PKCE y onboarding B2B.</li><li>Autorización contextual, privacidad y 38 migraciones.</li><li>Postergación de la mesa planificada (07/08/2026).</li></ul></article>
  </section>
  <section class="rc-banner">
    <div>
      <h2>2026 · Ago–Dic — Estabilización Release Candidate y Cierre Documental</h2>
      <p>Consolidación de compuertas técnicas CF-01 a CF-06, modelo relacional verificado de 39 entidades EF Core, auditoría manual coordinada por roles (6 roles en español) y refinamiento modular de la memoria APA 7, diagramas y diapositivas bajo Code Freeze operativo.</p>
    </div>
    <div class="rc-pills">
      <div class="pill"><span>Alcance Funcional</span>117 / 117 ítems</div>
      <div class="pill"><span>Esquema EF Core</span>39 DbSets · 38 Mig.</div>
      <div class="pill"><span>Gobernanza IA</span>Constitución v2.1.0</div>
      <div class="pill"><span>Defensa Final</span>Fecha pendiente de mesa</div>
    </div>
  </section>
  <footer class="ft"><span>Naturaleza del gráfico: Reconstrucción histórica respaldada por DEVELOPMENT_LOG.md y ROADMAP.md</span><span>Fuente editable: drawio/11-cronograma-macro-2023-2026.drawio</span></footer>
</div></body></html>`;

const CHART_12_DRAWIO = buildSimpleDrawio(
  '12-calendario-scrum-dos-semanas',
  'Calendario de Sprint Scrum de Dos Semanas — Cadencia Metodológica de Referencia',
  'Modelo operativo iterativo adoptado con SpecKit y gobernanza multi-agente (reconstrucción metodológica de referencia)',
  [
    { id: 's1', x: 40,  y: 110, w: 210, h: 130, fill: '#dbeafe', stroke: '#1d4ed8', label: 'Día 1 (Lun S1)\nSprint Planning\n• Selección 1 Spec activa\n• Lectura Constitución + Plan' },
    { id: 's2', x: 280, y: 110, w: 280, h: 130, fill: '#f8fafc', stroke: '#475569', label: 'Días 2–5 (Mar–Vie S1)\nDiseño, Contratos y Core\n• Daily Sync (15 min)\n• Análisis EF / GraphQL / Apollo\n• Implementación acotada' },
    { id: 's3', x: 590, y: 110, w: 280, h: 130, fill: '#f0fdfa', stroke: '#0f766e', label: 'Días 6–8 (Lun–Mié S2)\nHardening y Pruebas\n• Suites xUnit + Vitest\n• Revisión Canal 1 (Astra 6.2)\n• Correcciones falsables' },
    { id: 's4', x: 900, y: 110, w: 260, h: 130, fill: '#fffbeb', stroke: '#b45309', label: 'Día 9 (Jue S2)\nEstabilización Preflight\n• speckit-stabilize (9 gates)\n• oxlint 0/0 + EF sin drift' },
    { id: 's5', x: 350, y: 320, w: 500, h: 140, fill: '#0f172a', stroke: '#2563eb', text: '#ffffff', label: 'Día 10 (Vie S2) — Sprint Review, Retrospectiva y Cierre\n• Demo en vivo por roles institucionales\n• Actualización de ROADMAP.md, DEVELOPMENT_LOG.md y Manifiesto\n• Commit/Push explícito autorizado por el titular · Relevo limpio prompt.txt' },
  ],
  [
    { from: 's1', to: 's2' },
    { from: 's2', to: 's3' },
    { from: 's3', to: 's4' },
    { from: 's4', to: 's5' },
  ]
);

const CHART_12_HTML = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1200px;height:750px;overflow:hidden;background:#fff;font-family:"Segoe UI",Arial,sans-serif;color:#0f172a}
  .wrap{width:1200px;height:750px;padding:34px 40px 26px 40px;display:flex;flex-direction:column;justify-content:space-between}
  .hd{border-bottom:2.5px solid #0f172a;padding-bottom:10px}
  .hd h1{font-size:22px;font-weight:800;margin-bottom:4px}
  .hd p{font-size:13px;color:#475569;font-weight:600}
  .week-title{font-size:13.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#1e3a8a;margin-bottom:8px}
  .week-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:12px}
  .day{border:1.8px solid #cbd5e1;border-top:4px solid #2563eb;border-radius:12px;background:#f8fafc;padding:12px 13px;min-height:178px;display:flex;flex-direction:column;gap:6px}
  .day.ceremony{background:#eff6ff;border-color:#1d4ed8}
  .day.qa{background:#f0fdfa;border-top-color:#0f766e}
  .day.gate{background:#fffbeb;border-top-color:#b45309}
  .day.close{background:#0f172a;color:#fff;border-color:#2563eb;border-top-color:#38bdf8}
  .d-tag{font-size:11px;font-weight:800;text-transform:uppercase;color:#1d4ed8}
  .qa .d-tag{color:#0f766e} .gate .d-tag{color:#b45309} .close .d-tag{color:#93c5fd}
  .day h3{font-size:14px;font-weight:800;line-height:1.2}
  .day p{font-size:12px;line-height:1.4;color:#334155}
  .close p{color:#e2e8f0}
  .daily-bar{background:#e0f2fe;border:1.5px solid #0284c7;border-radius:10px;padding:10px 16px;font-size:12.8px;font-weight:700;color:#0c4a6e;display:flex;justify-content:space-between}
  .ft{font-size:12px;color:#64748b;font-weight:600;display:flex;justify-content:space-between;border-top:1px solid #cbd5e1;padding-top:8px}
</style></head><body><div class="wrap">
  <header class="hd">
    <h1>Calendario Scrum de Dos Semanas — Cadencia Metodológica de Referencia</h1>
    <p>Reconstrucción metodológica de referencia basada en el protocolo SpecKit + Gobernanza Multi-Agente (Single-Spec Execution Invariant)</p>
  </header>
  <div>
    <div class="week-title">Semana 1 — Descubrimiento, Diseño de Contratos e Implementación Acotada</div>
    <div class="week-grid">
      <div class="day ceremony"><span class="d-tag">Día 1 · Lunes</span><h3>Sprint Planning</h3><p>Selección de una única Spec activa en <code>.specify/feature.json</code>, lectura de Constitución y definición de criterios DoD.</p></div>
      <div class="day"><span class="d-tag">Día 2 · Martes</span><h3>Especificación y QA Previo</h3><p>Contratos GraphQL, impacto EF Core, caché Apollo y revisión de riesgos mediante <code>speckit-qa</code>.</p></div>
      <div class="day"><span class="d-tag">Día 3 · Miércoles</span><h3>Implementación Backend</h3><p>Servicios de dominio, autorización contextual, migraciones revisadas y tests unitarios xUnit.</p></div>
      <div class="day"><span class="d-tag">Día 4 · Jueves</span><h3>Implementación Frontend</h3><p>Componentes React 18, hooks Apollo, accesibilidad WCAG AA y pruebas Vitest focalizadas.</p></div>
      <div class="day"><span class="d-tag">Día 5 · Viernes</span><h3>Integración Local</h3><p>Smoke controlado en Docker SQL + Kestrel + Vite, verificación de bordes de sesión y limpieza de procesos.</p></div>
    </div>
  </div>
  <div class="daily-bar">
    <span>Ritual transversal (Días 2 a 9): Daily Sync acotado (15 min) · Control de impedimentos, deuda y presupuesto preventivo de contexto</span>
    <span>Regla: 1 Spec activa por ciclo</span>
  </div>
  <div>
    <div class="week-title">Semana 2 — Auditoría Adversarial, Estabilización Preflight y Revisión</div>
    <div class="week-grid">
      <div class="day qa"><span class="d-tag">Día 6 · Lunes</span><h3>Auditoría Canal 1</h3><p>Revisión adversarial de seguridad y arquitectura en <code>6.2 Astra</code> (read-only) sobre el diff saneado.</p></div>
      <div class="day qa"><span class="d-tag">Día 7 · Martes</span><h3>Hardening Canal 2</h3><p>Remediación de hallazgos y regresiones falsables de concurrencia, WebSockets y caché en <code>6.2 Sol</code>.</p></div>
      <div class="day qa"><span class="d-tag">Día 8 · Miércoles</span><h3>QA Multi-Rol</h3><p>Validación en vivo de los roles afectados, consola limpia, responsive 320–1440 px y temas claro/oscuro.</p></div>
      <div class="day gate"><span class="d-tag">Día 9 · Jueves</span><h3>Preflight Stabilize</h3><p>Ejecución de <code>speckit-stabilize</code> (9 compuertas: Release .NET, Vitest, oxlint 0/0, EF sin drift y SQL separado).</p></div>
      <div class="day close"><span class="d-tag">Día 10 · Viernes</span><h3>Review y Cierre</h3><p>Demo de incremento, actualización de ROADMAP/DEVELOPMENT_LOG, autorización explícita de commit y relevo en <code>prompt.txt</code>.</p></div>
    </div>
  </div>
  <footer class="ft"><span>Naturaleza del gráfico: Cadencia metodológica de referencia (no representa un calendario fechado de sprints pasados)</span><span>Fuente editable: drawio/12-calendario-scrum-dos-semanas.drawio</span></footer>
</div></body></html>`;

const CHART_13_DRAWIO = buildSimpleDrawio(
  '13-red-pert-ruta-critica',
  'Red PERT y Ruta Crítica de Cierre Técnico-Documental — Planificación Propuesta',
  'Dependencias modulares MOD-00 a MOD-08 para emisión de entrega final (planificación propuesta sin fecha de defensa inventada)',
  [
    { id: 'n0', x: 30,  y: 250, w: 155, h: 90, fill: '#fee2e2', stroke: '#dc2626', label: 'MOD-00 (CRÍTICO)\nQA Manual 6 Roles\n& Integración SHA\n[Est: 4–6 h]' },
    { id: 'n1', x: 225, y: 110, w: 160, h: 85, fill: '#eff6ff', stroke: '#2563eb', label: 'MOD-01..02 (Paralelo)\nManifiesto + Infog.\n300 DPI\n[Est: 2–3 h]' },
    { id: 'n2', x: 225, y: 390, w: 160, h: 85, fill: '#eff6ff', stroke: '#2563eb', label: 'MOD-03 (Paralelo)\n39 Ent. + Mermaid\n+ DF-04 Draw.io\n[Est: 4–6 h]' },
    { id: 'n3', x: 430, y: 250, w: 155, h: 90, fill: '#fee2e2', stroke: '#dc2626', label: 'MOD-04 (CRÍTICO)\n10 Capturas HD\n2880x1800 px\n[Est: 2–3 h]' },
    { id: 'n4', x: 625, y: 250, w: 165, h: 90, fill: '#fee2e2', stroke: '#dc2626', label: 'MOD-05 (CRÍTICO)\n05A Toolchain +\n05B Memoria APA 7\n[Est: 4–5 h]' },
    { id: 'n5', x: 830, y: 250, w: 160, h: 90, fill: '#fee2e2', stroke: '#dc2626', label: 'MOD-06 (CRÍTICO)\nDOCX/PDF + Audit\n100% Páginas\n[Est: 3–4 h]' },
    { id: 'n6', x: 830, y: 410, w: 160, h: 80, fill: '#f0fdfa', stroke: '#0f766e', label: 'MOD-07\nPPTX 14 Slides +\nPaquete Maestro\n[Est: 2–3 h]' },
    { id: 'n7', x: 1025, y: 250, w: 150, h: 90, fill: '#fee2e2', stroke: '#dc2626', label: 'MOD-08 (CRÍTICO)\nCierre Técnico,\nEditorial y LG-01\n[Est: 3–4 h]' },
  ],
  [
    { from: 'n0', to: 'n3', color: '#dc2626', width: 3, label: 'Ruta Crítica' },
    { from: 'n1', to: 'n4', color: '#2563eb', width: 1.8, label: 'Reconcil.' },
    { from: 'n2', to: 'n4', color: '#2563eb', width: 1.8, label: 'DF-04' },
    { from: 'n3', to: 'n4', color: '#dc2626', width: 3, label: 'Crítica' },
    { from: 'n4', to: 'n5', color: '#dc2626', width: 3, label: 'Crítica' },
    { from: 'n5', to: 'n6', color: '#0f766e', width: 1.8 },
    { from: 'n5', to: 'n7', color: '#dc2626', width: 3, label: 'Crítica' },
    { from: 'n6', to: 'n7', color: '#0f766e', width: 1.8 },
  ]
);

const CHART_13_HTML = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"/><style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{width:1200px;height:750px;overflow:hidden;background:#fff;font-family:"Segoe UI",Arial,sans-serif;color:#0f172a}
  .wrap{width:1200px;height:750px;padding:34px 40px 26px 40px;display:flex;flex-direction:column;justify-content:space-between}
  .hd{border-bottom:2.5px solid #0f172a;padding-bottom:10px}
  .hd h1{font-size:22px;font-weight:800;margin-bottom:4px}
  .hd p{font-size:13px;color:#475569;font-weight:600}
  .legend-bar{display:flex;gap:22px;font-size:12.5px;font-weight:700;align-items:center}
  .sw{display:inline-block;width:16px;height:12px;border-radius:3px;margin-right:6px;vertical-align:middle}
  .svg-box{flex:1;display:flex;align-items:center;justify-content:center}
  .ft{font-size:12px;color:#64748b;font-weight:600;display:flex;justify-content:space-between;border-top:1px solid #cbd5e1;padding-top:8px}
</style></head><body><div class="wrap">
  <header class="hd">
    <h1>Red PERT y Ruta Crítica de Cierre Técnico-Documental (Planificación Propuesta)</h1>
    <p>Secuencia de dependencias modulares MOD-00 a MOD-08 con esfuerzos estimados (horas efectivas) · Sin fecha de defensa inventada</p>
  </header>
  <div class="legend-bar">
    <span><i class="sw" style="background:#fee2e2;border:2px solid #dc2626"></i>Ruta Crítica (holgura = 0 · 16–22 h estimadas)</span>
    <span><i class="sw" style="background:#eff6ff;border:2px solid #2563eb"></i>Rama Paralela Provisional (MOD-01 a MOD-03)</span>
    <span><i class="sw" style="background:#f0fdfa;border:2px solid #0f766e"></i>Rama Defensa y Ensayos (MOD-07 / DF-08)</span>
  </div>
  <div class="svg-box">
    <svg viewBox="0 0 1120 490" width="1120" height="490" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <marker id="arrRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626"/></marker>
        <marker id="arrBlue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb"/></marker>
        <marker id="arrTeal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0f766e"/></marker>
      </defs>
      <line x1="175" y1="245" x2="290" y2="245" stroke="#dc2626" stroke-width="3.2" marker-end="url(#arrRed)"/>
      <line x1="460" y1="245" x2="520" y2="245" stroke="#dc2626" stroke-width="3.2" marker-end="url(#arrRed)"/>
      <line x1="695" y1="245" x2="750" y2="245" stroke="#dc2626" stroke-width="3.2" marker-end="url(#arrRed)"/>
      <line x1="915" y1="245" x2="960" y2="245" stroke="#dc2626" stroke-width="3.2" marker-end="url(#arrRed)"/>
      <path d="M 90 195 L 90 85 L 290 85" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#arrBlue)"/>
      <path d="M 465 85 L 605 85 L 605 190" fill="none" stroke="#2563eb" stroke-width="2.2" marker-end="url(#arrBlue)"/>
      <path d="M 90 295 L 90 405 L 290 405" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#arrBlue)"/>
      <path d="M 465 405 L 605 405 L 605 300" fill="none" stroke="#2563eb" stroke-width="2.2" marker-end="url(#arrBlue)"/>
      <path d="M 832 295 L 832 360" fill="none" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arrTeal)"/>
      <path d="M 915 410 L 1035 410 L 1035 300" fill="none" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arrTeal)"/>
      <g transform="translate(10,195)"><rect width="165" height="100" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><text x="82" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">MOD-00 · CRÍTICO</text><text x="82" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">QA Manual 6 Roles</text><text x="82" y="63" text-anchor="middle" font-size="11.5" fill="#334155">e Integración SHA limpio</text><text x="82" y="85" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">Est.: 4–6 h · Holgura 0</text></g>
      <g transform="translate(295,35)"><rect width="170" height="100" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/><text x="85" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#1e40af">MOD-01 y MOD-02</text><text x="85" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Manifiesto APA 7 e</text><text x="85" y="63" text-anchor="middle" font-size="11.5" fill="#334155">Infografía 300 DPI</text><text x="85" y="85" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">Est.: 2–3 h (Paralelo)</text></g>
      <g transform="translate(295,355)"><rect width="170" height="100" rx="12" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/><text x="85" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#1e40af">MOD-03 · DF-04</text><text x="85" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Matriz 39 Entidades,</text><text x="85" y="63" text-anchor="middle" font-size="11.5" fill="#334155">Mermaid y .drawio</text><text x="85" y="85" text-anchor="middle" font-size="11" font-weight="700" fill="#1d4ed8">Est.: 4–6 h (Paralelo)</text></g>
      <g transform="translate(295,195)"><rect width="165" height="100" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><text x="82" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">MOD-04 · CRÍTICO</text><text x="82" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">10 Capturas HD</text><text x="82" y="63" text-anchor="middle" font-size="11.5" fill="#334155">Reales (2880×1800 px)</text><text x="82" y="85" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">Est.: 2–3 h · Holgura 0</text></g>
      <g transform="translate(525,195)"><rect width="170" height="100" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><text x="85" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">MOD-05 · CRÍTICO</text><text x="85" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">05A Toolchain +</text><text x="85" y="63" text-anchor="middle" font-size="11.5" fill="#334155">05B Memoria APA 7</text><text x="85" y="85" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">Est.: 4–5 h · Holgura 0</text></g>
      <g transform="translate(755,195)"><rect width="160" height="100" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><text x="80" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#991b1b">MOD-06 · CRÍTICO</text><text x="80" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">DOCX / PDF + QA</text><text x="80" y="63" text-anchor="middle" font-size="11.5" fill="#334155">100% Páginas (4 Pas.)</text><text x="80" y="85" text-anchor="middle" font-size="11" font-weight="800" fill="#b91c1c">Est.: 3–4 h · Holgura 0</text></g>
      <g transform="translate(755,365)"><rect width="160" height="90" rx="12" fill="#f0fdfa" stroke="#0f766e" stroke-width="2.2"/><text x="80" y="23" text-anchor="middle" font-size="12" font-weight="800" fill="#115e59">MOD-07 · DF-07/08</text><text x="80" y="43" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">PPTX 14 Slides +</text><text x="80" y="60" text-anchor="middle" font-size="11.5" fill="#334155">Paquete Maestro</text><text x="80" y="79" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">Est.: 2–3 h (+ ensayos)</text></g>
      <g transform="translate(965,195)"><rect width="150" height="100" rx="12" fill="#0f172a" stroke="#dc2626" stroke-width="2.8"/><text x="75" y="24" text-anchor="middle" font-size="12" font-weight="800" fill="#fde68a">MOD-08 · CIERRE</text><text x="75" y="45" text-anchor="middle" font-size="12" font-weight="700" fill="#ffffff">Técnico · Editorial</text><text x="75" y="63" text-anchor="middle" font-size="11.5" fill="#cbd5e1">y Logístico LG-01..05</text><text x="75" y="85" text-anchor="middle" font-size="11" font-weight="800" fill="#93c5fd">Est.: 3–4 h</text></g>
    </svg>
  </div>
  <footer class="ft"><span>Naturaleza del gráfico: Planificación propuesta de cierre (no implica ejecución completada ni fecha de defensa confirmada)</span><span>Fuente editable: drawio/13-red-pert-ruta-critica.drawio</span></footer>
</div></body></html>`;

// ============================================================================
// 7. RUNNER (VALIDATES LAYOUT MATH, WRITES .drawio & RENDERS >=300 DPI PNG)
// ============================================================================
function renderHtmlToPng(htmlFile, pngFile, w, h, scale) {
  const url = 'file:///' + htmlFile.replace(/\\/g, '/');
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--default-background-color=ffffffff',
    `--window-size=${w},${h}`,
    `--force-device-scale-factor=${scale}`,
    `--screenshot=${pngFile}`,
    url,
  ], { stdio: 'pipe' });
}

// Validate geometry and entity totals (13+13+13 = 39 owned entities)
let ownedCount = 0;
const layouts = new Map();
for (const sheet of DER_SHEETS) {
  const owned = sheet.entities.filter((e) => e.group !== 'stub').length;
  ownedCount += owned;
  const boxes = computeSheetLayout(sheet);
  layouts.set(sheet.id, boxes);
}
if (ownedCount !== 39) {
  throw new Error(`Se esperaban 39 entidades propietarias en DER, encontradas: ${ownedCount}`);
}

const ptPerPx = (6.1 * 72) / SHEET_W;
if (DRY_RUN) {
  console.log(JSON.stringify({
    mode: 'DRY_RUN',
    derSheets: DER_SHEETS.length,
    ownedEntities: ownedCount,
    mgmtCharts: 3,
    canvasCss: `${SHEET_W}x${SHEET_H}`,
    outputPngPx: `${SHEET_W * 4}x${SHEET_H * 4}`,
    effectiveDpiAt61In: Math.round((SHEET_W * 4) / 6.1),
    physicalPrintPt: {
      entityHeader: +(12.6 * ptPerPx).toFixed(2),
      entityAttr: +(10.6 * ptPerPx).toFixed(2),
      sheetTitle: +(14.8 * ptPerPx).toFixed(2),
    },
  }));
  process.exit(0);
}

fs.mkdirSync(DRAWIO_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oneitb-df04-'));

try {
  for (const sheet of DER_SHEETS) {
    const boxes = layouts.get(sheet.id);
    const drawioPath = path.join(DRAWIO_DIR, `${sheet.id}.drawio`);
    const htmlPath = path.join(tmpDir, `${sheet.id}.html`);
    const pngPath = path.join(OUT_DIR, `${sheet.id}.png`);
    fs.writeFileSync(drawioPath, buildDerDrawioXml(sheet, boxes), 'utf8');
    fs.writeFileSync(htmlPath, buildDerHtml(sheet, boxes), 'utf8');
    renderHtmlToPng(htmlPath, pngPath, SHEET_W, SHEET_H, 4);
    console.log(`DER OK | ${sheet.id}.drawio + .png (${fs.statSync(pngPath).size} bytes, ${SHEET_W * 4}x${SHEET_H * 4}px)`);
  }

  const mgmtCharts = [
    { id: '11-cronograma-macro-2023-2026', drawio: CHART_11_DRAWIO, html: CHART_11_HTML },
    { id: '12-calendario-scrum-dos-semanas', drawio: CHART_12_DRAWIO, html: CHART_12_HTML },
    { id: '13-red-pert-ruta-critica', drawio: CHART_13_DRAWIO, html: CHART_13_HTML },
  ];

  for (const ch of mgmtCharts) {
    const drawioPath = path.join(DRAWIO_DIR, `${ch.id}.drawio`);
    const htmlPath = path.join(tmpDir, `${ch.id}.html`);
    const pngPath = path.join(OUT_DIR, `${ch.id}.png`);
    fs.writeFileSync(drawioPath, ch.drawio, 'utf8');
    fs.writeFileSync(htmlPath, ch.html, 'utf8');
    renderHtmlToPng(htmlPath, pngPath, 1200, 750, 2);
    console.log(`MGMT OK | ${ch.id}.drawio + .png (${fs.statSync(pngPath).size} bytes, 2400x1500px)`);
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
