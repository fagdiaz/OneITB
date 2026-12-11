import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ModerationManagement } from './ModerationManagement';
import { ModerationAuditManagement } from './ModerationAuditManagement';
import { ModerationAppeals } from './ModerationAppeals';
import { CommentAppeal } from '../publication/CommentAppeal';
import {
  MODERATION_APPEALS, MODERATION_COMMENT_APPEALS, RESPOND_TO_COMMENT_APPEAL, UPDATE_APPEALED_COMMENT,
} from '../../data/graphql/appeals';
import { GET_COMMUNITY_REPORTS, GET_MODERATION_AUDITS, GET_MODERATION_CONTENT, GET_MODERATION_PUBLICATION } from '../../data/graphql/queries/admin';
import { UPDATE_REPORT_STATUS } from '../../data/graphql/mutations/moderation';
import { SET_MODERATION_COMMENT_VISIBILITY, SET_MODERATION_INQUIRY_VISIBILITY } from '../../data/graphql/mutations/admin';

describe('ModerationManagement (WALL-C)', () => {
  it('renders reported publications and comments and updates status', async () => {
    const report1Id = '11111111-1111-1111-1111-111111111111';
    const report2Id = '22222222-2222-2222-2222-222222222222';

    const updateMock = vi.fn().mockReturnValue({
      data: {
        updateReportStatus: {
          __typename: 'CommunityReport',
          id: report2Id,
          status: 'Resolved',
        },
      },
    });

    const mocks = [
      {
        request: {
          query: GET_COMMUNITY_REPORTS,
        },
        result: {
          data: {
            communityReports: [
              {
                __typename: 'CommunityReport',
                id: report1Id,
                commentId: null,
                reason: 'Spam en publicación',
                status: 'Pending',
                createdAt: '2026-11-08T20:00:00Z',
                reporter: {
                  __typename: 'User',
                  id: '33333333-3333-3333-3333-333333333333',
                  firstName: 'Carlos',
                  lastName: 'Pérez',
                },
                inquiry: {
                  __typename: 'Inquiry',
                  id: '44444444-4444-4444-4444-444444444444',
                  title: 'Publicación sobre finales',
                },
                comment: null,
              },
              {
                __typename: 'CommunityReport',
                id: report2Id,
                commentId: '55555555-5555-5555-5555-555555555555',
                reason: 'Insultos en comentario',
                status: 'Pending',
                createdAt: '2026-11-08T20:05:00Z',
                reporter: {
                  __typename: 'User',
                  id: '66666666-6666-6666-6666-666666666666',
                  firstName: 'María',
                  lastName: 'Gómez',
                },
                inquiry: {
                  __typename: 'Inquiry',
                  id: '44444444-4444-4444-4444-444444444444',
                  title: 'Publicación sobre finales',
                },
                comment: {
                  __typename: 'Comment',
                  id: '55555555-5555-5555-5555-555555555555',
                  content: 'Comentario agresivo que fue reportado',
                  user: {
                    __typename: 'User',
                    id: '77777777-7777-7777-7777-777777777777',
                    firstName: 'Juan',
                    lastName: 'Infractor',
                  },
                },
              },
            ],
          },
        },
      },
      {
        request: {
          query: UPDATE_REPORT_STATUS,
          variables: {
            reportId: report2Id,
            status: 'Resolved',
          },
        },
        result: updateMock,
      },
      {
        request: {
          query: GET_COMMUNITY_REPORTS,
        },
        result: {
          data: {
            communityReports: [
              {
                __typename: 'CommunityReport',
                id: report1Id,
                commentId: null,
                reason: 'Spam en publicación',
                status: 'Pending',
                createdAt: '2026-11-08T20:00:00Z',
                reporter: {
                  __typename: 'User',
                  id: '33333333-3333-3333-3333-333333333333',
                  firstName: 'Carlos',
                  lastName: 'Pérez',
                },
                inquiry: {
                  __typename: 'Inquiry',
                  id: '44444444-4444-4444-4444-444444444444',
                  title: 'Publicación sobre finales',
                },
                comment: null,
              },
            ],
          },
        },
      },
    ];

    render(
      <MockedProvider mocks={mocks}>
        <ModerationManagement />
      </MockedProvider>
    );

    expect(await screen.findByText('Moderación y reportes')).toBeInTheDocument();
    const search = screen.getByRole('searchbox', { name: 'Buscar reportes' });
    fireEvent.change(search, { target: { value: report1Id.slice(0, 8) } });
    expect(screen.getByTitle(report1Id)).toBeVisible();
    expect(screen.queryByTitle(report2Id)).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'SPAM EN PUBLICACION' } });
    expect(screen.getByTitle(report1Id)).toBeVisible();
    fireEvent.change(search, { target: { value: '' } });
    expect(screen.getByText('Publicación sobre finales')).toBeInTheDocument();
    expect(screen.getByText('Comentario')).toBeInTheDocument();
    expect(screen.getByText(/Comentario agresivo que fue reportado/)).toBeInTheDocument();
    expect(screen.getByText(/autor: Juan Infractor/)).toBeInTheDocument();

    const resolveButtons = screen.getAllByRole('button', { name: 'Resolver' });
    expect(resolveButtons.length).toBe(2);
    fireEvent.click(resolveButtons[1]);

    await waitFor(() => expect(updateMock).toHaveBeenCalledOnce());
  });
});

