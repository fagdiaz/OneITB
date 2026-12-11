import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import {
  ADD_SUPPORT_TICKET_COMMENT, ALL_SUPPORT_TICKETS, ASSIGNABLE_SUPPORT_PROFESSORS, ASSIGNED_SUPPORT_TICKETS,
  DERIVE_SUPPORT_TICKET_TO_PROFESSOR, MY_SUPPORT_TICKETS, SUPPORT_TICKET_DETAIL, UPDATE_SUPPORT_TICKET_STATUS,
} from '../../data/graphql/support';
import { SupportTicketModal } from '../support/SupportTicketModal';
import { TicketManagement } from './TicketManagement';

const pending = {
  __typename: 'SupportTicket',
  id: 'ticket-001',
  userId: 'user-001',
  user: { __typename: 'User', id: 'user-001', fullName: 'Ana Pérez' },
  subject: 'Acceso al aula',
  description: 'Falla el ingreso.',
  createdAt: '2026-12-11T12:00:00Z',
  updatedAt: null,
  resolvedAt: null,
  appealedAt: null,
  status: 'Pending',
  resolutionNote: null,
  isHighPriority: false,
  canSendFollowUp: false,
  assignedProfessorId: null,
  assignedProfessor: null,
  derivationNote: null,
};
const rejected = { ...pending, id: 'ticket-002', subject: 'Otro pedido', status: 'Rejected', resolutionNote: 'Ya gestionado.' };
const professor = { __typename: 'User', id: 'professor-001', fullName: 'Lucía Pérez' };
const derived = {
  ...pending, assignedProfessorId: professor.id, assignedProfessor: professor,
  derivationNote: 'Verificar la nota del parcial.',
};

const detailMock = (ticket, comments = []) => ({
  request: { query: SUPPORT_TICKET_DETAIL, variables: { ticketId: ticket.id, page: 0 } },
  result: { data: { supportTicketDetail: { __typename: 'SupportTicketDetail', ticket, comments, hasOlderComments: false } } },
});

const queueMock = (tickets) => ({
  request: { query: ALL_SUPPORT_TICKETS }, result: { data: { allSupportTickets: tickets } },
});

it('pins priority cases and moves a resolved ticket to its new filter', async () => {
  const priority = { ...pending, isHighPriority: true };
  const approved = { ...priority, status: 'Approved', resolutionNote: 'Acceso restablecido.' };
  const mocks = [
    queueMock([rejected, priority]),
    detailMock(priority),
    {
      request: {
        query: UPDATE_SUPPORT_TICKET_STATUS,
        variables: { ticketId: priority.id, status: 'Approved', note: approved.resolutionNote },
      },
      result: { data: { updateSupportTicketStatus: approved } },
    },
    queueMock([approved, rejected]),
    detailMock(approved),
  ];
  render(<MockedProvider mocks={mocks}><TicketManagement /></MockedProvider>);
  expect(await screen.findByText('ID ticket-001')).toBeVisible();
  expect(within(screen.getAllByRole('article')[0]).getByText('Alta prioridad')).toBeVisible();
  expect(within(screen.getAllByRole('article')[0]).getByText(/Creado/)).toBeVisible();

  const search = screen.getByRole('searchbox', { name: 'Buscar tickets' });
  fireEvent.change(search, { target: { value: 'ticket-002' } });
  expect(screen.getByText('Otro pedido')).toBeVisible();
  expect(screen.queryByText(pending.subject)).toBeNull();
  fireEvent.change(search, { target: { value: 'ana perez' } });
  fireEvent.click(screen.getByRole('button', { name: 'Pendiente', exact: true }));
  fireEvent.click(screen.getByRole('button', { name: /Acceso al aula/ }));

  const note = await screen.findByLabelText('Nota de estado (opcional)');
  fireEvent.change(note, { target: { value: '  Acceso restablecido.  ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Aprobar' }));
  expect(await screen.findByText('Ticket resuelto.')).toBeVisible();
  expect(screen.queryByText(pending.subject)).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Aprobado', exact: true }));
  expect(within(screen.getByRole('article')).getByText('Aprobado')).toBeVisible();
});

