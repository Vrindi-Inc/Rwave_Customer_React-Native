import { getAccessToken } from '@/core/session/sessionStore';

import { apiUrl } from './endpoints';

const TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`API request failed (${status}).`);
    this.status = status;
  }
}

type Request = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
};

/** Calls our API service with the customer's Entra token. Guests call it without a token. */
export async function callApi<T>(path: string, { method = 'GET', body }: Request = {}): Promise<T> {
  const url = apiUrl(path);
  const accessToken = await getAccessToken();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: abort.signal,
    });
    if (!response.ok) throw new ApiError(response.status);
    return (response.status === 204 ? undefined : await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}
