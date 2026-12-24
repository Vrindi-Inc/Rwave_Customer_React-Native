import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

import { EntraError, requestTokens, type EntraTokens } from '@/core/auth/entra';

type SessionState = {
  status: 'loading' | 'signedOut' | 'signedIn';
  tokens: EntraTokens | null;
  restore: () => Promise<void>;
  signIn: (tokens: EntraTokens) => Promise<void>;
  signOut: () => Promise<void>;
};

const REFRESH_KEY = 'session.refreshToken';
/** Renew a little early, so a token never expires on its way to the API. */
const RENEW_EARLY_MS = 60_000;

export const useSession = create<SessionState>()((set) => ({
  status: 'loading',
  tokens: null,

  /** Runs at app start. Any storage problem means "signed out", never a crash. */
  restore: async () => {
    try {
      const refreshToken = await SecureStore.getItemAsync(REFRESH_KEY);
      // The access token is not stored. expiresAt 0 makes the first API call ask for a new one.
      set(
        refreshToken
          ? { status: 'signedIn', tokens: { accessToken: '', refreshToken, expiresAt: 0 } }
          : { status: 'signedOut', tokens: null },
      );
    } catch {
      set({ status: 'signedOut', tokens: null });
    }
  },

  signIn: async (tokens) => {
    await SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken);
    set({ status: 'signedIn', tokens });
  },

  signOut: async () => {
    set({ status: 'signedOut', tokens: null });
    await SecureStore.deleteItemAsync(REFRESH_KEY);
  },
}));

let renewal: Promise<string | null> | null = null;

/**
 * A working access token for our API, or null when the customer must sign in again.
 * Throws when Entra cannot be reached (no internet): the customer stays signed in.
 */
export async function getAccessToken(): Promise<string | null> {
  const { tokens } = useSession.getState();
  if (!tokens) return null;
  if (tokens.expiresAt - RENEW_EARLY_MS > Date.now()) return tokens.accessToken;

  // Several API calls at once share one renewal.
  renewal ??= renew(tokens.refreshToken).finally(() => {
    renewal = null;
  });
  return renewal;
}

async function renew(refreshToken: string): Promise<string | null> {
  const isSameSession = () => useSession.getState().tokens?.refreshToken === refreshToken;
  try {
    const tokens = await requestTokens({ grant_type: 'refresh_token', refresh_token: refreshToken });
    if (!isSameSession()) return null; // signed out while we were waiting
    await useSession.getState().signIn(tokens);
    return tokens.accessToken;
  } catch (cause) {
    const mustSignIn =
      cause instanceof EntraError && ['invalid_grant', 'interaction_required'].includes(cause.code);
    if (!mustSignIn) throw cause;
    if (isSameSession()) await useSession.getState().signOut();
    return null;
  }
}
