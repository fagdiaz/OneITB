import { gql } from '@apollo/client';

const JOB_OFFER_FIELDS = gql`
  fragment JobOfferFields on JobOffer {
    id
    title
    company
    description
    location
    isActive
    isHighPriority
    targetCareers { career { id name code } }
    createdAt
    employer {
      id
      fullName
      role
      avatarUrl
    }
    applications {
      id
      status
      appliedAt
    }
  }
`;

const JOB_APPLICATION_FIELDS = gql`
  fragment JobApplicationFields on JobApplication {
    id
    status
    appliedAt
    applicant {
      id
      firstName
      lastName
      fullName
      role
      avatarUrl
      isActive
    }
  }
`;

// JobBoard -> consulta JobOffers con onlyActive -> página de ofertas activas
export const GET_JOB_OFFERS = gql`
  ${JOB_OFFER_FIELDS}
  query JobOffers($onlyActive: Boolean, $first: Int, $after: String) {
    jobOffers(onlyActive: $onlyActive, first: $first, after: $after) {
      nodes {
        ...JobOfferFields
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      totalCount
    }
  }
`;

// JobBoard -> ejecuta CreateJobOffer -> nueva oferta en la caché de JobOffers
export const CREATE_JOB_OFFER = gql`
  ${JOB_OFFER_FIELDS}
  mutation CreateJobOffer(
    $title: String!
    $company: String!
    $description: String!
    $location: String!
    $careerIds: [Int!]!
  ) {
    createJobOffer(
      title: $title
      company: $company
      description: $description
      location: $location
      careerIds: $careerIds
    ) {
      ...JobOfferFields
    }
  }
`;

// EmployerJobOffers -> edita campos sin reemplazar postulantes -> oferta normalizada en Apollo
export const UPDATE_JOB_OFFER = gql`
  mutation UpdateJobOffer(
    $jobOfferId: UUID!
    $title: String!
    $company: String!
    $description: String!
    $location: String!
    $careerIds: [Int!]!
  ) {
    updateJobOffer(
      jobOfferId: $jobOfferId
      title: $title
      company: $company
      description: $description
      location: $location
      careerIds: $careerIds
    ) {
      id
      title
      company
      description
      location
      targetCareers { career { id name code } }
      isHighPriority
    }
  }
`;

// EmployerJobOffers -> desactiva la oferta -> estado actualizado en Apollo
export const CLOSE_JOB_OFFER = gql`
  mutation CloseJobOffer($jobOfferId: UUID!) {
    closeJobOffer(jobOfferId: $jobOfferId) {
      id
      isActive
    }
  }
`;

// EmployerJobOffers -> consulta MyJobOffers -> página de ofertas propias con postulaciones
export const GET_MY_JOB_OFFERS = gql`
  ${JOB_OFFER_FIELDS}
  ${JOB_APPLICATION_FIELDS}
  query MyJobOffers($first: Int, $after: String) {
    myJobOffers(first: $first, after: $after) {
      nodes {
        ...JobOfferFields
        applications {
          ...JobApplicationFields
        }
      }
      pageInfo {
        hasNextPage
        endCursor
      }
      totalCount
    }
  }
`;

// jobs.js (sin consumidor en src) -> define ApplyToJob -> postulación por jobOfferId
export const APPLY_TO_JOB = gql`
  ${JOB_APPLICATION_FIELDS}
  mutation ApplyToJob($jobOfferId: UUID!) {
    applyToJob(jobOfferId: $jobOfferId) {
      ...JobApplicationFields
    }
  }
`;

// EmployerJobOffers -> ejecuta UpdateApplicationStatus -> postulación seleccionada con nuevo estado
export const UPDATE_APPLICATION_STATUS = gql`
  ${JOB_APPLICATION_FIELDS}
  mutation UpdateApplicationStatus($applicationId: UUID!, $status: JobApplicationStatus!) {
    updateApplicationStatus(applicationId: $applicationId, status: $status) {
      ...JobApplicationFields
    }
  }
`;

