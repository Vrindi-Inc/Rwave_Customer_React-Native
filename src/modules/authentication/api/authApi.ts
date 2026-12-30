import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';

import { EntraError, entraScope, entraUrl, requestTokens, type EntraTokens } from '@/core/auth/entra';
import { env } from '@/core/config/env';

import type { SignInProvider, SignInRequest } from '../models/signIn';

/** Must be registered in Entra under "Mobile and desktop applications". */
const CALLBACK_URL = 'restaurantwave://auth/callback';

/**
 * Opens a provider's own page directly. Add a line only after that provider is set up
 * in Entra. Without a line, the normal Entra page opens.
 */
const domainHints: Partial<Record<SignInProvider, string>> = {
  apple: 'apple',
  // Capital G: Entra refuses 'google'.
  google: 'Google',
};

function randomText() {
  const bytes = Array.from(Crypto.getRandomBytes(32), (byte) => String.fromCharCode(byte));
  return toBase64Url(btoa(bytes.join('')));
}

function toBase64Url(base64: string) {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Opens Entra in the phone's browser. Entra comes back to the app with a one-time code,
 * which we swap for the customer's tokens. Returns null when the customer cancels.
 */
export async function signInWithEntra(request: SignInRequest): Promise<EntraTokens | null> {
  // Only this app knows codeVerifier, so a stolen code is useless to another app.
  const codeVerifier = randomText();
  const state = randomText();
  const codeChallenge = toBase64Url(
    await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, codeVerifier, {
      encoding: Crypto.CryptoEncoding.BASE64,
    }),
  );

  const query = new URLSearchParams({
    client_id: env.entraClientId,
    response_type: 'code',
    response_mode: 'query',
    redirect_uri: CALLBACK_URL,
    scope: entraScope(),
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });
  const domainHint = request.provider && domainHints[request.provider];
  if (domainHint) {
    // Goes straight to the provider. Entra ignores this when a prompt is also sent.
    query.set('domain_hint', domainHint);
  } else {
    // select_account lets the customer choose another account after signing out.
    query.set('prompt', request.mode === 'signup' ? 'create' : 'select_account');
  }

  const result = await WebBrowser.openAuthSessionAsync(
    `${entraUrl('authorize')}?${query.toString()}`,
    CALLBACK_URL,
  );
  if (result.type !== 'success') return null;

  const answer = new URLSearchParams(result.url.split('#')[0].split('?')[1] ?? '');
  if (answer.get('state') !== state) {
    throw new EntraError('wrong_state', 'The sign-in answer does not match.');
  }
  const error = answer.get('error');
  if (error === 'access_denied') return null;

  const code = answer.get('code');
  if (!code) throw new EntraError(error ?? 'no_code', answer.get('error_description') ?? 'No sign-in code received.');

  return requestTokens({
    grant_type: 'authorization_code',
    code,
    redirect_uri: CALLBACK_URL,
    code_verifier: codeVerifier,
  });
}
