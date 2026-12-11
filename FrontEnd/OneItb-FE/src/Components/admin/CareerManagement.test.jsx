import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { GraphQLError } from 'graphql';
import { expect, it } from 'vitest';
import { GET_ADMIN_CAREERS } from '../../data/graphql/queries/careers';
import { SAVE_CAREER, SET_CAREER_STATUS } from '../../data/graphql/mutations/careers';
import { CareerManagement } from './CareerManagement';

const career = { __typename: 'Career', id: 2, name: 'Programación', code: 'PRG', isActive: true };
const catalog = (...careers) => ({
  request: { query: GET_ADMIN_CAREERS },
  result: { data: { adminCareers: careers } },
});
const save = (id, result) => ({
  request: { query: SAVE_CAREER, variables: { id, name: result.name, code: result.code } },
  result: { data: { saveCareer: result } },
});
const status = (isActive) => ({
  request: { query: SET_CAREER_STATUS, variables: { id: career.id, isActive } },
  result: { data: { setCareerStatus: { ...career, isActive } } },
});

it('permite crear y editar una carrera desde el catálogo', async () => {
  const renamed = { ...career, name: 'Programación Web' };
  render(
    <MockedProvider mocks={[catalog(), save(null, career), catalog(career), save(career.id, renamed), catalog(renamed)]}>
      <CareerManagement />
    </MockedProvider>,
  );

  fireEvent.click(await screen.findByRole('button', { name: 'Nueva carrera' }));
  fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: career.name } });
  fireEvent.change(screen.getByLabelText('Código'), { target: { value: career.code } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar carrera' }));
  expect(await screen.findByText(career.name)).toBeVisible();
  const search = screen.getByRole('searchbox', { name: 'Buscar carreras' });
  for (const value of ['PROGRAMACION', 'prg', '2']) {
    fireEvent.change(search, { target: { value } });
    expect(screen.getByTitle(String(career.id))).toBeVisible();
  }
  fireEvent.change(search, { target: { value: 'sin coincidencias' } });
  expect(screen.queryByText(career.name)).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: '' } });

  fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
  const form = within(screen.getByRole('form', { name: 'Editar carrera' }));
  expect(form.getByLabelText('Código')).toHaveValue(career.code);
  fireEvent.change(form.getByLabelText('Nombre'), { target: { value: renamed.name } });
  fireEvent.click(form.getByRole('button', { name: 'Guardar carrera' }));
  expect(await screen.findByText(renamed.name)).toBeVisible();
});

it('reactiva una carrera y muestra el motivo si el servidor impide desactivarla', async () => {
  const inactiveCareer = { ...career, isActive: false };
  render(
    <MockedProvider mocks={[
      catalog(inactiveCareer),
      status(true),
      catalog(career),
      {
        request: { query: SET_CAREER_STATUS, variables: { id: career.id, isActive: false } },
        result: { errors: [new GraphQLError('La carrera tiene materias activas o usuarios activos vinculados.')] },
      },
    ]}>
      <CareerManagement />
    </MockedProvider>,
  );

  fireEvent.click(await screen.findByRole('button', { name: 'Activar' }));
  expect(await screen.findByText('Carrera activada.')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Desactivar' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('usuarios activos vinculados');
  expect(screen.getByText('Activa')).toBeVisible();
});
