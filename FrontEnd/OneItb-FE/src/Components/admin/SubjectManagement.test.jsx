import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { GET_CAREERS } from '../../data/graphql/queries/careers';
import { GET_ADMIN_SUBJECTS } from '../../data/graphql/queries/subjects';
import { TOGGLE_SUBJECT_STATUS } from '../../data/graphql/mutations/subjects';
import { SubjectManagement } from './SubjectManagement';

const career = { id: 1, name: 'Análisis de Sistemas', code: 'ADS', isActive: true };
const subject = { id: 2, name: 'Base de Datos', code: 'BDD', year: 2, career, prerequisites: [] };
const catalog = (isActive) => ({
  request: { query: GET_ADMIN_SUBJECTS },
  result: { data: { adminSubjects: [{ ...subject, isActive }] } },
});
const toggle = (isActive) => ({
  request: { query: TOGGLE_SUBJECT_STATUS, variables: { id: subject.id } },
  result: { data: { toggleSubjectStatus: { ...subject, isActive } } },
});

it('mantiene la materia desactivada en el catálogo y permite reactivarla', async () => {
  render(
    <MockedProvider mocks={[
      catalog(true),
      { request: { query: GET_CAREERS }, result: { data: { careers: [career] } } },
      toggle(false),
      catalog(false),
      toggle(true),
      catalog(true),
    ]}>
      <SubjectManagement />
    </MockedProvider>,
  );

  const search = await screen.findByRole('searchbox', { name: 'Buscar materias' });
  fireEvent.change(search, { target: { value: 'ANALISIS DE SISTEMAS' } });
  expect(screen.getByTitle(String(subject.id))).toBeVisible();
  fireEvent.change(search, { target: { value: 'sin coincidencias' } });
  expect(screen.queryByText(subject.name)).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: '2' } });
  fireEvent.click(screen.getByRole('button', { name: 'Desactivar' }));
  expect(await screen.findByText('Base de Datos')).toBeVisible();
  fireEvent.click(await screen.findByRole('button', { name: 'Activar' }));
  expect(await screen.findByRole('button', { name: 'Desactivar' })).toBeEnabled();
});
