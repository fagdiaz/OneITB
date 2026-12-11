import { gql } from '@apollo/client';

// AcademicDashboard, GlobalSearch y Feed -> consultan GetSubjects -> materias activas
export const GET_SUBJECTS = gql`
  query GetSubjects($careerId: Int) {
    subjects(careerId: $careerId) {
      id
      name
      code
      year
      isActive
      career {
        id
        name
        code
        isActive
      }
      prerequisites {
        id
        name
        code
        year
      }
    }
  }
`;

// SubjectManagement -> consulta el catálogo con estado -> materias activas e inactivas
export const GET_ADMIN_SUBJECTS = gql`
  query GetAdminSubjects {
    adminSubjects {
      id
      name
      code
      year
      isActive
      career {
        id
        name
        code
        isActive
      }
      prerequisites {
        id
        name
        code
        year
      }
    }
  }
`;
