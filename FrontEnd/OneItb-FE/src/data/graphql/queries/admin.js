import { gql } from '@apollo/client';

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
      totalReportsReceived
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
        status
        reason
      }
    }
  }
`;
