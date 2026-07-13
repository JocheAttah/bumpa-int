import axios from 'axios';

import { toApiError } from './errors';
import { mockApiAdapter } from '@/shared/services/mock-api';

/**
 * Single axios instance for the app. The base URL is fictional — the mock
 * adapter (see ADR-007) answers every request. Point `baseURL` at a real
 * service and delete the `adapter` line to go live; nothing else changes.
 */
// eslint-disable-next-line import/no-named-as-default-member -- axios.create is the canonical factory
export const httpClient = axios.create({
  baseURL: 'https://api.booknook.example/v1',
  timeout: 10_000,
  adapter: mockApiAdapter,
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(toApiError(error)),
);
