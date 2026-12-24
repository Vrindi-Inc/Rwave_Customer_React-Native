import { useState } from 'react';

import { useSession } from '@/core/session/sessionStore';

import { signInWithEntra } from '../api/authApi';
import type { SignInRequest } from '../models/signIn';

export function useSignIn() {
  const saveSession = useSession((state) => state.signIn);
  const [active, setActive] = useState<SignInRequest | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = async (request: SignInRequest) => {
    if (active) return;
    setActive(request);
    setError(null);
    try {
      const tokens = await signInWithEntra(request);
      if (tokens) await saveSession(tokens);
    } catch (cause) {
      console.warn('Sign-in failed', cause);
      setError('We could not sign you in. Please try again.');
    }
    setActive(null);
  };

  return { start, active, error };
}
