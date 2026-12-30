export interface TableListParams {
  page: number;
  perPage: number;
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  filters?: Record<string, string>;
}

/** Builds the backend query params shared by every table endpoint. */
export function toTableQueryParams({
  page,
  perPage,
  search,
  sortBy,
  sortDirection,
  filters,
}: TableListParams): Record<string, string | number> {
  return {
    page,
    per_page: perPage,
    ...(search ? { search } : {}),
    ...(sortBy ? { sort_by: sortBy, sort_direction: sortDirection ?? 'asc' } : {}),
    ...(filters ?? {}),
  };
}
