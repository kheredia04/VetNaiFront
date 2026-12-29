/**
 * Standard envelope returned by the Laravel backend (ApiResponser trait).
 * The HTTP client unwraps one level (response.data) so features receive
 * this envelope and type it themselves.
 */
export interface ApiEnvelope<T> {
  data?: T;
  message?: string;
  status?: boolean;
  code?: number;
}

/**
 * Paginated resource payload (showAll with pagination, e.g. GET /pets).
 * ApiResourceCollection emits the raw LengthAwarePaginator array, so
 * the page counters live at the root (verified in the backend).
 */
export interface PaginatedData<TItem> {
  data: TItem[];
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  links?: Record<string, string | null>;
  /** Kept for compatibility; the backend does not emit a meta key. */
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

/**
 * Error payload as returned by the backend (422 validation, 500, etc.).
 */
export interface ApiErrorPayload {
  message: string;
  errors?: Record<string, string[]>;
}