import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDataTableState } from './useDataTableState';

describe('useDataTableState', () => {
  it('builds backend query params from page, search, sort and filters', () => {
    const { result } = renderHook(() => useDataTableState());

    act(() => result.current.setSearch('max'));
    act(() => result.current.setFilter('species_id', '1'));
    act(() => result.current.toggleSort('name'));

    expect(result.current.queryParams).toEqual({
      page: 1,
      per_page: 15,
      search: 'max',
      species_id: '1',
      sort_by: 'name',
      sort_direction: 'asc',
    });
  });

  it('cycles sorting none -> asc -> desc -> none', () => {
    const { result } = renderHook(() => useDataTableState());

    act(() => result.current.toggleSort('created_at'));
    expect(result.current.sort).toEqual({ sortBy: 'created_at', sortDirection: 'asc' });

    act(() => result.current.toggleSort('created_at'));
    expect(result.current.sort).toEqual({ sortBy: 'created_at', sortDirection: 'desc' });

    act(() => result.current.toggleSort('created_at'));
    expect(result.current.sort).toEqual({});
  });

  it('resets the page when search, filter or page size change', () => {
    const { result } = renderHook(() => useDataTableState());

    act(() => result.current.setPage(4));
    act(() => result.current.setSearch('luna'));
    expect(result.current.page).toBe(1);

    act(() => result.current.setPage(3));
    act(() => result.current.setFilter('sex', 'female'));
    expect(result.current.page).toBe(1);

    act(() => result.current.setPage(3));
    act(() => result.current.setPerPage(50));
    expect(result.current.page).toBe(1);
    expect(result.current.perPage).toBe(50);

    act(() => result.current.clearFilters());
    expect(result.current.filters).toEqual({});
  });

  it('removes a filter when its value is empty', () => {
    const { result } = renderHook(() => useDataTableState());

    act(() => result.current.setFilter('sex', 'male'));
    expect(result.current.filters).toEqual({ sex: 'male' });

    act(() => result.current.setFilter('sex', ''));
    expect(result.current.filters).toEqual({});
  });
});
