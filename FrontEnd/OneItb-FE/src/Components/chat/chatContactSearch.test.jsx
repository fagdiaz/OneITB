import React from 'react';
import { ApolloClient, ApolloLink, ApolloProvider, InMemoryCache, Observable } from '@apollo/client';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { ChatAvatar } from './ChatAvatar';
import { MiniChatWidget } from './MiniChatWidget';
import { PrivateChat } from './PrivateChat';

vi.mock('../../hooks/useAuth', () => ({
  default: () => ({ auth: { id: 'viewer' } }),
}));
vi.mock('./useChatSubscription', () => ({
  useChatSubscription: () => ({ socketStatus: 'connected' }),
}));

const avatarUrl = '/uploads/chat-avatar.png';
const existing = {
  __typename: 'MessagingContact', userId: 'existing', firstName: 'Ana', lastName: 'Ruiz',
  avatarUrl, role: 'Estudiante', lastMessageAt: '2026-12-10T12:00:00Z',
  lastMessageContent: 'Hola', unreadCount: 1,
};
const student = {
  ...existing, userId: 'new', firstName: 'Lucía', lastName: 'Ramos',
  lastMessageAt: null, lastMessageContent: '',
};
const pageInfo = { __typename: 'PageInfo', hasNextPage: false, endCursor: null };
const asUser = ({ userId, firstName, lastName, avatarUrl: url, role }) => ({
  __typename: 'User', id: userId, firstName, lastName, avatarUrl: url, role,
});

function LocationPath() {
  return <output aria-label="Ruta actual">{useLocation().pathname}</output>;
}

it.each([
  [PrivateChat, 'Buscar usuarios o mensajes', false],
  [MiniChatWidget, 'Buscar usuarios', true],
])('searches the remote student directory and opens an accessible profile link from %s',
  async (Surface, label, isWidget) => {
    const search = vi.fn(() => ({ searchChatContacts: [student] }));
    const client = new ApolloClient({
      cache: new InMemoryCache(),
      link: new ApolloLink(({ operationName, variables }) => new Observable((observer) => {
        const fixtures = {
          MessagingContacts: () => ({ messagingContacts: { nodes: [existing], pageInfo } }),
          ActiveConversations: () => ({
            activeConversations: { nodes: [{
              contact: asUser(existing), lastMessage: 'Hola', lastMessageAt: existing.lastMessageAt, unreadCount: 0,
            }], pageInfo },
          }),
          Conversation: () => ({ conversation: {
            nodes: variables.otherUserId === existing.userId ? [{
              __typename: 'Message', id: 'first-message', senderId: existing.userId, receiverId: 'viewer',
              content: 'Mensaje de Ana', sentAt: existing.lastMessageAt, isRead: true, attachments: [],
              sender: asUser(existing), receiver: null,
            }] : [],
            pageInfo,
          } }),
          MessagingPeer: () => ({ messagingPeer: asUser(variables.id === student.userId ? student : existing) }),
          UnreadMessagesCount: () => ({ unreadMessagesCount: 1 }),
          SearchChatContacts: () => search(variables),
          SearchMyMessages: () => ({ searchMyMessages: { nodes: [], pageInfo } }),
        };
        observer.next({ data: fixtures[operationName]() });
        observer.complete();
      })),
    });
    const previousScroll = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = vi.fn();
    try {
      render(<ApolloProvider client={client}>
        <MemoryRouter>
          <Surface />
          <LocationPath />
        </MemoryRouter>
      </ApolloProvider>);

      if (isWidget) {
        const toggle = await screen.findByRole('button', { name: 'Abrir chat, 1 mensajes sin leer' });
        expect(within(toggle).queryByRole('img')).toBeNull();
        expect(toggle.querySelector('.fa-comment-dots')).not.toBeNull();
        expect(toggle).toHaveTextContent('1');
        fireEvent.click(toggle);
      }
      const contactRow = await screen.findByRole('button', { name: /Ana Ruiz/ });
      const contactAvatar = within(contactRow).getByRole('img', { name: 'Avatar de Ana Ruiz' });
      const contrast = ['bg-blue-700', 'text-white', 'dark:bg-blue-950', 'dark:text-blue-100'];
      fireEvent.error(contactAvatar.querySelector('img'));
      expect(contactAvatar.querySelector('img')).toBeNull();
      expect(within(contactAvatar).getByText('AR')).toHaveClass(...contrast);
      fireEvent.click(contactRow);
      const oldLink = await screen.findByRole('link', { name: 'Ver perfil de Ana Ruiz' });
      const oldAvatar = oldLink.querySelector('img');
      fireEvent.error(oldAvatar);
      expect(oldLink).toHaveTextContent('AR');
      expect(oldLink.querySelector('img')).toBeNull();
      expect(within(oldLink).getByText('AR')).toHaveClass(...contrast);
      const bubble = await screen.findByText('Mensaje de Ana');
      const bubbleAvatar = within(bubble.parentElement.parentElement).getByRole('img', { name: 'Avatar de Ana Ruiz' });
      fireEvent.error(bubbleAvatar.querySelector('img'));
      expect(bubbleAvatar.querySelector('img')).toBeNull();
      expect(within(bubbleAvatar).getByText('AR')).toHaveClass(...contrast);

      const input = screen.getByRole('textbox', { name: label });
      fireEvent.change(input, { target: { value: 'Luc' } });
      fireEvent.change(input, { target: { value: 'Lucía Ramos' } });
      expect(search).not.toHaveBeenCalled();
      expect(screen.getByText('Buscando usuarios...')).toBeInTheDocument();
      expect(screen.queryByText('No se encontraron usuarios.')).not.toBeInTheDocument();
      fireEvent.click(await screen.findByRole('button', { name: /Lucía Ramos/ }));
      expect(search).toHaveBeenCalledExactlyOnceWith({ searchTerm: 'Lucía Ramos', first: 20 });

      const link = await screen.findByRole('link', { name: 'Ver perfil de Lucía Ramos' });
      expect(link).toHaveAttribute('href', '/profile/new');
      link.focus();
      expect(link).toHaveFocus();
      expect(link.querySelector('img')).toHaveAttribute('src', oldAvatar.getAttribute('src'));
      expect(screen.getByRole('button', { name: /Ana Ruiz/ })).toBeInTheDocument();
      fireEvent.click(link);
      expect(screen.getByLabelText('Ruta actual')).toHaveTextContent('/profile/new');
      if (isWidget) {
        expect(screen.getByRole('button', { name: /^Abrir chat/ })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'Ver perfil de Lucía Ramos' })).not.toBeInTheDocument();
      }
    } finally {
      HTMLElement.prototype.scrollIntoView = previousScroll;
    }
  });

it('retries a failed avatar for a changed URL and uses initials for invalid URLs', () => {
  const { rerender } = render(<ChatAvatar person={existing} />);
  const avatar = () => screen.getByRole('img', { name: 'Avatar de Ana Ruiz' });
  fireEvent.error(avatar().querySelector('img'));
  expect(avatar().querySelector('img')).toBeNull();

  rerender(<ChatAvatar person={{ ...existing, avatarUrl: '/uploads/new.png' }} />);
  const replacement = avatar().querySelector('img');
  expect(replacement).toHaveAttribute('src', expect.stringContaining('/uploads/new.png'));
  fireEvent.load(replacement);
  expect(replacement).not.toHaveClass('opacity-0');

  rerender(<ChatAvatar person={{ ...existing, avatarUrl: 'data:text/plain,invalid' }} />);
  expect(avatar().querySelector('img')).toBeNull();
  expect(within(avatar()).getByText('AR')).not.toHaveClass('invisible');
});
