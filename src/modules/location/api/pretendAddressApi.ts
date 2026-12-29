import type { Address } from '../models/location';
import type { AddressApi } from './addressApi';

// Pretends to be the server until the real endpoints are ready. Then delete this file.
// It forgets everything when the app is closed.

/** Not a real lookup: every address gets this same point. */
const PRETEND_POINT = { latitude: 42.33, longitude: -71.19 };

/** One address is already "on the server", so the first download can be seen. */
const server = new Map<string, Address>([
  [
    'a3c1f0de-0000-4000-8000-000000000001',
    {
      id: 'a3c1f0de-0000-4000-8000-000000000001',
      type: 'work',
      label: 'Work',
      street: '1000 Commonwealth Ave',
      apartment: '',
      city: 'Newton',
      state: 'MA',
      zip: '02459',
      ...PRETEND_POINT,
    },
  ],
]);

const wait = () => new Promise((resolve) => setTimeout(resolve, 600));

export const pretendAddressApi: AddressApi = {
  getAll: async () => {
    await wait();
    return [...server.values()];
  },
  save: async (address) => {
    await wait();
    const saved = { ...address, ...PRETEND_POINT };
    server.set(address.id, saved);
    return saved;
  },
  remove: async (id) => {
    await wait();
    server.delete(id);
  },
};