it('muestra el nombre exacto del moderador y permite buscarlo', async () => {
  const audit = {
    id: 'audit-480f',
    action: 'ResolveReport',
    summary: 'Reporte resuelto',
    createdAt: '2026-11-08T20:00:00Z',
    actorUser: { id: 'actor-1', firstName: 'Lucía', lastName: 'Gómez', role: 'Moderador' },
    targetUser: null,
    targetInquiry: null,
    targetComment: null,
    targetReport: { id: 'report-1', inquiryId: 'post-1', commentId: 'comment-1', status: 'Resolved', reason: 'Spam' },
  };
  render(
    <MockedProvider mocks={[
      { request: { query: GET_MODERATION_AUDITS, variables: { first: 50 } },
        result: { data: { moderationAudits: [audit] } } },
      { request: { query: GET_MODERATION_CONTENT, variables: { commentId: 'comment-1' } },
        result: { data: { moderationContent: {
          id: 'comment-1', title: null, content: 'Comentario desactivado completo.',
          authorName: 'Elena Díaz', createdAt: audit.createdAt, isActive: true,
          isHiddenByModerator: true, fileUrl: null, attachments: [],
        } } } },
    ]}>
      <ModerationAuditManagement />
    </MockedProvider>,
  );

  expect(await screen.findByText('Lucía Gómez')).toBeVisible();
  const search = screen.getByRole('searchbox', { name: 'Buscar en la auditoría' });
  fireEvent.change(search, { target: { value: 'LUCIA GOMEZ' } });
  expect(screen.getByTitle(audit.id)).toBeVisible();
  fireEvent.change(search, { target: { value: '480F' } });
  expect(screen.getByText('Lucía Gómez')).toBeVisible();
  fireEvent.change(search, { target: { value: 'comment-1' } });
  fireEvent.click(screen.getByRole('button', { name: /Inspeccionar registro audit-480f/ }));
  const dialog = within(screen.getByRole('dialog', { name: 'Detalle de auditoría' }));
  expect(dialog.getByText(/Lucía Gómez/)).toBeVisible();
  expect(await dialog.findByText('Comentario desactivado completo.')).toBeVisible();
  expect(dialog.getByText('Desactivado')).toBeVisible();
});

