import { useCallback, useMemo, useState } from 'react';
import type { DataTableSort } from './types';

export interface DataTableQueryParams {
  page: number;
  per_page: number;
  search?: string;
  sort_by?: string;
  sort_direction?: 'asc' | 'desc';
  [key: string]: string | number | undefined;
}

interface UseDataTableStateOptions {
  initialSearch?: string;
  initialPerPage?: number;
  initialFilters?: Record<string, string>;
}

/**
 * Shared table state: page, page size, search, sorting and dynamic
 * filters. Any change to search, sorting, filters or page size resets
 * the current page to 1. `queryParams` is ready to spread into the
 * backend request.
 */
export function useDataTableState(options?: UseDataTableStateOptions) {
  const [page, setPageState] = useState(1);
  const [perPage, setPerPageState] = useState(options?.initialPerPage ?? 15);
  const [search, setSearchState] = useState(options?.initialSearch ?? '');
  const [sort, setSort] = useState<DataTableSort>({});
  const [filters, setFiltersState] = useState<Record<string, string>>(
    options?.initialFilters ?? {},
  );

  const setPage = useCallback((value: number) => setPageState(Math.max(1, value)), []);

  const setPerPage = useCallback((value: number) => {
    setPerPageState(value);
    setPageState(1);
  }, []);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPageState(1);
  }, []);

  const setFilter = useCallback((key: string, value: string | undefined) => {
    setFiltersState((previous) => {
      const next = { ...previous };
      if (value === undefined || value === '') {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
    setPageState(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFiltersState({});
    setPageState(1);
  }, []);

  const clearAll = useCallback(() => {
    setFiltersState({});
    setSearchState('');
    setPageState(1);
  }, []);

  const toggleSort = useCallback((sortKey: string) => {
    setSort((previous) => {
      if (previous.sortBy !== sortKey) {
        return { sortBy: sortKey, sortDirection: 'asc' };
      }
      if (previous.sortDirection === 'asc') {
        return { sortBy: sortKey, sortDirection: 'desc' };
      }
      return {};
    });
    setPageState(1);
  }, []);

  const queryParams = useMemo<DataTableQueryParams>(() => {
    const trimmed = search.trim();
    return {
      page,
      per_page: perPage,
      ...(trimmed ? { search: trimmed } : {}),
      ...(sort.sortBy ? { sort_by: sort.sortBy, sort_direction: sort.sortDirection } : {}),
      ...filters,
    };
  }, [page, perPage, search, sort, filters]);

  const activeFilterCount = Object.keys(filters).length;
  const hasActiveFilters = activeFilterCount > 0 || search.trim() !== '';

  return {
    page,
    perPage,
    search,
    sort,
    filters,
    queryParams,
    activeFilterCount,
    hasActiveFilters,
    setPage,
    setPerPage,
    setSearch,
    setFilter,
    clearFilters,
    clearAll,
    toggleSort,
  };
}

export type DataTableState = ReturnType<typeof useDataTableState>;
