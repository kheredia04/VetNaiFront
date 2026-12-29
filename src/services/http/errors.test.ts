import { describe, expect, it } from 'vitest';
import { ApiError, getApiError, TIMEOUT_ERROR_MESSAGE } from './errors';

function axiosLikeError(
  message: string,
  overrides: Record<string, unknown> = {},
): unknown {
  return Object.assign(new Error(message), {
    isAxiosError: true,
    name: 'AxiosError',
    ...overrides,
  });
}

describe('getApiError', () => {
  it('maps a request timeout (ECONNABORTED) to a friendly message', () => {
    const error = axiosLikeError('timeout of 15000ms exceeded', {
      code: 'ECONNABORTED',
    });

    const apiError = getApiError(error);

    expect(apiError).toBeInstanceOf(ApiError);
    expect(apiError.message).toBe(TIMEOUT_ERROR_MESSAGE);
    expect(apiError.status).toBeUndefined();
  });

  it('maps an ETIMEDOUT error to a friendly message', () => {
    const error = axiosLikeError('connect ETIMEDOUT', { code: 'ETIMEDOUT' });

    expect(getApiError(error).message).toBe(TIMEOUT_ERROR_MESSAGE);
  });

  it('keeps the backend message when a response is present', () => {
    const error = axiosLikeError('Request failed with status code 422', {
      code: 'ERR_BAD_REQUEST',
      response: {
        status: 422,
        data: {
          message: 'Some fields are invalid. Please review your input.',
          errors: { diagnosis: ['The diagnosis field must not be greater than 255 characters.'] },
        },
      },
    });

    const apiError = getApiError(error);

    expect(apiError.message).toBe('Some fields are invalid. Please review your input.');
    expect(apiError.status).toBe(422);
    expect(apiError.fieldErrors).toEqual({
      diagnosis: ['The diagnosis field must not be greater than 255 characters.'],
    });
  });

  it('keeps generic Error messages', () => {
    expect(getApiError(new Error('boom')).message).toBe('boom');
  });

  it('falls back to a generic message for unknown values', () => {
    expect(getApiError('nope').message).toBe('Unexpected error');
  });
});
