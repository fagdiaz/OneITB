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

// Formulario de carrera -> guarda código y nombre con SaveCareer -> catálogo administrativo
export const SAVE_CAREER = gql`
  mutation SaveCareer($id: Int, $name: String!, $code: String!) {
    saveCareer(id: $id, name: $name, code: $code) { id name code isActive }
  }
`;

// Tabla de carreras -> guarda el estado deseado -> catálogo administrativo
export const SET_CAREER_STATUS = gql`
  mutation SetCareerStatus($id: Int!, $isActive: Boolean!) {
    setCareerStatus(id: $id, isActive: $isActive) { id name code isActive }
  }
`;
