import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { useQueryMock } = vi.hoisted(() => ({ useQueryMock: vi.fn() }));

vi.mock('@apollo/client', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useQuery: (...args) => useQueryMock(...args),
  };
});

import { mergeInquiryPages, useInquiryPage } from './useInquiryPage';

const page = (overrides = {}) => ({
  items: [{ id: '1' }],
  totalCount: 2,
  hasNextPage: true,
  nextCursor: 'page-2',
  ...overrides,
});

const queryResult = (inquiryPage, fetchMore = vi.fn()) => ({
  data: { inquiriesPage: inquiryPage },
  loading: false,
  error: undefined,
  networkStatus: 7,
  fetchMore,
  refetch: vi.fn(),
});

describe('mergeInquiryPages', () => {
  it('appends a bounded page without duplicating normalized entities', () => {
    const previous = { inquiriesPage: page({ items: [{ id: '1' }, { id: '2' }] }) };
    const incoming = {
      inquiriesPage: page({
        items: [{ id: '2' }, { id: '3' }, { id: '3' }],
        totalCount: 3,
        hasNextPage: false,
        nextCursor: '',
      }),
    };

    const merged = mergeInquiryPages(previous, incoming);

    expect(merged.inquiriesPage.items.map((item) => item.id)).toEqual(['1', '2', '3']);
    expect(merged.inquiriesPage.hasNextPage).toBe(false);
    expect(merged.inquiriesPage.nextCursor).toBe('');
  });
});

