import { gql } from '@apollo/client';

// AcademicOnboarding -> ejecuta ConfirmStudentCareer -> carrera confirmada y perfil actualizado
export const CONFIRM_STUDENT_CAREER = gql`
  mutation ConfirmStudentCareer($careerId: Int!) {
    confirmStudentCareer(careerId: $careerId) {
      id
      name
      code
      isActive
    }
  }
`;

// Módulo careers (sin consumidor en src) -> declara LinkUserToCareers -> carreras vinculadas
export const LINK_USER_TO_CAREERS = gql`
  mutation LinkUserToCareers($careerIds: [Int!]!) {
    linkUserToCareers(careerIds: $careerIds) {
      id
      name
      code
      isActive
    }
  }
`;
