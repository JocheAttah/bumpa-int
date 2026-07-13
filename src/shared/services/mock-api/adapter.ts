import {
  AxiosError,
  AxiosHeaders,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';

import { getMockApiConfig } from './config';
import { handleRequest } from './handlers';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeParams(params: unknown): Record<string, string> {
  if (!params || typeof params !== 'object') return {};
  return Object.fromEntries(
    Object.entries(params as Record<string, unknown>)
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => [key, String(value)]),
  );
}

/**
 * Custom axios adapter that plays the backend. The rest of the app performs
 * real HTTP semantics (URLs, query params, status codes, rejected promises on
 * 4xx/5xx), so swapping in a live API later means deleting one `adapter` line
 * in the client — no app code changes.
 */
export async function mockApiAdapter(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  const { failureRate, latencyMs } = getMockApiConfig();
  const latency = latencyMs.min + Math.random() * Math.max(0, latencyMs.max - latencyMs.min);
  if (latency > 0) await sleep(latency);

  if (config.signal?.aborted) {
    throw new AxiosError('Request canceled', AxiosError.ERR_CANCELED, config);
  }

  if (Math.random() < failureRate) {
    throw new AxiosError('Simulated network failure', AxiosError.ERR_NETWORK, config);
  }

  const method = (config.method ?? 'get').toUpperCase();
  const path = (config.url ?? '/').split('?')[0] ?? '/';
  // axios serializes JSON bodies to a string before the adapter runs
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
  const { status, data } = handleRequest(method, path, normalizeParams(config.params), body);

  const response: AxiosResponse = {
    data,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: {},
    config: { ...config, headers: config.headers ?? new AxiosHeaders() },
  };

  if (status >= 400) {
    throw new AxiosError(
      `Request failed with status code ${status}`,
      status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
      config,
      undefined,
      response,
    );
  }

  return response;
}
