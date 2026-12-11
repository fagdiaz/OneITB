import { gql } from '@apollo/client';

const SUPPORT_TICKET_FIELDS = gql`
  fragment SupportTicketFields on SupportTicket {
    id userId subject description status resolutionNote resolvedAt createdAt updatedAt
    isHighPriority appealedAt canSendFollowUp assignedProfessorId
  }
`;

const TICKET_DERIVATION_FIELDS = gql`
  fragment TicketDerivationFields on SupportTicket {
    derivationNote
    assignedProfessor { id fullName }
  }
`;

export const MY_SUPPORT_TICKETS = gql`
  ${SUPPORT_TICKET_FIELDS}
  query MySupportTickets {
    mySupportTickets { ...SupportTicketFields }
  }
`;

export const ALL_SUPPORT_TICKETS = gql`
  ${SUPPORT_TICKET_FIELDS}
  ${TICKET_DERIVATION_FIELDS}
  query AllSupportTickets($status: String) {
    allSupportTickets(status: $status) {
      ...SupportTicketFields
      ...TicketDerivationFields
      user { id fullName }
    }
  }
`;

export const CREATE_SUPPORT_TICKET = gql`
  ${SUPPORT_TICKET_FIELDS}
  mutation CreateSupportTicket($subject: String!, $description: String!) {
    createSupportTicket(subject: $subject, description: $description) { ...SupportTicketFields }
  }
`;

export const ASSIGNED_SUPPORT_TICKETS = gql`
  ${SUPPORT_TICKET_FIELDS}
  ${TICKET_DERIVATION_FIELDS}
  query AssignedSupportTickets {
    assignedSupportTickets {
      ...SupportTicketFields
      ...TicketDerivationFields
      user { id fullName }
    }
  }
`;

export const ASSIGNABLE_SUPPORT_PROFESSORS = gql`
  query AssignableSupportProfessors {
    assignableSupportProfessors { id fullName }
  }
`;

export const ASSIGNED_SUPPORT_TICKET_SUMMARIES = gql`
  query AssignedSupportTicketSummaries {
    assignedSupportTickets { id status }
  }
`;

export const SUPPORT_TICKET_DETAIL = gql`
  ${SUPPORT_TICKET_FIELDS}
  ${TICKET_DERIVATION_FIELDS}
  query SupportTicketDetail($ticketId: UUID!, $page: Int) {
    supportTicketDetail(ticketId: $ticketId, page: $page) {
      ticket {
        ...SupportTicketFields
        ...TicketDerivationFields
        user { id fullName }
      }
      hasOlderComments
      comments {
        id message isAppeal createdAt
        author { id fullName role }
      }
    }
  }
`;

export const ADD_SUPPORT_TICKET_COMMENT = gql`
  ${SUPPORT_TICKET_FIELDS}
  mutation AddSupportTicketComment($ticketId: UUID!, $message: String!) {
    addSupportTicketComment(ticketId: $ticketId, message: $message) { ...SupportTicketFields }
  }
`;

export const UPDATE_SUPPORT_TICKET_STATUS = gql`
  ${SUPPORT_TICKET_FIELDS}
  mutation UpdateSupportTicketStatus($ticketId: UUID!, $status: String!, $note: String) {
    updateSupportTicketStatus(ticketId: $ticketId, status: $status, note: $note) { ...SupportTicketFields }
  }
`;

const ticketQueryNames = new Set([
  'MySupportTickets', 'AllSupportTickets', 'AssignedSupportTickets', 'AssignedSupportTicketSummaries', 'SupportTicketDetail',
]);

// Cambio de soporte -> vuelve a leer las consultas activas de tickets -> Apollo
export const refreshSupportTicketQueries = (client) => {
  void client.refetchQueries({
    include: 'active',
    onQueryUpdated: (query) => ticketQueryNames.has(query.queryName) ? query.refetch() : false,
  }).catch(() => {
    // Cada consulta muestra su propio error de sincronización.
  });
};

export const DERIVE_SUPPORT_TICKET_TO_PROFESSOR = gql`
  ${SUPPORT_TICKET_FIELDS}
  ${TICKET_DERIVATION_FIELDS}
  mutation DeriveSupportTicketToProfessor($ticketId: UUID!, $professorId: UUID!, $derivationNote: String!) {
    deriveSupportTicketToProfessor(ticketId: $ticketId, professorId: $professorId, derivationNote: $derivationNote) {
      ...SupportTicketFields
      ...TicketDerivationFields
    }
  }
`;
