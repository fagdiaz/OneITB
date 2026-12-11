import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { GET_ACADEMIC_STUDENTS, GET_ACADEMIC_TARGET, GET_MY_ACADEMIC_PROGRESS } from '../../data/graphql/queries/academic';
import { GET_MY_CAREERS } from '../../data/graphql/queries/careers';
import { GET_SUBJECTS } from '../../data/graphql/queries/subjects';
import { UPSERT_ACADEMIC_PROGRESS } from '../../data/graphql/mutations/academic';
import { AcademicDashboard } from './AcademicDashboard';

const progress = [
  { id: 'grade-1', subject: { id: 1, name: 'Programación' }, assignedBy: { firstName: ' Ana ', lastName: 'Pérez' } },
  { id: 'grade-2', subject: { id: 2, name: 'Bases de datos' }, assignedBy: { firstName: 'Luis' } },
  { id: 'grade-3', subject: { id: 3, name: 'Redes' }, assignedBy: null },
  { id: 'grade-4', subject: { id: 4, name: 'Sistemas' }, assignedBy: { firstName: ' ', lastName: '' } },
];

const session = vi.hoisted(() => ({ auth: { id: 'student-1', role: 'Estudiante' }, sessionVersion: 1 }));
const upsert = vi.hoisted(() => vi.fn().mockResolvedValue({}));
const myProgressRefetch = vi.hoisted(() => vi.fn());
vi.mock('../../hooks/useAuth', () => ({ default: () => session }));

vi.mock('@apollo/client', async (importOriginal) => ({
  ...await importOriginal(),
  useQuery: (query, options) => {
    let data;
    if (query === GET_MY_ACADEMIC_PROGRESS) data = { myAcademicProgress: progress };
    if (session.auth.role === 'Profesor' && !options.skip) {
      if (query === GET_MY_CAREERS) data = { myCareers: [{ id: 1, name: 'Sistemas', code: 'SYS' }] };
      if (query === GET_SUBJECTS) data = { subjects: [{ id: 1, name: 'Programación' }, { id: 2, name: 'Bases de datos' }] };
      if (query === GET_ACADEMIC_STUDENTS) data = { academicStudents: { items: [
        { id: 'student-1', firstName: 'Ana', lastName: 'Pérez' },
        { id: 'student-2', firstName: 'Luis', lastName: 'Díaz' },
      ] } };
      if (query === GET_ACADEMIC_TARGET) data = { academicTarget: { careerId: 1, ...options.variables } };
    }
    return { data, loading: false, refetch: myProgressRefetch };
  },
  useMutation: (mutation) => [mutation === UPSERT_ACADEMIC_PROGRESS ? upsert : vi.fn(), { loading: false }],
}));

vi.mock('./CertificateExport', () => ({ CertificateExport: () => null }));

beforeEach(() => {
  session.auth.id = 'student-1';
  session.auth.role = 'Estudiante';
  session.sessionVersion = 1;
  upsert.mockClear();
  myProgressRefetch.mockClear();
  sessionStorage.clear();
});

const title = 'Validación docente y vinculación con SIU Guaraní';

it('shows the SIU notice on entry and remembers acceptance for that login', () => {
  const dashboard = () => <MemoryRouter initialEntries={['/academico']}><AcademicDashboard /></MemoryRouter>;
  const first = render(dashboard());
  const dialog = screen.getByRole('dialog', { name: title });
  expect(dialog).toHaveAttribute('aria-modal', 'true');
  expect(dialog).toHaveAccessibleDescription(/adaptador de demostración.*vinculación institucional oficial/);
  const accept = within(dialog).getByRole('button', { name: 'Aceptar' });
  expect(accept).toHaveFocus();
  fireEvent.click(accept);
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  first.unmount();

  const second = render(dashboard());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  second.unmount();

  session.sessionVersion += 1;
  render(dashboard());
  expect(screen.getByRole('dialog', { name: title })).toBeInTheDocument();
});

it('dismisses with the native Escape action', () => {
  render(<MemoryRouter><AcademicDashboard /></MemoryRouter>);
  fireEvent(screen.getByRole('dialog', { name: title }), new Event('cancel', { cancelable: true }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('attributes progress to each subject validator', () => {
  render(<MemoryRouter><AcademicDashboard /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Progreso y notas' }));

  const subjectCard = (name) => within(screen.getByRole('heading', { name }).closest('article'));
  expect(subjectCard('Programación').getByText('Validado por: Ana Pérez')).toBeInTheDocument();
  expect(subjectCard('Bases de datos').getByText('Validado por: Luis')).toBeInTheDocument();
  expect(subjectCard('Redes').getByText('Sin datos de validación docente')).toBeInTheDocument();
  expect(subjectCard('Sistemas').getByText('Sin datos de validación docente')).toBeInTheDocument();
});

it('applies successive notification links while the same dashboard remains open', () => {
  session.auth.role = 'Profesor';
  render(
    <MemoryRouter initialEntries={['/academic?subjectId=1&resourceId=first']}>
      <AcademicDashboard />
      <Link to="/academic?subjectId=2&progressId=second">Otra notificación</Link>
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
  const subject = screen.getByRole('combobox', { name: 'Materia' });
  expect(subject).toHaveValue('1');
  fireEvent.click(screen.getByRole('link', { name: 'Otra notificación' }));
  expect(subject).toHaveValue('2');
  expect(screen.getByRole('button', { name: 'Guardar progreso' })).toBeInTheDocument();
});

it('keeps a professor’s grade draft scoped to the selected student and subject', async () => {
  session.auth.role = 'Profesor';
  render(<MemoryRouter><AcademicDashboard /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Progreso y notas' }));
  const subject = screen.getByRole('combobox', { name: 'Materia' });
  fireEvent.change(subject, { target: { value: '1' } });
  const student = screen.getByRole('combobox', { name: 'Estudiante' });
  const grade = screen.getByRole('spinbutton', { name: 'Nota' });
  const notes = screen.getByRole('textbox', { name: 'Observaciones' });
  const status = screen.getByRole('combobox', { name: 'Estado' });
  fireEvent.change(student, { target: { value: 'student-1' } });
  fireEvent.change(grade, { target: { value: '9' } });
  fireEvent.change(notes, { target: { value: 'Observación de Ana' } });
  fireEvent.change(status, { target: { value: 'APPROVED' } });
  fireEvent.change(student, { target: { value: 'student-2' } });
  expect(grade).toHaveValue(null);
  expect(notes).toHaveValue('');
  expect(status).toHaveValue('IN_PROGRESS');

  fireEvent.change(grade, { target: { value: '7' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar progreso' }));
  expect(upsert).toHaveBeenCalledWith({ variables: {
    userId: 'student-2', subjectId: 1, score: 7, status: 'IN_PROGRESS', notes: null,
  } });
  await waitFor(() => expect(screen.getByText('Progreso académico guardado.')).toBeInTheDocument());
  expect(myProgressRefetch).not.toHaveBeenCalled();

  fireEvent.change(subject, { target: { value: '2' } });
  expect(student).toHaveValue('');
  expect(grade).toHaveValue(null);
});