it('assigns an open ticket while preserving its pending status', async () => {
  const mocks = [
    queueMock([pending]),
    detailMock(pending),
    { request: { query: ASSIGNABLE_SUPPORT_PROFESSORS }, result: { data: { assignableSupportProfessors: [professor] } } },
    {
      request: {
        query: DERIVE_SUPPORT_TICKET_TO_PROFESSOR,
        variables: { ticketId: pending.id, professorId: professor.id, derivationNote: derived.derivationNote },
      },
      result: { data: { deriveSupportTicketToProfessor: derived } },
    },
    queueMock([derived]),
    detailMock(derived),
  ];
  render(<MockedProvider mocks={mocks}><TicketManagement /></MockedProvider>);
  fireEvent.click(await screen.findByRole('button', { name: /Acceso al aula/ }));
  fireEvent.click(await screen.findByRole('button', { name: 'Derivar a profesor' }));
  await screen.findByRole('option', { name: professor.fullName });
  fireEvent.change(screen.getByRole('combobox', { name: 'Derivar a profesor' }), { target: { value: professor.id } });
  fireEvent.change(screen.getByLabelText('Nota de derivación'), { target: { value: derived.derivationNote } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar derivación' }));
  expect(await screen.findByText('Ticket derivado.')).toBeVisible();
  expect(screen.getByText(professor.fullName, { exact: false })).toBeVisible();
  expect(within(screen.getByRole('article')).getByText('Pendiente')).toBeVisible();
});

it('opens the exact assigned ticket and lets its professor start review', async () => {
  const started = { ...derived, status: 'InProgress' };
  const assignedMock = (ticket) => ({
    request: { query: ASSIGNED_SUPPORT_TICKETS }, result: { data: { assignedSupportTickets: [ticket] } },
  });
  const mocks = [
    assignedMock(derived),
    detailMock(derived),
    {
      request: {
        query: UPDATE_SUPPORT_TICKET_STATUS,
        variables: { ticketId: derived.id, status: 'InProgress', note: null },
      },
      result: { data: { updateSupportTicketStatus: started } },
    },
    assignedMock(started),
    detailMock(started),
  ];
  render(<MockedProvider mocks={mocks}><SupportTicketModal role="Profesor" viewerId={professor.id}
    initialTab="assigned" initialTicketId={derived.id} onClose={() => {}} /></MockedProvider>);
  expect(screen.getByRole('button', { name: 'Tickets derivados a mí' })).toHaveAttribute('aria-pressed', 'true');
  expect(await screen.findByText(derived.derivationNote, { exact: false })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Pasar a En proceso' }));
  expect(await screen.findByText('Ticket en proceso.')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Pasar a En proceso' })).toBeNull();
});

it('shows and posts an appeal in the same thread', async () => {
  const message = 'Solicito otra revisión.';
  const reopened = { ...rejected, status: 'Pending', appealedAt: '2026-12-11T13:00:00Z' };
  const comment = {
    __typename: 'SupportTicketComment', id: 'comment-001', message, isAppeal: true,
    createdAt: reopened.appealedAt, author: { ...pending.user, role: 'Estudiante' },
  };
  const ownMock = (ticket) => ({
    request: { query: MY_SUPPORT_TICKETS }, result: { data: { mySupportTickets: [ticket] } },
  });
  const mocks = [
    ownMock(rejected),
    detailMock(rejected),
    {
      request: { query: ADD_SUPPORT_TICKET_COMMENT, variables: { ticketId: rejected.id, message } },
      result: { data: { addSupportTicketComment: reopened } },
    },
    ownMock(reopened),
    detailMock(reopened, [comment]),
  ];
  render(<MockedProvider mocks={mocks}><SupportTicketModal role="Estudiante" viewerId={pending.userId}
    initialTicketId={rejected.id} onClose={() => {}} /></MockedProvider>);
  fireEvent.change(await screen.findByRole('textbox', { name: 'Apelar con comentario' }), { target: { value: message } });
  fireEvent.click(screen.getByRole('button', { name: 'Apelar con comentario' }));
  expect(await screen.findByText('Apelación')).toBeVisible();
  expect(screen.getByText(message)).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Apelar con comentario' })).toBeNull();
});
