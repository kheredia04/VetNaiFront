import axios from 'axios';
import type { ApiErrorPayload } from '@/types/api.types';

/**
 * Normalized API error with the backend message, optional per-field
 * validation errors and the HTTP status code.
 */
export class ApiError extends Error {
  readonly fieldErrors?: Record<string, string[]>;
  readonly status?: number;

  constructor(
    message: string,
    options?: { fieldErrors?: Record<string, string[]>; status?: number },
  ) {
    super(message);
    this.name = 'ApiError';
    this.fieldErrors = options?.fieldErrors;
    this.status = options?.status;
  }
}

/**
 * Converts any thrown value (AxiosError, generic Error, unknown) into an
 * ApiError so features can render a consistent error message.
 */
export function getApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const payload = error.response?.data as ApiErrorPayload | undefined;
    if (payload?.message) {
      return new ApiError(payload.message, {
        fieldErrors: payload.errors,
        status: error.response?.status,
      });
    }
    return new ApiError(error.message, { status: error.response?.status });
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  return new ApiError('Unexpected error');
}