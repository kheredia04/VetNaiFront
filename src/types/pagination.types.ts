export interface PaginationState {
  page: number;
  perPage: number;
}

export const DEFAULT_PAGINATION: PaginationState = {
  page: 1,
  perPage: 15,
};