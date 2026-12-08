import { gql } from '@apollo/client';

// PublicCertificate -> consulta GetPublicCertificate por ID -> datos de la constancia pública
export const GET_PUBLIC_CERTIFICATE = gql`
  query GetPublicCertificate($id: UUID!) {
    publicCertificate(id: $id) {
      id
      studentFullName
      subjectName
      subjectCode
      careerName
      score
      status
      updatedAt
    }
  }
`;
