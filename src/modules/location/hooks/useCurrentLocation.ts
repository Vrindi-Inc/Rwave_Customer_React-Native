import { useState } from 'react';

import { findCurrentLocation, LocationError, type LocationProblem } from '../api/currentLocation';
import { useLocation } from './useLocation';

export function useCurrentLocation() {
  const select = useLocation((state) => state.select);
  const [isFinding, setIsFinding] = useState(false);
  const [problem, setProblem] = useState<LocationProblem | null>(null);

  /** True when the location was found and saved. */
  const find = async () => {
    setIsFinding(true);
    setProblem(null);
    try {
      await select(await findCurrentLocation());
      return true;
    } catch (cause) {
      console.warn('Finding the location failed', cause);
      setProblem(cause instanceof LocationError ? cause.problem : 'failed');
      return false;
    } finally {
      setIsFinding(false);
    }
  };

  return { find, isFinding, problem };
}
