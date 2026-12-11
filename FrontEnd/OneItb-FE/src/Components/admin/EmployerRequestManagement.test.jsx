import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  APPROVE_EMPLOYER_REQUEST,
  GET_EMPLOYER_REQUESTS,
  RESEND_EMPLOYER_WELCOME,
} from '../../data/graphql/employerRequests';
import { GET_EMPLOYER_JOB_OFFERS, SET_JOB_OFFER_ADMIN_STATUS } from '../../data/graphql/jobs';
import { EmployerRequestManagement, GET_EMPLOYER_REQUEST_STATUS_COUNTS } from './EmployerRequestManagement';

const requestId = '11111111-1111-1111-1111-111111111111';
const request = {
  __typename: 'EmployerRequest',
  id: requestId,
  companyName: 'Empresa Demo',
  contactName: 'Marina López',
  email: 'contacto@empresa.com.ar',
  phone: '+5491122334455',
  taxId: '30123456781',
  comments: 'Perfiles junior.',
  status: 'PENDING',
  rejectionReason: null,
  createdAt: '2026-07-30T12:00:00Z',
  processedAt: null,
  processedByAdminId: null,
  provisionedUserId: null,
  privacyConsentAt: '2026-07-30T12:00:00Z',
  emailDeliveryStatus: 'NOT_REQUESTED',
  lastEmailAttemptAt: null,
  emailDeliveryAttempts: 0,
};
const pageResult = {
  data: {
    employerRequests: {
      __typename: 'EmployerRequestPage',
      items: [request],
      totalCount: 1,
      hasNextPage: false,
      nextOffset: null,
    },
  },
};

const pageMock = (status, result = pageResult) => ({
  request: { query: GET_EMPLOYER_REQUESTS, variables: { status, first: 15, offset: 0 } },
  result,
});
const countMock = {
  request: { query: GET_EMPLOYER_REQUEST_STATUS_COUNTS },
  result: { data: {
    pending: { totalCount: 1 },
    approved: { totalCount: 0 },
    rejected: { totalCount: 0 },
  } },
};

