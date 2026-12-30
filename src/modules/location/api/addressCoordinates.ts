import { requireNativeModule } from 'expo';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

import { samePlace, type Address } from '../models/location';

const TIMEOUT_MS = 8_000;

type Coordinates = Pick<Address, 'latitude' | 'longitude'>;
type Point = { latitude: number; longitude: number };

/** Asks the phone. No location permission is needed, because this does not use the phone's position. */
async function lookUp(text: string): Promise<Point | null | undefined> {
  if (Platform.OS === 'android') {
    // Our own small Android code in modules/address-lookup. expo-location would ask for permission.
    return requireNativeModule<{ find: (text: string) => Promise<Point | null> }>('AddressLookup').find(text);
  }
  return (await Location.geocodeAsync(text))[0];
}

/**
 * The latitude and longitude of a typed address, from the phone's own free address lookup.
 * The API needs them to calculate the miles. Empty when the phone finds nothing: the address
 * can still be saved, only without miles.
 */
export async function findCoordinates(address: Address, saved?: Address): Promise<Coordinates> {
  // Only the label or the apartment changed, so the place is still the same.
  if (saved?.latitude != null && saved.longitude != null && samePlace(saved, address)) {
    return { latitude: saved.latitude, longitude: saved.longitude };
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('The address lookup took too long.')), TIMEOUT_MS);
    });
    const { street, city, state, zip } = address;
    const lookup = lookUp(`${street}, ${city}, ${state} ${zip}, USA`);
    const found = await Promise.race([lookup, timeout]);
    return found ? { latitude: found.latitude, longitude: found.longitude } : {};
  } catch (cause) {
    console.warn('Finding the address on the map failed', cause);
    return {};
  } finally {
    clearTimeout(timer);
  }
}
