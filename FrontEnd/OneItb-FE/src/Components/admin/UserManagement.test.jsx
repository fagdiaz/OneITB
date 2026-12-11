import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { UPDATE_USER_STATUS } from '../../data/graphql/mutations/admin';
import { GET_ADMIN_USERS } from '../../data/graphql/queries/admin';
import { UserManagement } from './UserManagement';

const user = {
  id: 'b5b14bbd-9393-4af9-9d3d-abea4f376f07',
  firstName: 'Ana',
  lastName: 'Pérez',
  role: 'Profesor',
  mutedUntil: null,
  totalPosts: 0,
  totalComments: 0,
  totalLikesReceived: 0,
  totalReportsReceived: 0,
  account: { email: 'ana@example.test' },
};
const users = (isActive) => ({
  request: { query: GET_ADMIN_USERS },
  result: { data: { users: [{ ...user, isActive }] } },
});
const update = (isActive) => ({
  request: { query: UPDATE_USER_STATUS, variables: { userId: user.id, isActive } },
  result: { data: { updateUserStatus: { id: user.id, success: true, message: 'Estado actualizado.' } } },
});

it('refleja la suspensión y permite activar la cuenta sin cerrar el modal', async () => {
  render(
    <MemoryRouter>
      <MockedProvider mocks={[users(true), update(false), users(false), update(true), users(true)]}>
        <UserManagement />
      </MockedProvider>
    </MemoryRouter>,
  );

  fireEvent.click(await screen.findByRole('button', { name: 'Editar' }));
  const dialog = within(screen.getByRole('dialog'));

  fireEvent.click(dialog.getByRole('button', { name: 'Suspender' }));
  expect(await dialog.findByText('Cuenta Suspendida')).toBeVisible();
  fireEvent.click(dialog.getByRole('button', { name: 'Activar' }));
  expect(await dialog.findByText('Cuenta Activa')).toBeVisible();
});