it('muestra un error recuperable cuando falla el cambio de estado', async () => {
  const report = {
    id: '11111111-1111-1111-1111-111111111111',
    commentId: null,
    reason: 'Contenido fuera de tema',
    status: 'Pending',
    createdAt: '2026-11-08T20:00:00Z',
    reporter: null,
    inquiry: { id: '44444444-4444-4444-4444-444444444444', title: 'Consulta reportada' },
    comment: null,
  };

  render(
    <MockedProvider mocks={[
      {
        request: { query: GET_COMMUNITY_REPORTS },
        result: { data: { communityReports: [report] } },
      },
      {
        request: { query: UPDATE_REPORT_STATUS, variables: { reportId: report.id, status: 'Rejected' } },
        error: new Error('Servicio temporalmente no disponible'),
      },
    ]}>
      <ModerationManagement />
    </MockedProvider>,
  );

  fireEvent.click(await screen.findByRole('button', { name: 'Rechazar' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo confirmar el cambio de estado');
  expect(screen.getByText('Consulta reportada')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Rechazar' })).toBeEnabled();
});

it('resuelve al desactivar la publicación y permite reevaluar el reporte desde el historial', async () => {
  const inquiry = { id: 'post-1', title: 'Publicación reportada' };
  const report = {
    id: 'report-1', commentId: null, reason: 'Revisión', status: 'Pending',
    createdAt: '2026-11-08T20:00:00Z', reporter: null, inquiry, comment: null,
  };
  const detail = {
    ...inquiry, isActive: true, isHiddenByModerator: false,
    authorAvatarUrl: null, publishDate: '2026-11-08T19:00:00Z',
    content: 'Texto íntegro de la publicación, incluido el final.',
    authorName: 'Ana Pérez', reactionCount: 12,
    comments: [{ id: 'comment-1', authorName: 'Elena Díaz', content: 'Comentario completo',
      authorAvatarUrl: null, createdAt: '2026-11-08T19:30:00Z', parentCommentId: null,
      isActive: true, isHiddenByModerator: false, reactionCount: 0 }],
  };
  const toggle = (isHidden) => ({
    request: {
      query: SET_MODERATION_INQUIRY_VISIBILITY,
      variables: {
        inquiryId: inquiry.id, isHidden, reason: 'Revisión de publicación reportada.',
        ...(isHidden && { reportId: report.id }),
      },
    },
    result: { data: { moderateInquiryVisibility: { id: inquiry.id, isActive: true, isHiddenByModerator: isHidden, updatedAt: null } } },
  });
  const mocks = [
    { request: { query: GET_COMMUNITY_REPORTS }, result: { data: { communityReports: [report] } } },
    {
      request: { query: GET_MODERATION_PUBLICATION, variables: { inquiryId: inquiry.id } },
      result: { data: { moderationPublication: detail } },
    },
    toggle(true),
    {
      request: { query: GET_MODERATION_PUBLICATION, variables: { inquiryId: inquiry.id } },
      result: { data: { moderationPublication: { ...detail, isHiddenByModerator: true } } },
    },
    toggle(false),
    {
      request: { query: UPDATE_REPORT_STATUS, variables: { reportId: report.id, status: 'Rejected' } },
      result: { data: { updateReportStatus: { id: report.id, status: 'Rejected' } } },
    },
  ];
  render(<MockedProvider mocks={mocks}><ModerationManagement /></MockedProvider>);

  fireEvent.click(await screen.findByRole('button', { name: inquiry.title }));
  const dialogElement = screen.getByRole('dialog', { name: inquiry.title });
  const dialog = within(dialogElement);
  expect(await dialog.findByText(detail.content)).toBeVisible();
  expect(dialog.getByText(/Ana Pérez/)).toBeVisible();
  expect(dialog.getByText('Comentario completo')).toBeVisible();
  expect(dialog.getByText(/12 Me gusta/)).toBeVisible();
  expect(dialog.getByRole('button', { name: 'Rechazar' })).toBeEnabled();
  fireEvent.click(dialog.getByRole('button', { name: 'Desactivar publicación' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: 'Historial' }));
  expect(screen.getByText('Resuelto')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Reevaluar' }));
  const review = within(screen.getByRole('dialog', { name: inquiry.title }));
  await waitFor(() => expect(review.getByRole('button', { name: 'Reactivar publicación' })).toBeEnabled());
  fireEvent.click(review.getByRole('button', { name: 'Reactivar publicación' }));
  expect(await review.findByRole('button', { name: 'Desactivar publicación' })).toBeEnabled();
  fireEvent.click(review.getByRole('button', { name: 'Rechazar' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(screen.getByText('Rechazado')).toBeVisible();
});

it('destaca primero la respuesta reportada y cierra el diálogo al desactivarla', async () => {
  const inquiry = { id: 'post-thread', title: 'Consulta con respuestas' };
  const report = {
    id: 'report-reply', inquiry, commentId: 'reply', comment: { id: 'reply', content: 'Respuesta marcada', user: null },
    reason: 'Revisión', reporter: null, status: 'Pending', createdAt: '2026-11-08T20:00:00Z',
  };
  const parent = {
    id: 'parent', content: 'Comentario principal', authorName: 'Elena Díaz', authorAvatarUrl: null,
    createdAt: '2026-11-08T19:00:00Z', parentCommentId: null, isActive: true,
    isHiddenByModerator: false, reactionCount: 3,
  };
  const reply = { ...parent, id: 'reply', content: report.comment.content, parentCommentId: parent.id };
  const detail = {
    ...inquiry, content: 'Publicación completa', authorName: 'Ana Pérez', authorAvatarUrl: null,
    publishDate: '2026-11-08T18:00:00Z', isActive: true, isHiddenByModerator: false,
    reactionCount: 2, comments: [parent, reply],
  };
  const change = {
    request: { query: SET_MODERATION_COMMENT_VISIBILITY, variables: {
      commentId: reply.id, isHidden: true, reason: 'Revisión de comentario reportado.', reportId: report.id,
    } },
    result: { data: { moderateCommentVisibility: {
      id: reply.id, inquiryId: inquiry.id, isActive: true, isHiddenByModerator: true, updatedAt: null,
    } } },
  };
  render(<MockedProvider mocks={[
    { request: { query: GET_COMMUNITY_REPORTS }, result: { data: { communityReports: [report] } } },
    { request: { query: GET_MODERATION_PUBLICATION, variables: { inquiryId: inquiry.id } },
      result: { data: { moderationPublication: detail } } },
    change,
  ]}><ModerationManagement /></MockedProvider>);
  fireEvent.click(await screen.findByRole('button', { name: reply.content }));
  const dialog = within(screen.getByRole('dialog', { name: inquiry.title }));
  const heading = await dialog.findByRole('heading', { name: 'Comentario reportado' });
  const highlighted = heading.closest('article');
  expect(dialog.getAllByRole('article')[0]).toBe(highlighted);
  expect(highlighted).toHaveTextContent(reply.content);
  expect(dialog.getByText(parent.content)).toBeVisible();
  expect(dialog.queryByRole('button', { name: 'Desactivar publicación' })).not.toBeInTheDocument();
  fireEvent.click(within(highlighted).getByRole('button', { name: 'Desactivar comentario' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  fireEvent.click(screen.getByRole('button', { name: 'Historial' }));
  expect(screen.getByText('Resuelto')).toBeVisible();
});

const commentAppeal = {
  __typename: 'Comment', id: 'comment-appeal', inquiryId: 'inquiry-appeal', content: 'Comentario original.',
  isActive: false, isHiddenByModerator: true, appealCount: 1, appealStatus: 'Pending',
  appealReason: 'Pido que revisen el comentario.', moderatorAppealMessage: null, canAuthorEdit: false,
  user: { __typename: 'User', id: 'user-appeal', fullName: 'Ana López' },
};
const editedAllowed = { ...commentAppeal, appealStatus: 'EditEnabled', canAuthorEdit: true };

it('shows publication and comment appeals and sends the decision to the comment mutation', async () => {
  const publication = {
    ...commentAppeal, __typename: 'Inquiry', id: 'inquiry-appeal', title: 'Publicación apelada',
    appealReason: 'Pido revisar la publicación.',
  };
  const mocks = [
    { request: { query: MODERATION_APPEALS }, result: { data: { moderationAppeals: [publication] } } },
    { request: { query: MODERATION_COMMENT_APPEALS }, result: { data: { moderationCommentAppeals: [commentAppeal] } } },
    {
      request: {
        query: RESPOND_TO_COMMENT_APPEAL,
        variables: { commentId: commentAppeal.id, action: 'EnableEdit', moderatorMessage: null },
      },
      result: { data: { respondToCommentAppeal: editedAllowed } },
    },
  ];
  render(<MockedProvider mocks={mocks}><ModerationAppeals /></MockedProvider>);
  expect(await screen.findByText(publication.title)).toBeVisible();
  const commentCard = (await screen.findByText(commentAppeal.content)).closest('article');
  fireEvent.click(within(commentCard).getByRole('button', { name: 'Habilitar edición' }));
  expect(await within(commentCard).findByText('Edición habilitada')).toBeVisible();
  expect(within(commentCard).getByRole('button', { name: 'Habilitar edición' })).toBeDisabled();
});

it('submits a permitted comment edit without offering a second appeal', async () => {
  const content = 'Comentario corregido.';
  const result = vi.fn().mockReturnValue({
    data: { updateAppealedComment: { ...commentAppeal, content, appealStatus: 'Resubmitted' } },
  });
  const mocks = [{
    request: { query: UPDATE_APPEALED_COMMENT, variables: { commentId: commentAppeal.id, content } },
    result,
  }];
  render(<MockedProvider mocks={mocks}><CommentAppeal comment={editedAllowed} /></MockedProvider>);
  expect(screen.queryByRole('button', { name: 'Apelar desactivación del comentario' })).toBeNull();
  fireEvent.change(screen.getByLabelText('Contenido del comentario'), { target: { value: content } });
  fireEvent.click(screen.getByRole('button', { name: 'Enviar cambios a moderación' }));
  await waitFor(() => expect(result).toHaveBeenCalledOnce());
});
