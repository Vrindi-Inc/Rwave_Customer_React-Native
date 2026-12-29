import { useCallback, useEffect, useState } from 'react';

import { getRestaurants } from '../api/restaurantsApi';
import type { Restaurant } from '../models/restaurant';

/** Loads the restaurants when the page opens, and again with reload. */
export function useRestaurants() {
  const [restaurants, setRestaurants] = useState<Restaurant[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      setRestaurants(await getRestaurants());
      setHasFailed(false);
    } catch (cause) {
      console.warn('Loading the restaurants failed', cause);
      setHasFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reload = () => {
    setIsLoading(true);
    load();
  };

  return { restaurants, isLoading, hasFailed, reload };
}
