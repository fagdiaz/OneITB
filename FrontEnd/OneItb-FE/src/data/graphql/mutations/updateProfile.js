import { gql } from '@apollo/client';

// CvEditorProfile -> guarda el perfil con UpdateProfile -> recarga GET_USER_PROFILE
export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      success
      message
    }
  }
`;

// CvEditorProfile -> cambia la visibilidad con ToggleProfilePrivacy -> actualiza isPublicProfile
export const TOGGLE_PROFILE_PRIVACY = gql`
  mutation ToggleProfilePrivacy($isPublic: Boolean!) {
    toggleProfilePrivacy(isPublic: $isPublic) {
      id
      success
      message
    }
  }
`;
