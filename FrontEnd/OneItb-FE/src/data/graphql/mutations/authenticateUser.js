import { gql } from '@apollo/client';

// Login -> ejecuta Login -> token e identidad para iniciar sesión
export const AUTHENTICATE_USER = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      token
      username
      isAuthenticated
      id
      role
      email
    }
  }
`;

// MicrosoftRedirectCallback -> canjea accessToken con MicrosoftLogin -> token e identidad de OneITB
export const MICROSOFT_LOGIN = gql`
  mutation MicrosoftLogin($accessToken: String!) {
    microsoftLogin(accessToken: $accessToken) {
      token
      username
      isAuthenticated
      id
      role
      email
    }
  }
`;
