import { gql } from '@apollo/client';

// academic.js (sin consumidor en src) -> define AddAcademicResource -> recurso de la materia
export const ADD_ACADEMIC_RESOURCE = gql`
  mutation AddAcademicResource(
    $subjectId: Int!
    $title: String!
    $description: String
    $category: AcademicResourceCategory
    $version: Int
    $fileUrl: String
    $externalUrl: String
  ) {
    addAcademicResource(
      subjectId: $subjectId
      title: $title
      description: $description
      category: $category
      version: $version
      fileUrl: $fileUrl
      externalUrl: $externalUrl
    ) {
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
      uploader {
        id
        firstName
        lastName
        role
        avatarUrl
      }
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
    }
  }
`;

// AcademicDashboard -> ejecuta UploadAcademicResource -> inserción en caché de recursos según categoría
export const UPLOAD_ACADEMIC_RESOURCE = gql`
  mutation UploadAcademicResource(
    $subjectId: Int!
    $title: String!
    $description: String
    $category: AcademicResourceCategory
    $version: Int
    $fileUrl: String
    $externalUrl: String
  ) {
    uploadAcademicResource(
      subjectId: $subjectId
      title: $title
      description: $description
      category: $category
      version: $version
      fileUrl: $fileUrl
      externalUrl: $externalUrl
    ) {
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
      uploader {
        id
        firstName
        lastName
        role
        avatarUrl
      }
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
    }
  }
`;

// AcademicDashboard -> ejecuta DeleteResource -> retiro del recurso de la lista en caché
export const DELETE_RESOURCE = gql`
  mutation DeleteResource($resourceId: UUID!) {
    deleteResource(resourceId: $resourceId) {
      id
      isActive
      updatedAt
    }
  }
`;

// academic.js (sin consumidor en src) -> define ToggleAcademicResourceStatus -> isActive y updatedAt
export const TOGGLE_ACADEMIC_RESOURCE_STATUS = gql`
  mutation ToggleAcademicResourceStatus($resourceId: UUID!) {
    toggleAcademicResourceStatus(resourceId: $resourceId) {
      id
      isActive
      updatedAt
    }
  }
`;

// AcademicDashboard -> ejecuta UpsertAcademicProgress -> progreso guardado y recarga de consultas
export const UPSERT_ACADEMIC_PROGRESS = gql`
  mutation UpsertAcademicProgress(
    $userId: UUID!
    $subjectId: Int!
    $score: Decimal
    $status: AcademicProgressStatus!
    $notes: String
  ) {
    upsertAcademicProgress(
      userId: $userId
      subjectId: $subjectId
      score: $score
      status: $status
      notes: $notes
    ) {
      id
      score
      status
      notes
      updatedAt
      user {
        id
        firstName
        lastName
        role
      }
      subject {
        id
        name
        code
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

// AcademicDashboard -> ejecuta SyncSiuGrades -> resumen de importación y recarga del progreso
export const SYNC_SIU_GRADES = gql`
  mutation SyncSiuGrades($subjectId: Int!) {
    syncSiuGrades(subjectId: $subjectId) {
      subjectId
      processed
      created
      updated
      skipped
      message
      skippedItems
    }
  }
`;
