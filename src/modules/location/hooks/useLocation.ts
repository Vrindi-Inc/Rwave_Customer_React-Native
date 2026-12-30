import { create } from 'zustand';

import { addressApi } from '../api/addressApi';
import { findCoordinates } from '../api/addressCoordinates';
import {
  readIsDownloaded,
  readLocations,
  removeAddress,
  removeAll,
  removeSelected,
  writeAddresses,
  writeDownloaded,
  writeSelected,
} from '../api/locationStorage';
import { toLocation, withDefault, type Address, type SelectedLocation } from '../models/location';

type LocationState = {
  selected: SelectedLocation | null;
  addresses: Address[];
  isSheetOpen: boolean;
  /** The first download of the saved addresses. */
  download: 'idle' | 'loading' | 'failed';
  restore: () => Promise<void>;
  downloadAddresses: () => Promise<void>;
  select: (location: SelectedLocation) => Promise<void>;
  /** Gives back the address as the API saved it. */
  saveAddress: (address: Address) => Promise<Address>;
  deleteAddress: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  openSheet: () => void;
  closeSheet: () => void;
};

/** Changes at sign out, so a late answer for the last customer is not saved on this phone. */
let visit = 0;

function checkVisit(startedAt: number) {
  if (visit !== startedAt) throw new Error('The customer signed out meanwhile.');
}

const changedOnly = (next: Address[], old: Address[]) =>
  next.filter((address) => !old.includes(address));

/** The API chooses a new default when the old one is deleted: the newest address. */
async function findNewDefault(left: Address[]) {
  try {
    return (await addressApi.getAll()).find(({ isDefault }) => isDefault)?.id;
  } catch {
    return left.at(-1)?.id; // Added last on this phone.
  }
}

/**
 * The customer's location and saved addresses. The screens always read from the phone.
 * A changed address goes first to the API, then to the phone's storage, then to the screens.
 * When the API fails, nothing changes, so the phone and the database stay the same.
 */
export const useLocation = create<LocationState>()((set, get) => ({
  selected: null,
  addresses: [],
  isSheetOpen: false,
  download: 'idle',

  /** Runs at app start. */
  restore: async () => set(await readLocations()),

  /** Runs for a signed-in customer. Asks the API only the first time on this phone. */
  downloadAddresses: async () => {
    if (get().download === 'loading') return;

    const startedAt = visit;
    set({ download: 'loading' });
    try {
      if (await readIsDownloaded()) {
        if (visit === startedAt) set({ download: 'idle' });
        return;
      }
      const downloaded = await addressApi.getAll();
      checkVisit(startedAt);
      // The customer may have added an address already. The one on the phone is the newest.
      const local = get().addresses;
      const missing = downloaded.filter(({ id }) => !local.some((address) => address.id === id));
      const addresses = [...missing, ...local];
      await writeDownloaded(addresses);
      checkVisit(startedAt);
      set({ addresses, download: 'idle' });

      // A new phone: start with the customer's main address.
      const main = addresses.find(({ isDefault }) => isDefault);
      if (main && !get().selected) await get().select(toLocation(main));
    } catch (error) {
      if (visit !== startedAt) return;
      console.warn('Downloading the addresses failed', error);
      set({ download: 'failed' });
    }
  },

  select: async (location) => {
    await writeSelected(location);
    set({ selected: location });
  },

  /** Adds a new address, or updates the one with the same ID. */
  saveAddress: async (changed) => {
    const startedAt = visit;
    const saved = get().addresses.find(({ id }) => id === changed.id);
    // The first address of the customer is the default. Before the download the app cannot know that.
    const isFirst = get().addresses.length === 0 && (await readIsDownloaded());
    const coordinates = await findCoordinates(changed, saved);
    checkVisit(startedAt);
    const address = await addressApi.save({
      ...changed,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      isDefault: isFirst || changed.isDefault,
    });
    checkVisit(startedAt);

    const { addresses, selected, select } = get();
    const isNew = !addresses.some(({ id }) => id === address.id);
    const all = isNew
      ? [...addresses, address]
      : addresses.map((saved) => (saved.id === address.id ? address : saved));
    // Only one address can be the default.
    const next = address.isDefault ? withDefault(all, address.id) : all;

    await writeAddresses(changedOnly(next, addresses), next.map(({ id }) => id));
    set({ addresses: next });
    if (selected?.addressId === address.id) await select(toLocation(address));
    return address;
  },

  deleteAddress: async (id) => {
    const startedAt = visit;
    await addressApi.remove(id);
    checkVisit(startedAt);

    const { addresses } = get();
    const wasDefault = addresses.some((address) => address.id === id && address.isDefault);
    const left = addresses.filter((address) => address.id !== id);
    const next = wasDefault && left.length > 0 ? withDefault(left, await findNewDefault(left)) : left;
    checkVisit(startedAt);

    const ids = next.map((address) => address.id);
    await removeAddress(id, ids);
    await writeAddresses(changedOnly(next, addresses), ids);
    set({ addresses: next });
    if (get().selected?.addressId === id) {
      await removeSelected();
      set({ selected: null });
    }
  },

  /** Runs at sign out, so the next customer on this phone sees nothing. */
  clear: async () => {
    const ids = get().addresses.map(({ id }) => id);
    visit += 1;
    set({ selected: null, addresses: [], isSheetOpen: false, download: 'idle' });
    await removeAll(ids);
  },

  openSheet: () => set({ isSheetOpen: true }),
  closeSheet: () => set({ isSheetOpen: false }),
}));
