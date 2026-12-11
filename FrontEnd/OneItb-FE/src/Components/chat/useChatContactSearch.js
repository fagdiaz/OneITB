import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { SEARCH_CHAT_CONTACTS } from '../../data/graphql/chat';

const EMPTY_CONTACTS = [];

// Texto escrito -> espera una pausa breve y busca en el directorio -> estado de contactos
export const useChatContactSearch = (searchTerm, enabled) => {
  const searchInput = searchTerm.trim();
  const [debouncedInput, setDebouncedInput] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedInput(enabled ? searchInput : ''), 250);
    return () => clearTimeout(timer);
  }, [enabled, searchInput]);

  const isSearching = enabled && searchInput.length > 0;
  const isReady = isSearching && searchInput === debouncedInput;
  const { data, loading, error } = useQuery(SEARCH_CHAT_CONTACTS, {
    variables: { searchTerm: debouncedInput, first: 20 },
    skip: !isReady,
    fetchPolicy: 'cache-and-network',
  });

  return {
    searchInput,
    debouncedInput,
    contacts: isReady ? data?.searchChatContacts || EMPTY_CONTACTS : EMPTY_CONTACTS,
    loading: isSearching && (!isReady || loading),
    error: isReady ? error : undefined,
  };
};

// Conversaciones y coincidencias -> conserva orden y distingue contactos nuevos -> grupos de la lista
export const groupChatContacts = (activeContacts, searchInput, searchContacts) => {
  const activeIds = new Set(activeContacts.map((contact) => contact.userId));
  return {
    displayActive: (searchInput
      ? searchContacts.filter((contact) => activeIds.has(contact.userId) || contact.lastMessageAt)
      : [...activeContacts]
    ).sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0)),
    displayNew: searchInput
      ? searchContacts.filter((contact) => !activeIds.has(contact.userId) && !contact.lastMessageAt)
      : EMPTY_CONTACTS,
  };
};
