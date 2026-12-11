import React from 'react';
import { MockedProvider } from '@apollo/client/testing';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET_CAREERS, GET_MY_CAREERS } from '../../data/graphql/queries/careers';
import { GET_SUBJECTS } from '../../data/graphql/queries/subjects';
import { FOLLOW_USER, GET_MY_FOLLOWED_USER_IDS } from '../../data/graphql/social';
import { ADD_COMMENT, CREATE_INQUIRY, TOGGLE_INQUIRY_STATUS } from '../../data/graphql/mutations/inquiries';
import { SILENCE_USER } from '../../data/graphql/mutations/admin';

const {
  useInquiryPageMock,
  uploadAttachmentsMock,
  createInquiryMock,
  addCommentMock,
  silenceUserMock,
  toggleInquiryStatusMock,
  followUserMock,
  authConfig,
} = vi.hoisted(() => ({
  useInquiryPageMock: vi.fn(),
  uploadAttachmentsMock: vi.fn(),
  createInquiryMock: vi.fn(),
  addCommentMock: vi.fn(),
  silenceUserMock: vi.fn(),
  toggleInquiryStatusMock: vi.fn(),
  followUserMock: vi.fn(),
  authConfig: { role: 'Estudiante' },
}));

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({
    auth: {
      id: 'user-1',
      role: authConfig.role,
      firstName: 'Estu',
      lastName: 'Uno',
    },
    token: 'jwt-test-token',
  }),
}));

vi.mock('../../hooks/useInquiryPage', () => ({
  useInquiryPage: (...args) => useInquiryPageMock(...args),
}));

vi.mock('../../utils/uploadFile', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    uploadAttachments: (...args) => uploadAttachmentsMock(...args),
  };
});

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal();
  const careersResult = {
    careers: [{ id: 1, name: 'ADS', code: 'ADS', isActive: true }],
  };
  const myCareersResult = {
    myCareers: [{ id: 1, name: 'ADS', code: 'ADS', isActive: true }],
  };
  const subjectsResult = {
    subjects: [{
      id: 10,
      name: 'Algoritmos',
      code: 'ALG-1',
      year: 1,
      isActive: true,
      career: { id: 1, name: 'ADS', code: 'ADS', isActive: true },
      prerequisites: [],
    }],
  };

  return {
    ...actual,
    useQuery: (doc) => {
      if (doc === GET_CAREERS) return { data: careersResult, loading: false };
      if (doc === GET_MY_CAREERS) return { data: myCareersResult, loading: false };
      if (doc === GET_SUBJECTS) return { data: subjectsResult, loading: false };
      if (doc === GET_MY_FOLLOWED_USER_IDS) return { data: { myFollowedUserIds: [] }, loading: false };
      return { data: undefined, loading: false };
    },
    useMutation: (doc) => {
      if (doc === CREATE_INQUIRY) return [createInquiryMock, { loading: false }];
      if (doc === ADD_COMMENT) return [addCommentMock, { loading: false }];
      if (doc === SILENCE_USER) return [silenceUserMock, { loading: false }];
      if (doc === TOGGLE_INQUIRY_STATUS) return [toggleInquiryStatusMock, { loading: false }];
      if (doc === FOLLOW_USER) return [followUserMock, { loading: false }];
      return [vi.fn().mockResolvedValue({ data: {} }), { loading: false }];
    },
  };
});

import { Feed } from './Feed';

const makePost = (overrides = {}) => ({
  id: 'post-1',
  title: 'Consulta de prueba',
  content: 'Contenido de prueba',
  createdAt: '2026-11-10T10:00:00Z',
  isActive: true,
  isPinned: false,
  isHidden: false,
  moderationStatus: null,
  moderationReason: null,
  user: {
    id: 'user-other',
    firstName: 'Ana',
    lastName: 'Alumna',
    role: 'Estudiante',
    avatarUrl: null,
    totalPosts: 1,
    totalComments: 1,
    totalLikesReceived: 1,
  },
  subject: {
    id: 10,
    name: 'Algoritmos',
    code: 'ALG-1',
    year: 1,
    career: { id: 1, name: 'ADS', code: 'ADS' },
  },
  attachments: [],
  reactions: [],
  comments: [],
  ...overrides,
});