// JobBoard y Nav -> se suscriben a JobOfferCreated -> ofertas en vivo y contador de empleos
export const JOB_OFFER_CREATED = gql`
  ${JOB_OFFER_FIELDS}
  subscription JobOfferCreated {
    jobOfferCreated {
      ...JobOfferFields
    }
  }
`;

const APPLICATION_CV_FIELDS = gql`
  fragment CapturedCvFields on ApplicationCv {
    schemaVersion name title email phone careerNames linkedIn website summary
    experience { company role startDate endDate location description }
    education { institution degree startDate endDate location description }
    projects { name role startDate endDate url description }
    skills { name level }
    languages { name level }
  }
`;

// ApplyCvDialog -> consulta MyApplicationCvPreview sin caché -> CV, versión y permiso de envío
export const MY_APPLICATION_CV_PREVIEW = gql`
  ${APPLICATION_CV_FIELDS}
  query MyApplicationCvPreview {
    myApplicationCvPreview { version canSubmit cv { ...CapturedCvFields } }
  }
`;

// CandidateCvDialog -> consulta ApplicationCvById sin caché -> CV guardado de la postulación
export const APPLICATION_CV = gql`
  ${APPLICATION_CV_FIELDS}
  query ApplicationCvById($applicationId: UUID!) {
    applicationCv(applicationId: $applicationId) { ...CapturedCvFields }
  }
`;

// JobBoard -> ejecuta ApplyWithCv con expectedCvVersion -> postulación en la caché de JobOffers
export const APPLY_WITH_CV = gql`
  mutation ApplyWithCv($jobOfferId: UUID!, $expectedCvVersion: String!) {
    applyWithCv(jobOfferId: $jobOfferId, expectedCvVersion: $expectedCvVersion) {
      id jobOfferId status appliedAt
    }
  }
`;

// EmployerJobOffers -> consulta GetEmploymentApplication por ID -> selección desde enlace directo
export const GET_EMPLOYMENT_APPLICATION = gql`
  query GetEmploymentApplication($applicationId: UUID!) {
    employmentApplication(applicationId: $applicationId) {
      id
      jobOfferId
      applicantId
      status
      appliedAt
    }
  }
`;

// Solicitud aprobada -> consulta ofertas activas e inactivas por empleador -> página administrativa
export const GET_EMPLOYER_JOB_OFFERS = gql`
  query EmployerJobOffers($employerId: UUID!, $first: Int!, $after: String) {
    jobOffers(onlyActive: false, where: { employerId: { eq: $employerId } }, first: $first, after: $after) {
      nodes { id title isActive isHighPriority }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

// Panel de gestión -> busca ofertas con filtros del servidor -> página para moderación
export const GET_MANAGED_JOB_OFFERS = gql`
  query ManagedJobOffers($where: JobOfferFilterInput, $first: Int!, $after: String) {
    jobOffers(onlyActive: false, where: $where, first: $first, after: $after) {
      nodes { id title company location isActive isHighPriority }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

// Carreras del muro -> consulta ofertas activas por prioridad -> resumen de la cartelera
export const GET_CAREER_JOB_OFFERS = gql`
  query CareerJobOffers($careerIds: [Int!]!) {
    jobOffers(onlyActive: true, careerIds: $careerIds, first: 3) {
      nodes { id title company location isActive isHighPriority }
    }
  }
`;

// Personal de moderación -> cambia la vigencia o delega acciones de administración -> oferta actualizada
export const SET_JOB_OFFER_ADMIN_STATUS = gql`
  mutation SetJobOfferAdminStatus($offerId: UUID!, $isActive: Boolean, $isHighPriority: Boolean, $reviewNote: String) {
    setJobOfferAdminStatus(offerId: $offerId, isActive: $isActive, isHighPriority: $isHighPriority, reviewNote: $reviewNote) {
      id isActive isHighPriority
    }
  }
`;
