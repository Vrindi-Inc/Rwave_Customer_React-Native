import * as SecureStore from 'expo-secure-store';

import type { Address, SelectedLocation } from '../models/location';

// Encrypted on the phone. Each address has its own key, because one value should stay under 2 KB.
const SELECTED_KEY = 'location.selected';
const IDS_KEY = 'location.addressIds';
const DOWNLOADED_KEY = 'location.isDownloaded';
const addressKey = (id: string) => `location.address.${id}`;

async function read<T>(key: string): Promise<T | null> {
  try {
    const text = await SecureStore.getItemAsync(key);
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null; // A damaged value must never stop the app from opening.
  }
}

const write = (key: string, value: unknown) => SecureStore.setItemAsync(key, JSON.stringify(value));

export async function readLocations() {
  const ids = (await read<string[]>(IDS_KEY)) ?? [];
  const addresses = await Promise.all(ids.map((id) => read<Address>(addressKey(id))));
  return {
    selected: await read<SelectedLocation>(SELECTED_KEY),
    addresses: addresses.filter((address) => address !== null),
  };
}

export const writeSelected = (location: SelectedLocation) => write(SELECTED_KEY, location);
export const removeSelected = () => SecureStore.deleteItemAsync(SELECTED_KEY);

/** Writes only the changed addresses, and the IDs of all of them. */
export async function writeAddresses(changed: Address[], ids: string[]) {
  await Promise.all(changed.map((address) => write(addressKey(address.id), address)));
  await write(IDS_KEY, ids);
}

export const readIsDownloaded = async () => (await read<boolean>(DOWNLOADED_KEY)) === true;

/** After the first download. */
export async function writeDownloaded(addresses: Address[]) {
  await Promise.all(addresses.map((address) => write(addressKey(address.id), address)));
  await write(IDS_KEY, addresses.map(({ id }) => id));
  await write(DOWNLOADED_KEY, true);
}

export async function removeAddress(id: string, ids: string[]) {
  await write(IDS_KEY, ids);
  await SecureStore.deleteItemAsync(addressKey(id));
}

export async function removeAll(ids: string[]) {
  await Promise.all(
    [SELECTED_KEY, IDS_KEY, DOWNLOADED_KEY, ...ids.map(addressKey)].map((key) => SecureStore.deleteItemAsync(key)),
  );
}
