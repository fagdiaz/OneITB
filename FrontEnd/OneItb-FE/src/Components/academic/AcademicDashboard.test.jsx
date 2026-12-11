import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Link, MemoryRouter } from 'react-router-dom';
import { beforeEach, expect, it, vi } from 'vitest';
import { GET_ACADEMIC_STUDENTS, GET_ACADEMIC_TARGET, GET_MY_ACADEMIC_PROGRESS, GET_RECORDED_ACADEMIC_PROGRESS } from '../../data/graphql/queries/academic';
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
const sectionsBySubject = vi.hoisted(() => ({}));
const rostersBySection = vi.hoisted(() => ({}));
const recordedRowsByScope = vi.hoisted(() => ({}));
const recordedGradesRefetch = vi.hoisted(() => vi.fn());
vi.mock('../../hooks/useAuth', () => ({ default: () => session }));

vi.mock('@apollo/client', async (importOriginal) => ({
  ...await importOriginal(),
  useQuery: (query, options) => {
    let data;
    if (query === GET_MY_ACADEMIC_PROGRESS) data = { myAcademicProgress: progress };
    if (session.auth.role === 'Profesor' && !options.skip) {
      if (query === GET_MY_CAREERS) data = { myCareers: [{ id: 1, name: 'Sistemas', code: 'SYS' }] };
      if (query === GET_SUBJECTS) data = { subjects: [
        { id: 1, name: 'Programación', code: 'P1', year: 1, career: { id: 1 } },
        { id: 2, name: 'Bases de datos', code: 'BD2', year: 2, career: { id: 1 } },
        { id: 3, name: 'Materia ajena', code: 'EXT', year: 3, career: { id: 2 } },
      ] };
      if (query === GET_ACADEMIC_STUDENTS) data = { academicStudents: { items: [
        { id: 'student-1', firstName: 'Ana', lastName: 'Pérez' },
        { id: 'student-2', firstName: 'Luis', lastName: 'Díaz' },
      ] } };
      if (query === GET_ACADEMIC_TARGET) data = { academicTarget: { careerId: 1, ...options.variables } };
      if (query === GET_RECORDED_ACADEMIC_PROGRESS) {
        const key = `${options.variables.subjectId}:${options.variables.sectionId ?? ''}`;
        return {
          data: { recordedAcademicProgress: { items: recordedRowsByScope[key] ?? [] } },
          loading: false,
          refetch: recordedGradesRefetch,
        };
      }
      const operation = query.definitions[0].name.value;
      if (operation === 'GetProfessorSections') {
        data = { myCourseSections: sectionsBySubject[options.variables.subjectId] ?? [] };
      }
      if (operation === 'GetSectionStudents') {
        data = { academicStudents: { items: rostersBySection[options.variables.sectionId] ?? [] } };
      }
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
  upsert.mockReset().mockResolvedValue({});
  recordedGradesRefetch.mockReset().mockResolvedValue({});
  myProgressRefetch.mockClear();
  for (const subjectId of Object.keys(sectionsBySubject)) delete sectionsBySubject[subjectId];
  for (const sectionId of Object.keys(rostersBySection)) delete rostersBySection[sectionId];
  for (const scope of Object.keys(recordedRowsByScope)) delete recordedRowsByScope[scope];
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
  const year = screen.getByRole('combobox', { name: 'Año' });
  const subject = screen.getByRole('combobox', { name: 'Materia' });
  expect(subject).toBeDisabled();
  fireEvent.change(year, { target: { value: '1' } });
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
  expect(recordedGradesRefetch).toHaveBeenCalledWith({ subjectId: 1, sectionId: null, first: 25, after: null });

  fireEvent.change(year, { target: { value: '2' } });
  fireEvent.change(subject, { target: { value: '2' } });
  expect(student).toHaveValue('');
  expect(grade).toHaveValue(null);
});

it('opens a saved commission grade after reload and refreshes the log after editing it', async () => {
  session.auth.role = 'Profesor';
  sectionsBySubject[1] = [{ id: 'section-a', subjectId: 1, code: 'A', term: '2026' }];
  // The student with a recorded grade is beyond the first page of the roster.
  rostersBySection['section-a'] = [{ id: 'student-1', fullName: 'Ana Pérez' }];
  const updatedAt = '2026-12-11T18:15:00Z';
  recordedRowsByScope['1:section-a'] = [{
    id: 'grade-luis', user: { id: 'student-2', firstName: 'Luis', lastName: 'Díaz' },
    score: 0, status: 'REGULAR', notes: 'Primera entrega', updatedAt,
    assignedBy: { firstName: 'Tomás', lastName: 'Profesor' },
  }];
  const dashboard = <MemoryRouter><AcademicDashboard /></MemoryRouter>;
  const firstMount = render(dashboard);
  fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Progreso y notas' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Año' }), { target: { value: '1' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Materia' }), { target: { value: '1' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Comisión' }), { target: { value: 'section-a' } });
  firstMount.unmount();
  render(dashboard);

  const table = within(screen.getByRole('table', { name: 'Notas registradas' }));
  const row = table.getByRole('rowheader', { name: 'Luis Díaz' }).closest('tr');
  expect(within(row).getByText('0')).toBeInTheDocument();
  expect(within(row).getByText('Regular')).toBeInTheDocument();
  expect(within(row).getByText('Tomás Profesor')).toBeInTheDocument();
  expect(row.querySelector('time')).toHaveAttribute('datetime', updatedAt);
  const search = screen.getByRole('searchbox', { name: 'Buscar en el historial docente' });
  fireEvent.change(search, { target: { value: 'sin coincidencias' } });
  expect(table.queryByRole('rowheader', { name: 'Luis Díaz' })).not.toBeInTheDocument();
  fireEvent.change(search, { target: { value: 'Diaz regular' } });
  const inline = within(table.getByRole('rowheader', { name: 'Luis Díaz' }).closest('tr'));
  fireEvent.click(inline.getByRole('button', { name: 'Editar nota de Luis Díaz' }));
  const form = within(screen.getByRole('form', { name: 'Cargar progreso' }));
  expect(form.getByRole('combobox', { name: 'Estudiante' })).toHaveValue('');
  expect(inline.getByRole('spinbutton', { name: 'Nota del registro' })).toHaveValue(0);
  expect(inline.getByRole('combobox', { name: 'Estado de la nota' })).toHaveValue('REGULAR');
  expect(inline.getByRole('textbox', { name: 'Observaciones de la nota' })).toHaveValue('Primera entrega');
  fireEvent.click(inline.getByRole('button', { name: 'Cancelar' }));
  expect(upsert).not.toHaveBeenCalled();
  fireEvent.click(inline.getByRole('button', { name: 'Editar nota de Luis Díaz' }));

  recordedGradesRefetch.mockImplementation(async () => {
    recordedRowsByScope['1:section-a'] = [{ ...recordedRowsByScope['1:section-a'][0], score: 8, notes: 'Corregido' }];
  });
  fireEvent.change(inline.getByRole('spinbutton', { name: 'Nota del registro' }), { target: { value: '8' } });
  fireEvent.change(inline.getByRole('textbox', { name: 'Observaciones de la nota' }), { target: { value: 'Corregido' } });
  fireEvent.click(inline.getByRole('button', { name: 'Guardar' }));
  expect(upsert).toHaveBeenCalledWith({ variables: {
    userId: 'student-2', subjectId: 1, score: 8, status: 'REGULAR', notes: 'Corregido',
  } });
  await waitFor(() => expect(inline.getByText('8')).toBeInTheDocument());
  expect(inline.getByText('Corregido')).toBeInTheDocument();
  expect(inline.queryByRole('button', { name: 'Guardar' })).not.toBeInTheDocument();
  expect(recordedGradesRefetch).toHaveBeenCalledWith({ subjectId: 1, sectionId: 'section-a', first: 25, after: null });
});

