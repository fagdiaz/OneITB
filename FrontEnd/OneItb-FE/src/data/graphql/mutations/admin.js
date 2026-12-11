import { gql } from '@apollo/client';

// Alta de personal -> ejecuta CreateStaffUser -> cuenta activa y confirmación
export const CREATE_STAFF_USER = gql`
  mutation CreateStaffUser($input: CreateStaffUserInput!) {
    createStaffUser(input: $input) {
      id
      success
      message
    }
  }
`;

// EditUserModal -> ejecuta UpdateUserRole -> cambio de rol y recarga de usuarios
export const UPDATE_USER_ROLE = gql`
  mutation UpdateUserRole($userId: UUID!, $newRole: String!, $adminPassword: String) {
    updateUserRole(userId: $userId, newRole: $newRole, adminPassword: $adminPassword) {
      id
      success
      message
    }
  }
`;

// EditUserModal -> ejecuta UpdateUserStatus -> cambio de estado y recarga de usuarios
export const UPDATE_USER_STATUS = gql`
  mutation UpdateUserStatus($userId: UUID!, $isActive: Boolean!) {
    updateUserStatus(userId: $userId, isActive: $isActive) {
      id
      success
      message
    }
  }
`;

// EditUserModal y Feed -> ejecutan SilenceUser -> silencio temporal del usuario
export const SILENCE_USER = gql`
  mutation SilenceUser($userId: UUID!, $hours: Int!) {
    silenceUser(userId: $userId, hours: $hours) {
      id
      success
      message
    }
  }
`;

// Gestión de usuarios -> ejecuta UnsilenceUser -> silencio quitado
export const UNSILENCE_USER = gql`
  mutation UnsilenceUser($userId: UUID!) {
    unsilenceUser(userId: $userId) {
      id
      success
      message
    }
  }
`;

// Panel de moderación -> persiste el estado elegido -> visibilidad y baja lógica resultantes
export const SET_MODERATION_INQUIRY_VISIBILITY = gql`
  mutation SetModerationInquiryVisibility($inquiryId: UUID!, $isHidden: Boolean!, $reason: String!, $reactivateInactive: Boolean, $reportId: UUID) {
    moderateInquiryVisibility(inquiryId: $inquiryId, isHidden: $isHidden, reason: $reason, reactivateInactive: $reactivateInactive, reportId: $reportId) {
      id
      isActive
      isHiddenByModerator
      updatedAt
    }
  }
`;

export const SET_MODERATION_COMMENT_VISIBILITY = gql`
  mutation SetModerationCommentVisibility($commentId: UUID!, $isHidden: Boolean!, $reason: String!, $reactivateInactive: Boolean, $reportId: UUID) {
    moderateCommentVisibility(commentId: $commentId, isHidden: $isHidden, reason: $reason, reactivateInactive: $reactivateInactive, reportId: $reportId) {
      id
      inquiryId
      isActive
      isHiddenByModerator
      updatedAt
    }
  }
`;
