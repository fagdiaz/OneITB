import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { GET_MODERATION_COMMENTS, GET_MODERATION_INQUIRIES } from '../../data/graphql/queries/admin';
import { SET_MODERATION_COMMENT_VISIBILITY, SET_MODERATION_INQUIRY_VISIBILITY } from '../../data/graphql/mutations/admin';
import { expect, it } from 'vitest';
import { PublicationManagement } from './PublicationManagement';
import { CommentManagement } from './CommentManagement';

const makePost = (suffix, reportCount, date = '2026-12-10') => ({
  __typename: 'Inquiry',
  id: `post-admin-${suffix}`,
  title: `Consulta ${suffix}`,
  content: 'Contenido',
  publishDate: date,
  reportCount,
  isActive: true,
  isHiddenByModerator: false,
  subject: { id: 'subject-prog', name: 'Programación' },
  user: { id: 'user-elena', firstName: 'Elena', lastName: 'Díaz', role: 'Estudiante' },
});
const makeComment = (post) => ({
  __typename: 'Comment',
  id: post.id.replace('post', 'comment'),
  content: `Respuesta ${post.title}`,
  createdAt: post.publishDate,
  reportCount: post.reportCount,
  isActive: true,
  isHiddenByModerator: false,
  inquiry: { id: post.id, title: post.title, content: post.content },
  user: { id: 'user-martin', firstName: 'Martín', lastName: 'Pérez', role: 'Estudiante' },
});
const pageMock = (query, nodes, { visible = null, searchTerm = null, after = null, cursor = null, total = nodes.length, active = total } = {}) => ({
  request: { query, variables: { visible, searchTerm, after } },
  result: { data: {
    page: { nodes, pageInfo: { hasNextPage: cursor !== null, endCursor: cursor } },
    all: { totalCount: total },
    active: { totalCount: active },
  } },
});
const modes = [
  [PublicationManagement, 'publicaciones', 'post', 'ELENA DIAZ', GET_MODERATION_INQUIRIES, makePost,
    SET_MODERATION_INQUIRY_VISIBILITY, 'inquiryId', 'moderateInquiryVisibility'],
  [CommentManagement, 'comentarios', 'comment', 'MARTIN PEREZ', GET_MODERATION_COMMENTS,
    (...args) => makeComment(makePost(...args)), SET_MODERATION_COMMENT_VISIBILITY, 'commentId', 'moderateCommentVisibility'],
];

it.each(modes)('conserva el orden del servidor y busca en todas las páginas de %s', async (Management, label, prefix, author, query, makeItem) => {
  const items = [
    makeItem('prioritario', 5, '2026-11-28'),
    makeItem('reciente', 3, '2026-12-08'),
    makeItem('anterior', 3, '2026-12-01'),
    makeItem('sin-reportes', 0, '2026-12-10'),
  ];
  const remoteMatch = makeItem('otra-página', 0);
  const mocks = [pageMock(query, items), pageMock(query, [remoteMatch], { searchTerm: author })];
  render(<MockedProvider mocks={mocks}><Management /></MockedProvider>);

  await screen.findByText('5 reportes');
  const displayedIds = () => screen.getAllByText(/^ID /).map((badge) => badge.title);
  expect(displayedIds()).toEqual(
    ['prioritario', 'reciente', 'anterior', 'sin-reportes'].map((suffix) => `${prefix}-admin-${suffix}`),
  );
  expect(screen.queryByText('0 reportes')).not.toBeInTheDocument();
  const search = screen.getByRole('searchbox', { name: `Buscar ${label}` });
  fireEvent.change(search, { target: { value: ` ${author} ` } });
  expect(await screen.findByTitle(remoteMatch.id)).toBeVisible();
  expect(displayedIds()).toEqual([remoteMatch.id]);
});

it.each(modes)('actualiza el estado y los conteos de %s después de moderar', async (
  Management, _label, _prefix, _author, query, makeItem, mutation, idKey, field,
) => {
  const item = makeItem('visible', 1);
  const hidden = { ...item, isHiddenByModerator: true };
  const mutate = (isHidden) => ({
    request: { query: mutation, variables: { [idKey]: item.id, isHidden, reason: 'Revisión desde el panel de moderación.' } },
    result: { data: { [field]: {
      __typename: item.__typename, id: item.id, isActive: true, isHiddenByModerator: isHidden,
      updatedAt: null, ...(item.inquiry && { inquiryId: item.inquiry.id }),
    } } },
  });
  const mocks = [
    pageMock(query, [item]), mutate(true), pageMock(query, [hidden], { active: 0 }),
    pageMock(query, [hidden], { visible: false, active: 0 }),
    mutate(false), pageMock(query, [], { visible: false, total: 1, active: 1 }),
    pageMock(query, [item], { visible: true }),
  ];
  render(<MockedProvider mocks={mocks}><Management /></MockedProvider>);

  fireEvent.click(await screen.findByRole('button', { name: 'Desactivar' }));
  const inactive = await screen.findByRole('button', { name: 'Desactivadas (1)' });
  fireEvent.click(inactive);
  expect(inactive).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(await screen.findByRole('button', { name: 'Reactivar' }));
  const active = await screen.findByRole('button', { name: 'Activas (1)' });
  fireEvent.click(active);
  expect(await screen.findByRole('button', { name: 'Desactivar' })).toBeEnabled();
});

it.each(modes)('permite reintentar una consulta fallida de %s', async (Management, label, _prefix, _author, query, makeItem) => {
  const item = makeItem('recuperado', 0);
  const success = pageMock(query, [item]);
  const failure = { request: success.request, error: new Error('internal failure') };
  render(<MockedProvider mocks={[failure, success]}><Management /></MockedProvider>);

  expect(await screen.findByRole('alert')).toHaveTextContent(`No se pudieron cargar ${label === 'publicaciones' ? 'las' : 'los'} ${label}.`);
  expect(screen.queryByText(/Cargando/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByTitle(item.id)).toBeVisible();
});

it('conserva el total global al cargar la página siguiente', async () => {
  const first = makePost('primera', 0);
  const second = makePost('segunda', 0);
  const mocks = [
    pageMock(GET_MODERATION_INQUIRIES, [first], { total: 15, cursor: 'next' }),
    pageMock(GET_MODERATION_INQUIRIES, [second], { total: 15, after: 'next' }),
  ];
  render(<MockedProvider mocks={mocks}><PublicationManagement /></MockedProvider>);
  expect(await screen.findByRole('button', { name: 'Todas (15)' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Cargar más publicaciones' }));
  expect(await screen.findByTitle(second.id)).toBeVisible();
  expect(screen.getByTitle(first.id)).toBeVisible();
});
