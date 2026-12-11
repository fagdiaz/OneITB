import { gql } from '@apollo/client';

export const reportStatusLabels = new Map([
  ['Pending', 'Pendiente'],
  ['Resolved', 'Resuelto'],
  ['Rejected', 'Rechazado'],
  ['Dismissed', 'Rechazado'],
  ['Reviewed', 'Revisado'],
]);

// UserManagement -> consulta GetAdminUsers -> tabla de usuarios, cuentas y métricas
export const GET_ADMIN_USERS = gql`
  query GetAdminUsers {
    users {
      id
      firstName
      lastName
      role
      isActive
      mutedUntil
      totalPosts
      totalComments
      totalLikesReceived
      receivedReportsCount
      receivedReportIds {
        id
        targetType
        status
        createdAt
      }
      account {
        email
      }
    }
  }
`;

// ModerationManagement -> consulta GetCommunityReports -> reportes pendientes e historial
export const GET_COMMUNITY_REPORTS = gql`
  query GetCommunityReports {
    communityReports {
      id
      commentId
      reason
      status
      createdAt
      reporter {
        id
        firstName
        lastName
      }
      inquiry {
        id
        title
      }
      comment {
        id
        content
        user {
          id
          firstName
          lastName
        }
      }
    }
  }
`;

// Filtro de visibilidad -> pagina publicaciones y cuenta ambos estados -> panel de moderación
export const GET_MODERATION_INQUIRIES = gql`
  query GetModerationInquiries($visible: Boolean, $after: String, $searchTerm: String) {
    page: moderationInquiries(visible: $visible, searchTerm: $searchTerm, first: 10, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id title content publishDate isActive isHiddenByModerator reportCount
        user { id firstName lastName role }
        subject { id name }
      }
    }
    all: moderationInquiries(searchTerm: $searchTerm, first: 1) { totalCount }
    active: moderationInquiries(visible: true, searchTerm: $searchTerm, first: 1) { totalCount }
  }
`;

// Filtro de visibilidad -> pagina comentarios y cuenta ambos estados -> panel de moderación
export const GET_MODERATION_COMMENTS = gql`
  query GetModerationComments($visible: Boolean, $after: String, $searchTerm: String) {
    page: moderationComments(visible: $visible, searchTerm: $searchTerm, first: 10, after: $after) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id content createdAt isActive isHiddenByModerator reportCount
        user { id firstName lastName role }
        inquiry { id title content }
      }
    }
    all: moderationComments(searchTerm: $searchTerm, first: 1) { totalCount }
    active: moderationComments(visible: true, searchTerm: $searchTerm, first: 1) { totalCount }
  }
`;

// Publicación seleccionada -> consulta texto, autor y actividad -> detalle para moderación
export const GET_MODERATION_PUBLICATION = gql`
  query GetModerationPublication($inquiryId: UUID!) {
    moderationPublication(inquiryId: $inquiryId) {
      id
      title
      content
      authorName
      authorAvatarUrl
      publishDate
      isActive
      isHiddenByModerator
      reactionCount
      comments {
        id
        content
        authorName
        authorAvatarUrl
        createdAt
        parentCommentId
        isActive
        isHiddenByModerator
        reactionCount
      }
    }
  }
`;

// ModerationAuditManagement -> consulta GetModerationAudits -> historial de acciones de moderación
export const GET_MODERATION_AUDITS = gql`
  query GetModerationAudits($first: Int!) {
    moderationAudits(first: $first) {
      id
      action
      summary
      createdAt
      actorUser {
        id
        firstName
        lastName
        role
      }
      targetUser {
        id
        firstName
        lastName
        role
      }
      targetInquiry {
        id
        title
      }
      targetComment {
        id
        content
      }
      targetReport {
        id
        inquiryId
        commentId
        status
        reason
      }
    }
  }
`;

// Objetivo de auditoría -> carga el contenido completo y los adjuntos -> diálogo de inspección
export const GET_MODERATION_CONTENT = gql`
  query GetModerationContent($inquiryId: UUID, $commentId: UUID) {
    moderationContent(inquiryId: $inquiryId, commentId: $commentId) {
      id
      title
      content
      authorName
      createdAt
      isActive
      isHiddenByModerator
      fileUrl
      attachments {
        id
        fileUrl
        contentType
        originalFileName
        sortOrder
      }
    }
  }
`;
