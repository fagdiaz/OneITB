import { gql } from '@apollo/client';

// AcademicDashboard -> consulta GetAcademicResources -> recursos de la materia filtrados por categoría
export const GET_ACADEMIC_RESOURCES = gql`
  query GetAcademicResources($subjectId: Int!, $searchTerm: String, $category: AcademicResourceCategory) {
    academicResources(subjectId: $subjectId, searchTerm: $searchTerm, category: $category) {
      id
      title
      description
      fileUrl
      externalUrl
      resourceType
      category
      version
      createdAt
      isActive
      subject {
        id
        name
        code
        career {
          id
          name
          code
        }
      }
      uploader {
        id
        firstName
        lastName
        role
        avatarUrl
      }
    }
  }
`;

// queries/academic -> declara GetResourcesBySubject -> recursos por materia sin consumidor directo
export const GET_RESOURCES_BY_SUBJECT = gql`
  query GetResourcesBySubject($subjectId: Int!, $searchTerm: String, $category: AcademicResourceCategory) {
    resourcesBySubject(subjectId: $subjectId, searchTerm: $searchTerm, category: $category) {
      id
      title
      description
      fileUrl
      externalUrl
      resourceType
      category
      version
      createdAt
      isActive
      subject {
        id
        name
        code
        career {
          id
          name
          code
        }
      }
      uploader {
        id
        firstName
        lastName
        role
        avatarUrl
      }
    }
  }
`;

// AcademicDashboard y UserProfile -> consultan GetMyAcademicProgress -> progreso propio por materia
export const GET_MY_ACADEMIC_PROGRESS = gql`
  query GetMyAcademicProgress {
    myAcademicProgress {
      id
      score
      status
      notes
      updatedAt
      subject {
        id
        name
        code
        career {
          id
          name
          code
        }
      }
      assignedBy {
        id
        firstName
        lastName
        role
      }
    }
  }
`;

// AcademicDashboard -> consulta GetAcademicProgressForUser -> progreso del estudiante seleccionado
export const GET_ACADEMIC_PROGRESS_FOR_USER = gql`
  query GetAcademicProgressForUser($userId: UUID!) {
    academicProgressForUser(userId: $userId) {
      id
      score
      status
      notes
      updatedAt
      subject {
        id
        name
        code
        career {
          id
          name
          code
        }
      }
      assignedBy {
        id
        firstName
        lastName
        role
      }
    }
  }
`;

// Administración -> busca en todo el padrón y trae el progreso -> página de estudiantes
export const GET_ACADEMIC_STUDENT_PROGRESS = gql`
  query GetAcademicStudentProgress($searchTerm: String, $after: String) {
    academicStudentProgress(searchTerm: $searchTerm, after: $after) {
      items {
        id
        firstName
        lastName
        progress {
          id
          score
          status
          notes
          updatedAt
          subject { id name code }
          assignedBy { id firstName lastName }
        }
      }
      hasNextPage
      nextCursor
    }
  }
`;

// AcademicDashboard -> consulta notas persistidas por materia y comisión -> historial docente
export const GET_RECORDED_ACADEMIC_PROGRESS = gql`
  query GetRecordedAcademicProgress($subjectId: Int!, $sectionId: UUID, $first: Int!, $after: String) {
    recordedAcademicProgress(subjectId: $subjectId, sectionId: $sectionId, first: $first, after: $after) {
      items {
        id
        score
        status
        notes
        updatedAt
        user { id firstName lastName }
        assignedBy { id firstName lastName }
      }
      hasNextPage
      nextCursor
    }
  }
`;

// AcademicDashboard -> consulta GetAcademicStudents -> páginas de estudiantes de la materia
export const GET_ACADEMIC_STUDENTS = gql`
  query GetAcademicStudents($subjectId: Int!, $first: Int!, $after: String) {
    academicStudents(subjectId: $subjectId, first: $first, after: $after) {
      items {
        id
        firstName
        lastName
        role
      }
      totalCount
      hasNextPage
      nextCursor
    }
  }
`;

// AcademicDashboard -> consulta GetAcademicTarget -> destino académico indicado en la URL
export const GET_ACADEMIC_TARGET = gql`
  query GetAcademicTarget($subjectId: Int!, $resourceId: UUID, $progressId: UUID) {
    academicTarget(subjectId: $subjectId, resourceId: $resourceId, progressId: $progressId) {
      careerId
      subjectId
      resourceId
      progressId
    }
  }
`;
