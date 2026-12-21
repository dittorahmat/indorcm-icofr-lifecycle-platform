import React from 'react';
import { useClientPagination, type UseClientPaginationResult } from './useClientPagination';
import { filterMatrixItems } from '@/pages/rcm/rcm-matrix-search';

export interface UseTabularListOptions<T> {
  /** External search term (owned by caller). Omit to let the hook own it. */
  searchTerm?: string;
  /** Field accessors for hook-owned filtering; requires hook-owned search. */
  searchFields?: Array<(item: T) => string | undefined>;
  initialPageSize?: number;
}

export interface TabularList<T> extends UseClientPaginationResult<T> {
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  filteredItems: T[];
}

/**
 * Tabular list module (ADR-0011): the single seam for search + Client Paging
 * Slice. Callers supply items (already server-filtered) and get back a
 * filtered, paginated slice whose page resets whenever the search term or
 * result count changes — no per-page re-wiring.
 */
export function useTabularList<T>(items: T[], options: UseTabularListOptions<T> = {}): TabularList<T> {
  const [internalTerm, setInternalTerm] = React.useState('');
  const searchTerm = options.searchTerm ?? internalTerm;
  const filteredItems = React.useMemo(
    () => (options.searchFields ? filterMatrixItems(items, searchTerm, options.searchFields) : items),
    [items, searchTerm, options.searchFields],
  );
  const pagination = useClientPagination(filteredItems, {
    initialPageSize: options.initialPageSize ?? 10,
    resetDeps: [searchTerm, filteredItems.length],
  });
  return {
    ...pagination,
    searchTerm,
    setSearchTerm: options.searchTerm !== undefined ? () => {} : setInternalTerm,
    filteredItems,
  };
}
