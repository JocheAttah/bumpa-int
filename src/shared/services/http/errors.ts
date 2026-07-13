import { isAxiosError } from 'axios';

export type ApiErrorCode =
  'NETWORK' | 'TIMEOUT' | 'NOT_FOUND' | 'PAYMENT_DECLINED' | 'SERVER' | 'CANCELED' | 'UNKNOWN';

const USER_MESSAGES: Record<ApiErrorCode, string> = {
  NETWORK: 'You appear to be offline. Check your connection and try again.',
  TIMEOUT: 'The request took too long. Please try again.',
  NOT_FOUND: 'We couldn’t find what you were looking for.',
  PAYMENT_DECLINED: 'Your card was declined. Please check the details or try a different card.',
  SERVER: 'Something went wrong on our side. Please try again.',
  CANCELED: 'The request was canceled.',
  UNKNOWN: 'Something unexpected went wrong. Please try again.',
};

/**
 * The one error shape the UI ever sees. `message` is user-presentable;
 * the original error is preserved on `cause` for logging.
 */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;

  constructor(code: ApiErrorCode, options?: { status?: number; cause?: unknown }) {
    super(USER_MESSAGES[code], { cause: options?.cause });
    this.name = 'ApiError';
    this.code = code;
    this.status = options?.status;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError('TIMEOUT', { cause: error });
    }
    if (error.code === 'ERR_CANCELED') {
      return new ApiError('CANCELED', { cause: error });
    }
    if (error.code === 'ERR_NETWORK') {
      return new ApiError('NETWORK', { cause: error });
    }
    if (status === 404) {
      return new ApiError('NOT_FOUND', { status, cause: error });
    }
    if (status === 402) {
      return new ApiError('PAYMENT_DECLINED', { status, cause: error });
    }
    if (status !== undefined && status >= 500) {
      return new ApiError('SERVER', { status, cause: error });
    }
    return new ApiError('UNKNOWN', { status, cause: error });
  }

  return new ApiError('UNKNOWN', { cause: error });
}

/** Retry transient failures; never retry 404s or cancellations. */
export function isRetryableError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.code === 'NETWORK' || error.code === 'TIMEOUT' || error.code === 'SERVER')
  );
}
