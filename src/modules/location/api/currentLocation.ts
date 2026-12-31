import * as Location from 'expo-location';

import type { SelectedLocation } from '../models/location';

const TIMEOUT_MS = 15_000;
const RECENT_MS = 2 * 60_000;
const FALLBACK_MS = 60 * 60_000;

export type LocationProblem = 'denied' | 'blocked' | 'off' | 'failed';

export class LocationError extends Error {
  readonly problem: LocationProblem;

  constructor(problem: LocationProblem) {
    super(`Location problem: ${problem}`);
    this.problem = problem;
  }
}

/** Asks for permission when needed, then reads where the phone is. */
export async function findCurrentLocation(): Promise<SelectedLocation> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new LocationError(permission.canAskAgain ? 'denied' : 'blocked');
  }
  if (!(await Location.hasServicesEnabledAsync())) throw new LocationError('off');

  const { latitude, longitude } = (await readPosition()).coords;
  return {
    label: 'Current location',
    ...(await findPlace(latitude, longitude)),
    latitude,
    longitude,
  };
}

async function readPosition() {
  const recent = await Location.getLastKnownPositionAsync({ maxAge: RECENT_MS });
  if (recent) return recent;

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new LocationError('failed')), TIMEOUT_MS);
  });
  try {
    // High also uses GPS. Balanced finds nothing on a phone without Wi-Fi or mobile network.
    const position = Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return await Promise.race([position, timeout]);
  } catch (cause) {
    // For example inside a building: a position from the last hour is better than none.
    const older = await Location.getLastKnownPositionAsync({ maxAge: FALLBACK_MS });
    if (older) return older;
    throw cause;
  } finally {
    clearTimeout(timer);
  }
}

/** "Edison, NJ" and the zip code, from the phone's own address lookup. */
async function findPlace(latitude: number, longitude: number) {
  try {
    const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
    const name = [place?.city ?? place?.district ?? place?.subregion, place?.region];
    return {
      name: name.filter(Boolean).join(', ') || 'Near you',
      ...(place?.postalCode && { zip: place.postalCode }),
    };
  } catch {
    return { name: 'Near you' }; // The position still works without a name.
  }
}
