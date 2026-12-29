import { ApiError, callApi } from '@/core/api/apiClient';
import { endpoints } from '@/core/api/endpoints';

import type { Address } from '../models/location';
import { pretendAddressApi } from './pretendAddressApi';

/** The API reads the customer from the Entra token, so the app never sends a user ID. */
export type AddressApi = {
  getAll: () => Promise<Address[]>;
  /** Adds or updates. The answer also has the latitude and longitude that the API found. */
  save: (address: Address) => Promise<Address>;
  remove: (id: string) => Promise<void>;
};

const realAddressApi: AddressApi = {
  getAll: async () => (await callApi<{ items: Address[] }>(endpoints.addresses)).items,

  save: ({ id, type, label, street, apartment, city, state, zip }) =>
    callApi<Address>(`${endpoints.addresses}/${id}`, {
      method: 'PUT',
      body: { type, label, street, apartment, city, state, zip },
    }),

  remove: async (id) => {
    try {
      await callApi<void>(`${endpoints.addresses}/${id}`, { method: 'DELETE' });
    } catch (error) {
      // 404: it is already deleted, for example on another phone.
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  },
};

// TODO: set to false when the address endpoints are ready. Never publish the app with true.
const USE_PRETEND_API = true;

export const addressApi = USE_PRETEND_API ? pretendAddressApi : realAddressApi;
