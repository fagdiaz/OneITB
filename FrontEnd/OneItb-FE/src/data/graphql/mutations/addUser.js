import { gql } from '@apollo/client';

// Register -> ejecuta RegisterUser -> alta de cuenta y redirección a /login
export const ADD_USER = gql`
mutation RegisterUser($input: RegisterInput!) {
    registerUser(input: $input) {                  
        id
        success
        message           
    }
}
`;
