import { gql } from '@apollo/client';

// EmployerLogin -> ejecuta RequestMagicLink -> mensaje sobre la solicitud del enlace de acceso
export const REQUEST_MAGIC_LINK = gql`
    mutation RequestMagicLink($email: String!, $cuit: String!) {
        requestMagicLink(email: $email, cuit: $cuit) {
            accepted
            message
        }
    }
`;

// EmployerLogin -> canjea la credencial con LoginWithMagicLink -> token para la sesión de empleador
export const LOGIN_WITH_MAGIC_LINK = gql`
    mutation LoginWithMagicLink($token: String!) {
        loginWithMagicLink(token: $token)
    }
`;
