import { useCallback, useEffect, useRef, useState } from 'react';

import { getRestaurants } from '../api/restaurantsApi';
import type { NearPlace, Restaurant } from '../models/restaurant';

/**
 * Loads the restaurants when the page opens, when the customer's place changes, and again with
 * reload. With a place they are nearest first, with miles.
 */
export function useRestaurants(near: NearPlace | null) {
  const [restaurants, setRestaurants] = useState<Restaurant[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);
  const lastCall = useRef(0);
  const { addressId, latitude, longitude, name } = near ?? {};

  const load = useCallback(async () => {
    const call = ++lastCall.current;
    setIsLoading(true);
    try {
      const answer = await getRestaurants({ addressId, latitude, longitude });
      // The customer chose another place meanwhile. Its own answer is coming.
      if (call !== lastCall.current) return;
      setRestaurants(answer);
      setHasFailed(false);
    } catch (cause) {
      if (call !== lastCall.current) return;
      console.warn('Loading the restaurants failed', cause);
      setHasFailed(true);
    }
    setIsLoading(false);
  }, [addressId, latitude, longitude]);

  // The name changes when the customer edits the address. Then the miles are new too.
  useEffect(() => {
    load();
  }, [load, name]);

  return { restaurants, isLoading, hasFailed, reload: load };
}