const renderFeed = () => render(
  <MockedProvider mocks={[]}>
    <MemoryRouter>
      <Feed />
    </MemoryRouter>
  </MockedProvider>,
);

describe('Feed attachment & comment interaction regressions', () => {
  beforeAll(() => {
    HTMLElement.prototype.scrollIntoView = vi.fn();
    if (!globalThis.URL.createObjectURL) {
      globalThis.URL.createObjectURL = vi.fn(() => 'blob:preview');
    }
    if (!globalThis.URL.revokeObjectURL) {
      globalThis.URL.revokeObjectURL = vi.fn();
    }
  });

  beforeEach(() => {
    authConfig.role = 'Estudiante';
    uploadAttachmentsMock.mockReset();
    createInquiryMock.mockReset();
    addCommentMock.mockReset();
    silenceUserMock.mockReset();
    toggleInquiryStatusMock.mockReset();
    followUserMock.mockReset();

    uploadAttachmentsMock.mockResolvedValue([{
      fileUrl: '/uploads/evidencia.png',
      originalFileName: 'evidencia.png',
      contentType: 'image/png',
      size: 2048,
      storageMode: 'Local',
    }]);
    createInquiryMock.mockResolvedValue({ data: { createInquiry: { id: 'post-new' } } });
    addCommentMock.mockResolvedValue({ data: { addComment: { id: 'comment-new' } } });
    toggleInquiryStatusMock.mockResolvedValue({ data: { toggleInquiryStatus: { id: 'post-mine', isActive: false } } });

    useInquiryPageMock.mockReturnValue({
      items: [],
      totalCount: 0,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: vi.fn().mockResolvedValue({}),
      loadMore: vi.fn(),
    });
  });

  it('can follow a professor with Valorado and explains the absence of self-follow', async () => {
    authConfig.role = 'Profesor';
    const professor = { ...makePost().user, role: 'Profesor', totalPosts: 0, totalLikesReceived: 25 };
    useInquiryPageMock.mockReturnValue({
      ...useInquiryPageMock(),
      items: [makePost({ user: professor }), makePost({ id: 'own-post', user: { ...professor, id: 'USER-1' } })],
      totalCount: 2,
    });
    followUserMock.mockResolvedValue({ data: { followUser: { targetUserId: professor.id, isFollowing: true } } });

    renderFeed();
    const badges = screen.getAllByRole('img', { name: 'Valorado · Rango Plata' });
    badges.forEach((badge) => expect(badge).toHaveAttribute('title', 'Valorado · Rango Plata (25 Me gusta recibidos)'));
    expect(badges).toHaveLength(2);
    badges.forEach((badge) => {
      expect(badge).not.toHaveClass('rounded-full');
      expect(badge.querySelector('i')?.style.getPropertyValue('--badge-dark')).toBe('#94A3B8');
    });
    expect(screen.queryByRole('img', { name: /Publicador|Conversador/ })).not.toBeInTheDocument();
    expect(screen.getByText('Tu publicación')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Seguir' }));
    expect(followUserMock).toHaveBeenCalledWith(expect.objectContaining({ variables: { targetUserId: professor.id } }));
    expect(await screen.findByRole('button', { name: 'Siguiendo' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('strips storageMode from SocialAttachmentInput when creating an inquiry with attachments', async () => {
    renderFeed();

    fireEvent.change(screen.getByPlaceholderText('Titulo de tu consulta'), {
      target: { value: 'Duda con adjunto' },
    });
    fireEvent.change(screen.getByPlaceholderText('Que queres compartir con la comunidad?'), {
      target: { value: 'Adjunto captura del error.' },
    });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '10' } });

    const fileInput = screen.getByLabelText(/Adjuntar archivos/i, { selector: 'input' });
    const pngFile = new File(['png-bytes'], 'evidencia.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [pngFile] } });

    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }));

    await waitFor(() => expect(createInquiryMock).toHaveBeenCalledTimes(1));
    const [{ variables }] = createInquiryMock.mock.calls[0];
    expect(variables.attachments).toHaveLength(1);
    expect(variables.attachments[0]).toEqual({
      fileUrl: '/uploads/evidencia.png',
      originalFileName: 'evidencia.png',
      contentType: 'image/png',
      size: 2048,
      sortOrder: 0,
    });
    expect(variables.attachments[0]).not.toHaveProperty('storageMode');
  });

  it('strips storageMode from SocialAttachmentInput when adding a comment with attachments', async () => {
    useInquiryPageMock.mockReturnValue({
      items: [makePost()],
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: vi.fn().mockResolvedValue({}),
      loadMore: vi.fn(),
    });

    const { container } = renderFeed();

    fireEvent.click(screen.getByRole('button', { name: /comentarios/i }));
    const commentForm = container.querySelector('article form');
    expect(commentForm).not.toBeNull();

    const commentFileInput = screen.getByLabelText(/^Adjuntar$/i, { selector: 'input' });
    const pdfFile = new File(['pdf-bytes'], 'evidencia.pdf', { type: 'application/pdf' });
    fireEvent.change(commentFileInput, { target: { files: [pdfFile] } });

    const commentTextbox = commentForm.querySelector('textarea, input:not([type="file"]):not([type="hidden"])');
    expect(commentTextbox).not.toBeNull();
    fireEvent.change(commentTextbox, { target: { value: 'Sumo el apunte en adjunto' } });

    const submitCommentButton = commentForm.querySelector('button[type="submit"]');
    expect(submitCommentButton).not.toBeNull();
    fireEvent.click(submitCommentButton);

    await waitFor(() => expect(addCommentMock).toHaveBeenCalledTimes(1));
    const [{ variables }] = addCommentMock.mock.calls[0];
    expect(variables.attachments).toHaveLength(1);
    expect(variables.attachments[0]).toEqual({
      fileUrl: '/uploads/evidencia.png',
      originalFileName: 'evidencia.png',
      contentType: 'image/png',
      size: 2048,
      sortOrder: 0,
    });
    expect(variables.attachments[0]).not.toHaveProperty('storageMode');
  });

  it('highlights comentarios in blue after user participates (even nested) and toggles collapsed state on click', () => {
    useInquiryPageMock.mockReturnValue({
      items: [
        makePost({
          comments: [
            {
              id: 'c-root',
              inquiryId: 'post-1',
              userId: 'user-other',
              parentCommentId: null,
              content: 'Comentario inicial',
              createdAt: '2026-11-10T10:01:00Z',
              attachments: [],
              reactions: [],
              user: { id: 'user-other', firstName: 'Ana', lastName: 'Alumna', role: 'Estudiante' },
            },
            {
              id: 'c-nested',
              inquiryId: 'post-1',
              userId: 'user-1',
              parentCommentId: 'c-root',
              content: 'Mi respuesta anidada',
              createdAt: '2026-11-10T10:02:00Z',
              attachments: [],
              reactions: [],
              user: { id: 'user-1', firstName: 'Estu', lastName: 'Uno', role: 'Estudiante' },
            },
          ],
        }),
      ],
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: vi.fn().mockResolvedValue({}),
      loadMore: vi.fn(),
    });

    renderFeed();

    const toggleButton = screen.getByRole('button', { name: /2 comentarios/i });
    expect(toggleButton).toHaveClass('border-blue-200', 'text-blue-700');
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows miniature of first liked comment when collapsed and prompts to expand when multiple comments are liked', () => {
    useInquiryPageMock.mockReturnValue({
      items: [
        makePost({
          comments: [
            {
              id: 'c-late',
              inquiryId: 'post-1',
              userId: 'user-other',
              parentCommentId: null,
              content: 'Segundo comentario con like',
              createdAt: '2026-11-10T10:05:00Z',
              attachments: [],
              reactions: [{ id: 'r-2', userId: 'user-1' }],
              user: { id: 'user-other', firstName: 'Beto', lastName: 'Docente', role: 'Profesor' },
            },
            {
              id: 'c-early',
              inquiryId: 'post-1',
              userId: 'user-other-2',
              parentCommentId: null,
              content: 'Primer comentario cronologico con like',
              createdAt: '2026-11-10T10:01:00Z',
              attachments: [],
              reactions: [{ id: 'r-1', userId: 'user-1' }],
              user: { id: 'user-other-2', firstName: 'Ana', lastName: 'Alumna', role: 'Estudiante' },
            },
          ],
        }),
      ],
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: vi.fn().mockResolvedValue({}),
      loadMore: vi.fn(),
    });

    renderFeed();

    expect(screen.getByText('Primer comentario cronologico con like')).toBeInTheDocument();
    expect(screen.queryByText('Segundo comentario con like')).not.toBeInTheDocument();

    const expandLikedButton = screen.getByRole('button', { name: /\+1 más · Expandir comentarios/i });
    fireEvent.click(expandLikedButton);

    const toggleButton = screen.getByRole('button', { name: /2 comentarios/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('re-opens thread when targetCommentId changes on the same inquiryId and preserves user-collapsed state across same-key re-navigation', async () => {
    useInquiryPageMock.mockReturnValue({
      items: [
        makePost({
          id: 'post-1',
          comments: [
            {
              id: 'c-1',
              inquiryId: 'post-1',
              userId: 'user-other',
              parentCommentId: null,
              content: 'Primer comentario',
              createdAt: '2026-11-10T10:01:00Z',
              attachments: [],
              reactions: [],
              user: { id: 'user-other', firstName: 'Ana', lastName: 'Alumna', role: 'Estudiante' },
            },
            {
              id: 'c-2',
              inquiryId: 'post-1',
              userId: 'user-other-2',
              parentCommentId: null,
              content: 'Segundo comentario',
              createdAt: '2026-11-10T10:02:00Z',
              attachments: [],
              reactions: [],
              user: { id: 'user-other-2', firstName: 'Beto', lastName: 'Docente', role: 'Profesor' },
            },
          ],
        }),
      ],
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: vi.fn().mockResolvedValue({}),
      loadMore: vi.fn(),
    });

    const FeedWithNavigator = () => {
      const navigate = useNavigate();
      return (
        <>
          <button type="button" onClick={() => navigate('/?inquiryId=post-1&commentId=c-2')}>
            Ir a c-2
          </button>
          <Feed />
        </>
      );
    };

    render(
      <MockedProvider mocks={[]}>
        <MemoryRouter initialEntries={['/?inquiryId=post-1&commentId=c-1']}>
          <FeedWithNavigator />
        </MemoryRouter>
      </MockedProvider>,
    );

    const toggleButton = screen.getByRole('button', { name: /2 comentarios/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');

    // Manually collapse thread
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    // Navigate to a new targetCommentId on the same post
    fireEvent.click(screen.getByRole('button', { name: 'Ir a c-2' }));

    await waitFor(() => {
      expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    });

    // Manually collapse thread again while on targetCommentId=c-2
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');

    // Simulate navigation/refetch with the same targetKey ('post-1:c-2')
    fireEvent.click(screen.getByRole('button', { name: 'Ir a c-2' }));

    // Closed state is strictly preserved because targetKey has not changed
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
  });

  it('allows a Moderator to trigger disciplinary silence on an inquiry author directly from the feed', async () => {
    authConfig.role = 'Moderador';
    silenceUserMock.mockResolvedValue({
      data: {
        silenceUser: {
          id: 'user-other',
          success: true,
          message: 'Usuario silenciado por 24 horas.',
        },
      },
    });

    useInquiryPageMock.mockReturnValue({
      items: [
        makePost({
          id: 'post-mod',
          user: {
            id: 'user-other',
            firstName: 'Infractor',
            lastName: 'Social',
            role: 'Estudiante',
          },
        }),
      ],
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: vi.fn().mockResolvedValue({}),
      loadMore: vi.fn(),
    });

    renderFeed();

    // Open post menu
    const menuButton = screen.getByRole('button', { name: 'Abrir acciones de publicacion' });
    fireEvent.click(menuButton);

    // Click silence button for moderator
    const silenceAction = screen.getByRole('button', { name: 'Silenciar autor (Moderacion)' });
    fireEvent.click(silenceAction);

    // Dialog appears with author information
    const dialog = screen.getByRole('dialog', { name: /Silenciar Usuario/i });
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent('Infractor Social');

    // Confirm silence
    const confirmButton = screen.getByRole('button', { name: /Confirmar silencio/i });
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(silenceUserMock).toHaveBeenCalledWith({
        variables: { userId: 'user-other', hours: 24 },
      });
    });

    expect(await screen.findByText('Usuario silenciado por 24 horas.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /Silenciar Usuario/i })).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
  });

  it('prepends a newly created publication at the top of the feed and renders author profile links', async () => {
    createInquiryMock.mockResolvedValueOnce({
      data: {
        addInquiry: {
          id: 'new-inquiry-id',
          title: 'Publicación recién creada',
          content: 'Contenido nuevo inmediato',
          fileUrl: null,
          attachments: [],
          publishDate: new Date().toISOString(),
          preferAttachmentCover: false,
        },
      },
    });

    let feedItems = [makePost({ id: 'existing-post', title: 'Publicación previa existente' })];
    const refetchMock = vi.fn().mockImplementation(async () => {
      feedItems = [
        makePost({
          id: 'new-inquiry-id',
          title: 'Publicación recién creada',
          content: 'Contenido nuevo inmediato',
          user: {
            id: 'user-1',
            firstName: 'Estu',
            lastName: 'Uno',
            role: 'Estudiante',
          },
        }),
        feedItems[0],
      ];
      useInquiryPageMock.mockReturnValue({
        items: feedItems,
        totalCount: 2,
        hasNextPage: false,
        loading: false,
        loadingMore: false,
        error: null,
        loadMoreError: null,
        loadMoreStatus: 'idle',
        lastAppendedCount: 0,
        refetch: refetchMock,
        loadMore: vi.fn(),
      });
      return {};
    });

    useInquiryPageMock.mockReturnValue({
      items: feedItems,
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch: refetchMock,
      loadMore: vi.fn(),
    });

    renderFeed();

    // Fill in post form
    fireEvent.change(screen.getByPlaceholderText('Titulo de tu consulta'), {
      target: { value: 'Publicación recién creada' },
    });
    fireEvent.change(screen.getByPlaceholderText('Que queres compartir con la comunidad?'), {
      target: { value: 'Contenido nuevo inmediato' },
    });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '10' } });

    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }));

    await waitFor(() => expect(createInquiryMock).toHaveBeenCalledTimes(1));

    // The newly created post should appear first in the articles list
    await waitFor(() => {
      expect(screen.getByText('Publicación recién creada')).toBeInTheDocument();
    });

    const articles = screen.getAllByRole('article');
    expect(articles[0]).toHaveTextContent('Publicación recién creada');

    // Author avatar has profile link
    const profileLinks = screen.getAllByRole('link', { name: /Perfil de Estu/i });
    expect(profileLinks.length).toBeGreaterThan(0);
    expect(profileLinks[0]).toHaveAttribute('href', '/profile/user-1');
  });

  it('removes a promoted publication when deleted and does not resurrect it', async () => {
    let currentPosts = [
      makePost({
        id: 'post-other',
        title: 'Publicación de otro alumno',
        user: { id: 'user-other', firstName: 'Ana', lastName: 'Alumna', role: 'Estudiante' },
      }),
    ];

    createInquiryMock.mockResolvedValueOnce({
      data: {
        addInquiry: {
          id: 'post-mine',
          title: 'Mi publicación propia recién creada',
          content: 'Contenido creado en vivo para prueba de ciclo completo',
          fileUrl: null,
          attachments: [],
          publishDate: new Date().toISOString(),
          preferAttachmentCover: false,
        },
      },
    });

    const refetch = vi.fn().mockImplementation(async () => {
      useInquiryPageMock.mockReturnValue({
        items: currentPosts,
        totalCount: currentPosts.length,
        hasNextPage: false,
        loading: false,
        loadingMore: false,
        error: null,
        loadMoreError: null,
        loadMoreStatus: 'idle',
        lastAppendedCount: 0,
        refetch,
        loadMore: vi.fn(),
      });
      return {};
    });

    useInquiryPageMock.mockReturnValue({
      items: currentPosts,
      totalCount: 1,
      hasNextPage: false,
      loading: false,
      loadingMore: false,
      error: null,
      loadMoreError: null,
      loadMoreStatus: 'idle',
      lastAppendedCount: 0,
      refetch,
      loadMore: vi.fn(),
    });

    renderFeed();

    // 1. Initial state: only post-other is visible
    expect(screen.getByText('Publicación de otro alumno')).toBeInTheDocument();
    expect(screen.queryByText('Mi publicación propia recién creada')).not.toBeInTheDocument();

    // 2. Create the post to exercise creation -> promotion flow
    fireEvent.change(screen.getByPlaceholderText('Titulo de tu consulta'), {
      target: { value: 'Mi publicación propia recién creada' },
    });
    fireEvent.change(screen.getByPlaceholderText('Que queres compartir con la comunidad?'), {
      target: { value: 'Contenido creado en vivo para prueba de ciclo completo' },
    });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '10' } });

    // Simulate Apollo returning both posts on refetch with post-other FIRST and post-mine SECOND
    currentPosts = [
      currentPosts[0], // post-other is index 0 in Apollo
      makePost({
        id: 'post-mine',
        title: 'Mi publicación propia recién creada',
        content: 'Contenido creado en vivo para prueba de ciclo completo',
        user: { id: 'user-1', firstName: 'Estu', lastName: 'Uno', role: 'Estudiante' },
      }),
    ];

    fireEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    await waitFor(() => expect(createInquiryMock).toHaveBeenCalledTimes(1));

    // 3. Post is promoted to the top despite being index 1 in Apollo's response
    await waitFor(() => {
      expect(screen.getByText('Mi publicación propia recién creada')).toBeInTheDocument();
    });
    const articlesBefore = screen.getAllByRole('article');
    expect(articlesBefore.length).toBe(2);
    // Verified: post-mine is at articles[0] (promoted), while post-other is at articles[1]
    expect(articlesBefore[0]).toHaveTextContent('Mi publicación propia recién creada');
    expect(articlesBefore[1]).toHaveTextContent('Publicación de otro alumno');

    // 4. Delete / toggle the newly promoted post with a delayed mutation
    let resolveToggleMutation;
    toggleInquiryStatusMock.mockImplementationOnce(() => new Promise((resolve) => {
      resolveToggleMutation = resolve;
    }));

    const menuBtn = screen.getAllByLabelText('Abrir acciones de publicacion')[0];
    fireEvent.click(menuBtn);

    const deleteBtn = screen.getByRole('button', { name: 'Eliminar' });
    fireEvent.click(deleteBtn);

    expect(toggleInquiryStatusMock).toHaveBeenCalledWith({
      variables: { inquiryId: 'post-mine' },
    });

    // While mutation is STILL pending and Apollo mock STILL holds both posts [post-other, post-mine]:
    // Because setPromotedPostIds purged post-mine immediately on click,
    // the display order drops promotion and reverts to Apollo's natural order: [post-other, post-mine]!
    await waitFor(() => {
      const articlesMid = screen.getAllByRole('article');
      expect(articlesMid.length).toBe(2);
      expect(articlesMid[0]).toHaveTextContent('Publicación de otro alumno');
      expect(articlesMid[1]).toHaveTextContent('Mi publicación propia recién creada');
    });

    // Server excludes post-mine on refetch and mutation finishes
    currentPosts = currentPosts.filter((p) => p.id !== 'post-mine');
    resolveToggleMutation({ data: { toggleInquiryStatus: { id: 'post-mine', isActive: false } } });

    // 5. After refetch completes, post-mine is completely removed from DOM without resurrecting
    await waitFor(() => {
      expect(screen.queryByText('Mi publicación propia recién creada')).not.toBeInTheDocument();
      expect(screen.getByText('Publicación de otro alumno')).toBeInTheDocument();
    });
    const articlesAfter = screen.getAllByRole('article');
    expect(articlesAfter.length).toBe(1);
    expect(articlesAfter[0]).toHaveTextContent('Publicación de otro alumno');
  });
});
