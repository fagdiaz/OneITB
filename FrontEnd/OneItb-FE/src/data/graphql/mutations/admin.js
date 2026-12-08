import { gql } from '@apollo/client';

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
