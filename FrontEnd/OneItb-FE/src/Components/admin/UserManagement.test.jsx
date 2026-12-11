import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { CREATE_STAFF_USER, SILENCE_USER, UNSILENCE_USER, UPDATE_USER_STATUS } from '../../data/graphql/mutations/admin';
import { GET_CAREERS } from '../../data/graphql/queries/careers';
import AuthContext from '../../context/AuthProvider';
import { AdminDashboard } from './AdminDashboard';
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
  receivedReportsCount: 0,
  receivedReportIds: [],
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

it('ordena por reportes, apellido y nombre y enlaza el reporte exacto', async () => {
  const report = { id: 'report-42', targetType: 'Comment', status: 'Resolved', createdAt: '2026-12-11T19:00:00Z' };
  const rows = [
    { ...user, isActive: true },
    { ...user, id: 'zoe-perez', firstName: 'Zoe', isActive: true },
    { ...user, id: 'eva-nunez', firstName: 'Eva', lastName: 'Núñez', isActive: true },
    { ...user, id: 'luis-soto', firstName: 'Luis', lastName: 'Soto', isActive: true,
      receivedReportsCount: 1, receivedReportIds: [report] },
  ];

  render(
    <MemoryRouter>
      <MockedProvider mocks={[{ request: { query: GET_ADMIN_USERS }, result: { data: { users: rows } } }]}>
        <AuthContext.Provider value={{ auth: { role: 'Moderador' } }}><UserManagement /></AuthContext.Provider>
      </MockedProvider>
    </MemoryRouter>,
  );

  await screen.findByRole('link', { name: 'Luis Soto' });
  expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual(['Luis Soto', 'Eva Núñez', 'Ana Pérez', 'Zoe Pérez']);
  const trigger = screen.getByRole('button', { name: '1 reporte' });
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByText(/Comentario · Resuelto/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Inspeccionar reporte report-42' }))
    .toHaveAttribute('href', '/moderacion?reportId=report-42');
});

it('refleja la suspensión y permite activar la cuenta sin cerrar el modal', async () => {
  render(
    <MemoryRouter>
      <MockedProvider mocks={[users(true), update(false), users(false), update(true), users(true)]}>
        <AuthContext.Provider value={{ auth: { role: 'Administrador' } }}>
          <UserManagement />
        </AuthContext.Provider>
      </MockedProvider>
    </MemoryRouter>,
  );

  const search = await screen.findByRole('searchbox', { name: 'Buscar usuarios' });
  for (const value of ['PEREZ', '9393-4af9', 'ANA@EXAMPLE.TEST', 'PROFESOR']) {
    fireEvent.change(search, { target: { value } });
    expect(screen.getByTitle(user.id)).toBeVisible();
  }
  fireEvent.change(search, { target: { value: 'sin coincidencias' } });
  expect(screen.queryByTitle(user.id)).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: '' } });

  fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
  const dialog = within(screen.getByRole('dialog'));

  fireEvent.click(dialog.getByRole('button', { name: 'Suspender' }));
  expect(await dialog.findByText('Cuenta Suspendida')).toBeVisible();
  fireEvent.click(dialog.getByRole('button', { name: 'Activar' }));
  expect(await dialog.findByText('Cuenta Activa')).toBeVisible();
});

it('crea un Profesor con carreras desde el diálogo de Administrador', async () => {
  const input = {
    name: 'Laura', lastName: 'Soto', email: 'laura@example.test',
    password: 'Acceptance123!', roleName: 'Profesor', careerIds: [10],
  };
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ auth: { role: 'Administrador' } }}>
        <MockedProvider mocks={[
          users(true),
          {
            request: { query: GET_CAREERS },
            result: { data: { careers: [{ id: 10, name: 'Sistemas', code: 'ADS', isActive: true }] } },
          },
          {
            request: { query: CREATE_STAFF_USER, variables: { input } },
            result: { data: { createStaffUser: { id: 'new-user', success: true, message: 'Cuenta creada.' } } },
          },
          users(true),
        ]}>
          <UserManagement />
        </MockedProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );

  const trigger = await screen.findByRole('button', { name: '+ Alta Profesor / Moderador' });
  trigger.focus();
  fireEvent.click(trigger);
  const dialog = within(screen.getByRole('dialog', { name: 'Alta Profesor / Moderador' }));
  for (const [label, value] of [
    ['Nombre', input.name], ['Apellido', input.lastName], ['Correo electrónico', input.email], ['Contraseña', input.password],
  ]) {
    fireEvent.change(dialog.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(await dialog.findByRole('checkbox', { name: 'Sistemas' }));
  fireEvent.click(dialog.getByRole('button', { name: 'Crear cuenta' }));

  expect(await screen.findByRole('status')).toHaveTextContent('Cuenta creada.');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});

it('permite a Moderador silenciar y quitar silencio con solo dos pestañas operativas', async () => {
  const mutedUsers = {
    request: { query: GET_ADMIN_USERS },
    result: { data: { users: [{ ...user, isActive: true, mutedUntil: '2099-01-01T00:00:00Z' }] } },
  };
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ auth: { role: 'Moderador' } }}>
        <MockedProvider mocks={[
          users(true),
          {
            request: { query: SILENCE_USER, variables: { userId: user.id, hours: 24 } },
            result: { data: { silenceUser: { id: user.id, success: true, message: 'Silencio aplicado.' } } },
          },
          mutedUsers,
          {
            request: { query: UNSILENCE_USER, variables: { userId: user.id } },
            result: { data: { unsilenceUser: { id: user.id, success: true, message: 'Silencio quitado.' } } },
          },
          users(true),
        ]}>
          <AdminDashboard />
        </MockedProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  );

  const nav = within(screen.getByRole('navigation', { name: 'Secciones administrativas' }));
  expect(nav.getAllByRole('button').map((tab) => tab.textContent)).toEqual(['Usuarios', 'Publicaciones', 'Comentarios']);
  expect(await screen.findByRole('searchbox', { name: 'Buscar usuarios' })).toBeVisible();
  expect(screen.queryByRole('button', { name: /Alta Profesor|Editar|Suspender/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Silenciar (24 h)' }));
  const unsilence = await screen.findByRole('button', { name: 'Quitar silencio' });
  fireEvent.click(unsilence);
  expect(await screen.findByRole('button', { name: 'Silenciar (24 h)' })).toBeEnabled();
  expect(screen.getByRole('status')).toHaveTextContent('Silencio quitado.');
});
