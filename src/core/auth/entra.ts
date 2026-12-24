import { env } from '@/core/config/env';

const TIMEOUT_MS = 20_000;

export type EntraTokens = {
  accessToken: string;
  refreshToken: string;
  /** Time in milliseconds when the access token stops working. */
  expiresAt: number;
};

export class EntraError extends Error {
  /** Short name from Entra, for example "invalid_grant". */
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

/** openid + offline_access (gives a refresh token) + our own API. */
export function entraScope() {
  return `openid offline_access ${env.entraApiScope}`;
}

export function entraUrl(page: 'authorize' | 'token') {
  if (!env.entraAuthority || !env.entraClientId || !env.entraApiScope) {
    throw new Error('The EXPO_PUBLIC_ENTRA_... values are not set in the .env file.');
  }
  return `${env.entraAuthority.replace(/\/v2\.0$/, '')}/oauth2/v2.0/${page}`;
}

/** Asks Entra for tokens, with a sign-in code or a refresh token. The app has no client secret. */
export async function requestTokens(values: Record<string, string>): Promise<EntraTokens> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(entraUrl('token'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({
        client_id: env.entraClientId,
        scope: entraScope(),
        ...values,
      }).toString(),
      signal: abort.signal,
    });
    const body = await response.json();
    if (!response.ok) {
      throw new EntraError(body.error ?? 'unknown', body.error_description ?? 'Entra refused the request.');
    }
    if (!body.access_token || !body.refresh_token) {
      throw new EntraError('incomplete', 'Entra did not return both tokens.');
    }
    return {
      accessToken: body.access_token,
      refreshToken: body.refresh_token,
      expiresAt: Date.now() + Number(body.expires_in) * 1000,
    };
  } finally {
    clearTimeout(timer);
  }
}
