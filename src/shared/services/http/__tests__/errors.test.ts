import { AxiosError } from 'axios';

import { ApiError, isRetryableError, toApiError } from '@/shared/services/http';

function axiosErrorWithStatus(status: number): AxiosError {
  const error = new AxiosError(`Request failed with status code ${status}`);
  error.response = { status } as AxiosError['response'];
  return error;
}

describe('toApiError', () => {
  it.each([
    ['ECONNABORTED', 'TIMEOUT'],
    ['ETIMEDOUT', 'TIMEOUT'],
    ['ERR_NETWORK', 'NETWORK'],
    ['ERR_CANCELED', 'CANCELED'],
  ] as const)('maps axios code %s to %s', (axiosCode, expected) => {
    const error = new AxiosError('boom', axiosCode);

    expect(toApiError(error).code).toBe(expected);
  });

  it('maps HTTP 404 to NOT_FOUND with status preserved', () => {
    const apiError = toApiError(axiosErrorWithStatus(404));

    expect(apiError.code).toBe('NOT_FOUND');
    expect(apiError.status).toBe(404);
  });

  it('maps HTTP 5xx to SERVER', () => {
    expect(toApiError(axiosErrorWithStatus(503)).code).toBe('SERVER');
  });

  it('wraps non-axios values as UNKNOWN and preserves the cause', () => {
    const cause = new Error('kaboom');
    const apiError = toApiError(cause);

    expect(apiError.code).toBe('UNKNOWN');
    expect(apiError.cause).toBe(cause);
  });

  it('passes existing ApiErrors through untouched', () => {
    const original = new ApiError('SERVER', { status: 500 });

    expect(toApiError(original)).toBe(original);
  });

  it('produces user-presentable messages', () => {
    expect(toApiError(new AxiosError('boom', 'ERR_NETWORK')).message).toMatch(/offline/i);
  });
});

describe('isRetryableError', () => {
  it.each([
    ['NETWORK', true],
    ['TIMEOUT', true],
    ['SERVER', true],
    ['NOT_FOUND', false],
    ['CANCELED', false],
    ['UNKNOWN', false],
  ] as const)('%s → retryable: %s', (code, expected) => {
    expect(isRetryableError(new ApiError(code))).toBe(expected);
  });

  it('is false for non-ApiError values', () => {
    expect(isRetryableError(new Error('plain'))).toBe(false);
  });
});
