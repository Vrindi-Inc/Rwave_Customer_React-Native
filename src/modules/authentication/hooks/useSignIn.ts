import { useState } from 'react';

import { hasNoConnection, NO_INTERNET_MESSAGE, useIsOffline } from '@/core/network/network';
import { useSession } from '@/core/session/sessionStore';

import { signInWithEntra } from '../api/authApi';
import type { SignInRequest } from '../models/signIn';

export function useSignIn() {
  const saveSession = useSession((state) => state.signIn);
  const [active, setActive] = useState<SignInRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isOffline = useIsOffline();

  const start = async (request: SignInRequest) => {
    if (active) return;
    setActive(request);
    setError(null);
    if (await hasNoConnection()) {
      setError(NO_INTERNET_MESSAGE);
      setActive(null);
      return;
    }
    try {
      const tokens = await signInWithEntra(request);
      if (tokens) await saveSession(tokens);
    } catch (cause) {
      console.warn('Sign-in failed', cause);
      setError(
        (await hasNoConnection())
          ? NO_INTERNET_MESSAGE
          : 'We could not sign you in. Please try again.',
      );
    }
    setActive(null);
  };

  // The internet message goes away by itself when the connection is back.
  const isOldMessage = error === NO_INTERNET_MESSAGE && !isOffline;
  return { start, active, error: isOldMessage ? null : error };
}