it('lists only the selected commission roster and clears the draft when the commission changes', async () => {
  session.auth.role = 'Profesor';
  sectionsBySubject[1] = [
    { id: 'section-a', subjectId: 1, code: 'A', term: '2026' },
    { id: 'section-b', subjectId: 1, code: 'B', term: '2026' },
    { id: 'section-other', subjectId: 2, code: 'C', term: '2026' },
  ];
  rostersBySection['section-a'] = [{ id: 'student-1', fullName: 'Ana Pérez' }];
  rostersBySection['section-b'] = [{ id: 'student-2', fullName: 'Luis Díaz' }];

  render(<MemoryRouter><AcademicDashboard /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Progreso y notas' }));
  const year = screen.getByRole('combobox', { name: 'Año' });
  expect(within(year).queryByRole('option', { name: '3.º año' })).not.toBeInTheDocument();
  fireEvent.change(year, { target: { value: '1' } });
  const subject = screen.getByRole('combobox', { name: 'Materia' });
  expect(within(subject).queryByRole('option', { name: /Bases de datos/ })).not.toBeInTheDocument();
  fireEvent.change(subject, { target: { value: '1' } });

  const section = screen.getByRole('combobox', { name: 'Comisión' });
  expect(within(section).queryByRole('option', { name: 'C · 2026' })).not.toBeInTheDocument();
  expect(screen.getByRole('combobox', { name: 'Estudiante' })).toBeDisabled();
  fireEvent.change(section, { target: { value: 'section-a' } });
  let student = screen.getByRole('combobox', { name: 'Estudiante' });
  expect(within(student).queryByRole('option', { name: /Luis/ })).not.toBeInTheDocument();
  fireEvent.change(student, { target: { value: 'student-1' } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Nota' }), { target: { value: '9' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Observaciones' }), { target: { value: 'Primera entrega' } });

  fireEvent.change(section, { target: { value: 'section-b' } });
  student = screen.getByRole('combobox', { name: 'Estudiante' });
  expect(within(student).queryByRole('option', { name: /Ana/ })).not.toBeInTheDocument();
  expect(student).toHaveValue('');
  expect(screen.getByRole('spinbutton', { name: 'Nota' })).toHaveValue(null);
  expect(screen.getByRole('textbox', { name: 'Observaciones' })).toHaveValue('');
  expect(screen.getByRole('button', { name: 'Guardar progreso' })).toBeDisabled();

  fireEvent.change(student, { target: { value: 'student-2' } });
  fireEvent.change(screen.getByRole('spinbutton', { name: 'Nota' }), { target: { value: '7' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Observaciones' }), { target: { value: 'Entrega completa' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar progreso' }));
  await waitFor(() => expect(screen.getByText('Progreso académico guardado.')).toBeInTheDocument());
  expect(upsert).toHaveBeenCalledWith({ variables: {
    userId: 'student-2', subjectId: 1, score: 7, status: 'IN_PROGRESS', notes: 'Entrega completa',
  } });
  expect(section).toHaveValue('section-b');
  expect(student).toHaveValue('');
  expect(screen.getByRole('spinbutton', { name: 'Nota' })).toHaveValue(null);
  expect(screen.getByRole('combobox', { name: 'Estado' })).toHaveValue('IN_PROGRESS');
  expect(screen.getByRole('textbox', { name: 'Observaciones' })).toHaveValue('');
});