describe('useInquiryPage', () => {
  beforeEach(() => useQueryMock.mockReset());

  it('reports an explicit terminal result without issuing a request', async () => {
    const fetchMore = vi.fn();
    useQueryMock.mockReturnValue(queryResult(page({ hasNextPage: false, nextCursor: '' }), fetchMore));
    const { result } = renderHook(() => useInquiryPage());

    let outcome;
    await act(async () => {
      outcome = await result.current.loadMore();
    });

    expect(outcome).toEqual(expect.objectContaining({ status: 'end', appendedCount: 0 }));
    expect(fetchMore).not.toHaveBeenCalled();
    expect(result.current.loadMoreStatus).toBe('end');
  });

  it('keeps observable state updates enabled under React Strict Mode', async () => {
    useQueryMock.mockReturnValue(queryResult(page({ hasNextPage: false, nextCursor: '' })));
    const wrapper = ({ children }) => React.createElement(React.StrictMode, null, children);
    const { result } = renderHook(() => useInquiryPage(), { wrapper });

    await act(async () => {
      await result.current.loadMore();
    });

    expect(result.current.loadMoreStatus).toBe('end');
  });

  it('blocks a concurrent click and reports the appended terminal page', async () => {
    let resolveFetch;
    const fetchMore = vi.fn(() => new Promise((resolve) => { resolveFetch = resolve; }));
    useQueryMock.mockReturnValue(queryResult(page(), fetchMore));
    const { result } = renderHook(() => useInquiryPage({ careerIds: [1] }));

    let firstRequest;
    act(() => {
      firstRequest = result.current.loadMore();
    });
    const concurrent = await result.current.loadMore();

    expect(concurrent.status).toBe('busy');
    expect(fetchMore).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveFetch({
        data: {
          inquiriesPage: page({
            items: [{ id: '2' }],
            hasNextPage: false,
            nextCursor: '',
          }),
        },
      });
      await firstRequest;
    });

    expect(result.current.loadMoreStatus).toBe('end');
    expect(result.current.lastAppendedCount).toBe(1);
  });

  it('preserves current items and exposes a recoverable next-page error', async () => {
    const fetchMore = vi.fn().mockRejectedValue(new Error('transport detail'));
    useQueryMock.mockReturnValue(queryResult(page(), fetchMore));
    const { result } = renderHook(() => useInquiryPage());

    let outcome;
    await act(async () => {
      outcome = await result.current.loadMore();
    });

    expect(outcome.status).toBe('error');
    expect(result.current.items.map((item) => item.id)).toEqual(['1']);
    expect(result.current.loadMoreError).toBeTruthy();
    expect(result.current.loadMoreStatus).toBe('error');
  });

  it('uses the current filter and cursor after a career change', async () => {
    const firstFetch = vi.fn();
    const secondFetch = vi.fn().mockResolvedValue({
      data: { inquiriesPage: page({ items: [{ id: '22' }], hasNextPage: false, nextCursor: '' }) },
    });
    useQueryMock.mockImplementation((_query, options) => {
      const careerId = options?.variables?.careerIds?.[0];
      return careerId === 2
        ? queryResult(page({ items: [{ id: '21' }], nextCursor: 'career-2' }), secondFetch)
        : queryResult(page({ nextCursor: 'career-1' }), firstFetch);
    });
    const { result, rerender } = renderHook(
      ({ careerIds }) => useInquiryPage({ careerIds }),
      { initialProps: { careerIds: [1] } },
    );

    rerender({ careerIds: [2] });
    await act(async () => {
      await result.current.loadMore();
    });

    expect(firstFetch).not.toHaveBeenCalled();
    expect(secondFetch).toHaveBeenCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ careerIds: [2], after: 'career-2' }),
    }));
  });

  it('resets terminal loadMoreStatus upon refetch, restoring pagination viability', async () => {
    const fetchMore = vi.fn();
    const queryRefetch = vi.fn().mockResolvedValue({
      data: { inquiriesPage: page({ items: [{ id: '1' }, { id: '2' }], hasNextPage: true, nextCursor: 'page-3' }) },
    });
    useQueryMock.mockReturnValue({
      ...queryResult(page({ hasNextPage: false, nextCursor: '' }), fetchMore),
      refetch: queryRefetch,
    });

    const { result } = renderHook(() => useInquiryPage());

    // Reach terminal end
    await act(async () => {
      await result.current.loadMore();
    });
    expect(result.current.loadMoreStatus).toBe('end');

    // Trigger refetch
    await act(async () => {
      await result.current.refetch();
    });

    expect(queryRefetch).toHaveBeenCalledTimes(1);
    expect(result.current.loadMoreStatus).toBe('idle');
  });

  it('discards an in-flight loadMore from a previous generation when refetch is called', async () => {
    let resolveDelayedFetch;
    const fetchMore = vi.fn(() => new Promise((resolve) => { resolveDelayedFetch = resolve; }));
    const queryRefetch = vi.fn().mockResolvedValue({
      data: { inquiriesPage: page({ items: [{ id: '10' }], hasNextPage: true, nextCursor: 'fresh' }) },
    });

    useQueryMock.mockReturnValue({
      ...queryResult(page({ hasNextPage: true, nextCursor: 'page-2' }), fetchMore),
      refetch: queryRefetch,
    });

    const { result } = renderHook(() => useInquiryPage());

    let inFlightLoadMorePromise;
    act(() => {
      inFlightLoadMorePromise = result.current.loadMore();
    });
    expect(result.current.loadMoreStatus).toBe('loading');

    // Refetch is invoked before loadMore completes
    await act(async () => {
      await result.current.refetch();
    });
    expect(result.current.loadMoreStatus).toBe('idle');

    // Now the delayed loadMore resolves from the stale generation
    let staleOutcome;
    await act(async () => {
      resolveDelayedFetch({
        data: {
          inquiriesPage: page({ items: [{ id: '99' }], hasNextPage: false, nextCursor: '' }),
        },
      });
      staleOutcome = await inFlightLoadMorePromise;
    });

    expect(staleOutcome.status).toBe('stale');
    // loadMoreStatus remains 'idle' from refetch, NOT overwritten with 'end'
    expect(result.current.loadMoreStatus).toBe('idle');
  });

  it('EST-02/R2-A: provides Apollo-compatible updateQuery callback merging { fetchMoreResult } and guarding stale generation', async () => {
    let capturedOptions;
    const fetchMore = vi.fn().mockImplementation((options) => {
      capturedOptions = options;
      return Promise.resolve({
        data: {
          inquiriesPage: page({ items: [{ id: '2' }], hasNextPage: false, nextCursor: '' }),
        },
      });
    });

    const queryRefetch = vi.fn().mockResolvedValue({
      data: { inquiriesPage: page({ items: [{ id: '1-fresh' }] }) },
    });

    useQueryMock.mockReturnValue({
      ...queryResult(page({ items: [{ id: '1' }] }), fetchMore),
      refetch: queryRefetch,
    });
    const { result } = renderHook(() => useInquiryPage());

    await act(async () => {
      await result.current.loadMore();
    });

    expect(capturedOptions).toBeDefined();
    expect(capturedOptions.context).toEqual({ queryDeduplication: false });
    expect(typeof capturedOptions.updateQuery).toBe('function');

    const previousData = { inquiriesPage: page({ items: [{ id: '1' }] }) };
    const fetchMoreResult = { inquiriesPage: page({ items: [{ id: '2' }] }) };

    // 1. In-generation: Standard Apollo Client fetchMore call signature merges incoming items
    const merged = capturedOptions.updateQuery(previousData, { fetchMoreResult });
    expect(merged.inquiriesPage.items.map((i) => i.id)).toEqual(['1', '2']);

    // 2. Out-of-generation: refetch occurs, incrementing generationRef
    await act(async () => {
      await result.current.refetch();
    });

    // 3. Stale updateQuery callback from previous generation is invoked -> returns previousData untouched!
    const rejectedStale = capturedOptions.updateQuery(previousData, { fetchMoreResult });
    expect(rejectedStale).toBe(previousData);
  });

  it('EST-02/R2-B: prevents delayed request A from prematurely releasing request B concurrency lock after refetch', async () => {
    let resolveRequestA;
    let resolveRequestB;
    const fetchMore = vi.fn()
      .mockImplementationOnce(() => new Promise((resolve) => { resolveRequestA = resolve; }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveRequestB = resolve; }));

    useQueryMock.mockReturnValue({
      ...queryResult(page({ items: [{ id: '1' }], hasNextPage: true, nextCursor: 'c1' }), fetchMore),
      refetch: vi.fn().mockResolvedValue({ data: { inquiriesPage: page() } }),
    });

    const { result } = renderHook(() => useInquiryPage());

    // 1. Start Request A
    let promiseA;
    act(() => {
      promiseA = result.current.loadMore();
    });

    // 2. Refetch happens, invalidating request A's generation and clearing lock
    await act(async () => {
      await result.current.refetch();
    });

    // 3. Start Request B
    let promiseB;
    act(() => {
      promiseB = result.current.loadMore();
    });

    // 4. Request A finally finishes in the background
    await act(async () => {
      resolveRequestA({
        data: { inquiriesPage: page({ items: [{ id: 'stale' }], hasNextPage: false, nextCursor: '' }) },
      });
      await promiseA;
    });

    // 5. While Request B is still in flight, a third concurrent request C MUST be rejected as busy!
    let concurrentC;
    await act(async () => {
      concurrentC = await result.current.loadMore();
    });
    expect(concurrentC.status).toBe('busy');

    // 6. Request B completes and cleanly releases lock
    await act(async () => {
      resolveRequestB({
        data: { inquiriesPage: page({ items: [{ id: '2' }], hasNextPage: false, nextCursor: '' }) },
      });
      await promiseB;
    });

    expect(result.current.loadMoreStatus).toBe('end');
  });
});
