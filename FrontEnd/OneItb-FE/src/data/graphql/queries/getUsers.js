import { gql } from '@apollo/client';

// getUsers.js (sin consumidor en src) -> define la consulta users -> campos de usuario
export const GET_USERS = gql`
query{
  users {
    id,
    fullName,
    password
  }
}
`;