import { gql } from '@apollo/client';

// SubjectManagement -> consulta GetCareers -> carreras para el selector de materias
export const GET_CAREERS = gql`
  query GetCareers {
    careers {
      id
      name
      code
      isActive
    }
  }
`;

// CareerManagement -> consulta también carreras inactivas -> catálogo administrativo
export const GET_ADMIN_CAREERS = gql`
  query GetAdminCareers {
    adminCareers { id name code isActive }
  }
`;

// AcademicDashboard -> consulta GetMyCareers -> carreras asignadas al usuario
export const GET_MY_CAREERS = gql`
  query GetMyCareers {
    myCareers {
      id
      name
      code
      isActive
    }
  }
`;