describe('EmployerRequestManagement', () => {
  it('busca por contacto e ID y filtra las solicitudes con conteos globales', async () => {
    const emptyPage = {
      data: { employerRequests: { ...pageResult.data.employerRequests, items: [], totalCount: 0 } },
    };
    render(
      <MockedProvider mocks={[pageMock(null), countMock, pageMock('REJECTED', emptyPage)]}>
        <EmployerRequestManagement />
      </MockedProvider>,
    );

    const rejected = await screen.findByRole('button', { name: 'Rechazados (0)' });
    expect(screen.getByRole('button', { name: 'Todas (1)' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Pendientes (1)' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Aprobados (0)' })).toBeVisible();
    expect(screen.getByText('No solicitado')).toHaveClass('whitespace-nowrap');

    const search = screen.getByRole('searchbox', { name: 'Buscar solicitudes' });
    for (const value of ['MARINA LOPEZ', '1111-1111', 'NO SOLICITADO']) {
      fireEvent.change(search, { target: { value } });
      expect(screen.getByTitle(requestId)).toBeVisible();
    }
    fireEvent.change(search, { target: { value: '' } });
    fireEvent.click(rejected);
    expect(rejected).toHaveAttribute('aria-pressed', 'true');
    expect(await screen.findByText('No hay solicitudes para este filtro.')).toBeVisible();
  });

  it('opens the approved employer offers and changes priority and review status', async () => {
    const userId = 'company-user';
    const offer = { __typename: 'JobOffer', id: 'offer-1', title: 'Desarrollo', isHighPriority: false, isActive: true };
    const approvedPage = { data: { employerRequests: {
      ...pageResult.data.employerRequests,
      items: [{ ...request, status: 'APPROVED', provisionedUserId: userId }],
    } } };
    const mutation = (changes, result = {}) => ({
      request: { query: SET_JOB_OFFER_ADMIN_STATUS, variables: { offerId: offer.id, ...changes } },
      result: { data: { setJobOfferAdminStatus: { ...offer, isHighPriority: true, ...result } } },
    });
    const offersMock = (currentOffer) => ({
      request: { query: GET_EMPLOYER_JOB_OFFERS, variables: { employerId: userId, first: 20, after: null } },
      result: { data: { jobOffers: {
        nodes: [currentOffer], pageInfo: { hasNextPage: false, endCursor: null },
      } } },
    });
    const highOffer = { ...offer, isHighPriority: true };
    const inactiveHighOffer = { ...highOffer, isActive: false };
    render(<MockedProvider mocks={[
      pageMock(null, approvedPage),
      countMock,
      offersMock(offer),
      mutation({ isHighPriority: true }),
      offersMock(highOffer),
      mutation({ reviewNote: 'Revisá los requisitos.' }),
      mutation({ isActive: false }, { isActive: false }),
      offersMock(inactiveHighOffer),
      mutation({ isActive: true }),
      offersMock(highOffer),
    ]}><EmployerRequestManagement /></MockedProvider>);

    fireEvent.click(await screen.findByRole('button', { name: 'Ver ofertas' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Ofertas de Empresa Demo' }));
    const priority = await dialog.findByRole('button', { name: 'Alta prioridad' });
    fireEvent.click(priority);
    expect(await dialog.findByText(/Destacada/)).toBeVisible();
    fireEvent.click(dialog.getByRole('button', { name: 'Enviar a revisión' }));
    fireEvent.change(dialog.getByLabelText('Nota de revisión'), { target: { value: 'Revisá los requisitos.' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Enviar nota' }));
    expect(await dialog.findByText('Nota de revisión enviada.')).toBeVisible();
    fireEvent.click(dialog.getByRole('button', { name: 'Desactivar' }));
    const reactivate = await dialog.findByRole('button', { name: 'Reactivar' });
    expect(dialog.getByText('Desactivada · Destacada')).toBeVisible();
    fireEvent.click(reactivate);
    expect(await dialog.findByRole('button', { name: 'Desactivar' })).toBeVisible();
    expect(dialog.getByText('Activa · Destacada')).toBeVisible();
  });

  it('queues welcome access directly and shows pending delivery in the row', async () => {
    const approved = { ...request, status: 'APPROVED', provisionedUserId: 'company-user', emailDeliveryStatus: 'FAILED' };
    const approvedPage = { data: { employerRequests: { ...pageResult.data.employerRequests, items: [approved] } } };
    render(<MockedProvider mocks={[
      pageMock(null, approvedPage),
      countMock,
      {
        request: { query: RESEND_EMPLOYER_WELCOME, variables: { requestId } },
        result: { data: { resendEmployerWelcome: {
          __typename: 'EmployerRequestActionPayload', accountCreated: false, emailDeliveryStatus: 'PENDING',
          message: 'El reenvío quedó pendiente de entrega.',
          request: { ...approved, emailDeliveryStatus: 'PENDING' },
        } } },
      },
    ]}><EmployerRequestManagement /></MockedProvider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Reenviar acceso' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Programando reenvío');
    expect(await screen.findByText('El reenvío quedó pendiente de entrega.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Reenviar acceso' })).not.toBeInTheDocument();
  });

  it('renders a pending request and confirms approval without claiming delivery', async () => {
    const approvedPage = {
      data: { employerRequests: {
        ...pageResult.data.employerRequests,
        items: [{ ...request, status: 'APPROVED', emailDeliveryStatus: 'PENDING' }],
      } },
    };
    const mocks = [
      pageMock(null),
      countMock,
      {
        request: {
          query: APPROVE_EMPLOYER_REQUEST,
          variables: { requestId },
        },
        result: {
          data: {
            approveEmployerRequest: {
              __typename: 'EmployerRequestActionPayload',
              accountCreated: true,
              emailDeliveryStatus: 'PENDING',
              message: 'Cuenta creada. Correo pendiente.',
              request: {
                __typename: 'EmployerRequest',
                id: requestId,
                status: 'APPROVED',
                rejectionReason: null,
                processedAt: '2026-07-30T12:05:00Z',
                processedByAdminId: '22222222-2222-2222-2222-222222222222',
                provisionedUserId: '33333333-3333-3333-3333-333333333333',
                emailDeliveryStatus: 'PENDING',
                lastEmailAttemptAt: null,
                emailDeliveryAttempts: 0,
              },
            },
          },
        },
      },
      pageMock(null, approvedPage),
      { ...countMock, result: { data: {
        pending: { totalCount: 0 },
        approved: { totalCount: 1 },
        rejected: { totalCount: 0 },
      } } },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <EmployerRequestManagement />
      </MockedProvider>,
    );

    expect(await screen.findByText('Empresa Demo')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /aprobar/i }));
    expect(screen.getByRole('dialog')).toHaveTextContent('correo quedará pendiente');
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));

    expect(await screen.findByRole('button', { name: 'Aprobados (1)' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Pendientes (0)' })).toBeVisible();
    expect(screen.getByText('Aprobada')).toBeVisible();
  });
});
