import { NetworkStatus, useQuery } from '@apollo/client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GET_INQUIRIES_PAGE } from '../data/graphql/queries/inquiries';

// values -> convierte, filtra y ordena enteros positivos sin duplicados -> lista o null
const normalizeIds = (values) => {
  if (!Array.isArray(values) || values.length === 0) return null;
  const normalized = [...new Set(values.map(Number).filter((value) => Number.isInteger(value) && value > 0))]
    .sort((left, right) => left - right);
  return normalized.length > 0 ? normalized : null;
};

// value -> convierte a número y exige un entero positivo -> ID o null
const normalizeOptionalId = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const numeric = Number(value);
  return Number.isInteger(numeric) && numeric > 0 ? numeric : null;
};

// previous e incoming -> conserva previous sin página o anexa objetos con id nuevo -> consulta
export const mergeInquiryPages = (previous, incoming) => {
  if (!incoming?.inquiriesPage) return previous;

  const existingItems = previous?.inquiriesPage?.items ?? [];
  const incomingItems = incoming.inquiriesPage.items ?? [];
  const existingIds = new Set(existingItems.map((item) => item.id));
  // incomingItems -> descarta IDs ausentes o ya vistos y registra los nuevos -> uniqueIncoming
  const uniqueIncoming = incomingItems.filter((item) => {
    if (!item?.id || existingIds.has(item.id)) return false;
    existingIds.add(item.id);
    return true;
  });

  return {
    ...previous,
    inquiriesPage: {
      ...incoming.inquiriesPage,
      items: [...existingItems, ...uniqueIncoming],
    },
  };
};

// Filtros y pageSize -> normaliza filtros y coordina consulta y paginación -> estado de consultas
export const useInquiryPage = ({
  pageSize = 10,
  searchTerm = null,
  careerId = null,
  careerIds = null,
  subjectIds = null,
  inquiryId = null,
  authorId = null,
  withAppeals = false,
  skip = false,
} = {}) => {
  const normalizedFilters = {
    searchTerm: searchTerm?.trim() || null,
    careerId: normalizeOptionalId(careerId),
    careerIds: normalizeIds(careerIds),
    subjectIds: normalizeIds(subjectIds),
    inquiryId: inquiryId || null,
    authorId: authorId || null,
    ...(withAppeals && { withAppeals: true }),
  };
  const filterKey = JSON.stringify(normalizedFilters);
  // The serialized key keeps semantically identical array filters referentially stable.
  const variables = useMemo(() => ({
    ...normalizedFilters,
    first: pageSize,
    after: null,
  }), [filterKey, pageSize]);
  const query = useQuery(GET_INQUIRIES_PAGE, {
    variables,
    skip,
    fetchPolicy: 'cache-and-network',
    notifyOnNetworkStatusChange: true,
  });
  const page = query.data?.inquiriesPage;
  const apolloLoadingMore = query.networkStatus === NetworkStatus.fetchMore;
  const mountedRef = useRef(true);
  const currentFilterRef = useRef(filterKey);
  const inFlightTokenRef = useRef(null);
  const generationRef = useRef(0);
  const [loadMoreState, setLoadMoreState] = useState({
    status: 'idle',
    error: null,
    appendedCount: 0,
  });

  // Ciclo de vida del hook -> marca montaje y desmontaje -> mountedRef
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // filterKey -> actualiza el filtro e invalida la paginación en curso -> refs y loadMoreState
  useEffect(() => {
    currentFilterRef.current = filterKey;
    inFlightTokenRef.current = null;
    generationRef.current += 1;
    setLoadMoreState({ status: 'idle', error: null, appendedCount: 0 });
  }, [filterKey]);

  // page e inFlightTokenRef -> exige página siguiente, cursor y ausencia de token -> fetchMore
  const loadMore = useCallback(async () => {
    const requestFilterKey = filterKey;
    const requestGeneration = generationRef.current;
    if (inFlightTokenRef.current) {
      return { status: 'busy', appendedCount: 0 };
    }
    if (!page?.hasNextPage || !page.nextCursor) {
      if (mountedRef.current && currentFilterRef.current === requestFilterKey && generationRef.current === requestGeneration) {
        setLoadMoreState({ status: 'end', error: null, appendedCount: 0 });
      }
      return { status: 'end', appendedCount: 0 };
    }

    const requestToken = Symbol('loadMoreToken');
    inFlightTokenRef.current = requestToken;
    setLoadMoreState((current) => ({ ...current, status: 'loading', error: null }));
    const existingIds = new Set((page.items ?? []).map((item) => item.id));

    try {
      const result = await query.fetchMore({
        variables: { ...variables, after: page.nextCursor },
        context: { queryDeduplication: false },
        // fetchMoreResult -> fusiona si sigue montado y coinciden filtro y generación -> inquiriesPage
        updateQuery: (previous, { fetchMoreResult }) => {
          if (
            !mountedRef.current ||
            currentFilterRef.current !== requestFilterKey ||
            generationRef.current !== requestGeneration
          ) {
            return previous;
          }
          return mergeInquiryPages(previous, fetchMoreResult);
        },
      });
      if (currentFilterRef.current !== requestFilterKey || generationRef.current !== requestGeneration) {
        return { status: 'stale', appendedCount: 0 };
      }

      const incomingPage = result?.data?.inquiriesPage;
      if (!incomingPage) {
        throw new Error('La pagina siguiente no devolvio un resultado valido.');
      }
      const appendedCount = (incomingPage.items ?? [])
        .filter((item) => item?.id && !existingIds.has(item.id)).length;
      const status = incomingPage.hasNextPage && appendedCount > 0 ? 'appended' : 'end';

      if (mountedRef.current && generationRef.current === requestGeneration) {
        setLoadMoreState({ status, error: null, appendedCount });
      }
      return { status, appendedCount };
    } catch (error) {
      if (currentFilterRef.current !== requestFilterKey || generationRef.current !== requestGeneration) {
        return { status: 'stale', appendedCount: 0 };
      }
      if (mountedRef.current && generationRef.current === requestGeneration) {
        setLoadMoreState({ status: 'error', error, appendedCount: 0 });
      }
      return { status: 'error', error, appendedCount: 0 };
    } finally {
      if (inFlightTokenRef.current === requestToken) {
        inFlightTokenRef.current = null;
      }
    }
  }, [filterKey, page?.hasNextPage, page?.items, page?.nextCursor, query.fetchMore, variables]);

  // refetchVariables -> invalida la paginación y reinicia su estado si está montado -> query.refetch
  const refetch = useCallback(async (refetchVariables) => {
    inFlightTokenRef.current = null;
    generationRef.current += 1;
    if (mountedRef.current) {
      setLoadMoreState({ status: 'idle', error: null, appendedCount: 0 });
    }
    return query.refetch(refetchVariables);
  }, [query.refetch]);

  return {
    ...query,
    refetch,
    items: page?.items ?? [],
    totalCount: page?.totalCount ?? 0,
    hasNextPage: Boolean(page?.hasNextPage),
    nextCursor: page?.nextCursor ?? '',
    loadingMore: apolloLoadingMore || loadMoreState.status === 'loading',
    loadMoreStatus: loadMoreState.status,
    loadMoreError: loadMoreState.error,
    lastAppendedCount: loadMoreState.appendedCount,
    loadMore,
  };
};
