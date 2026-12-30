import { ApiError, callApi } from '@/core/api/apiClient';
import { endpoints } from '@/core/api/endpoints';

import type { Address, AddressType } from '../models/location';

/** An address with the names that the API uses. */
type AddressAnswer = {
  /** The API names its IDs like storeId. */
  addressId?: string;
  id?: string;
  /** "Home", "Work" or "Other". */
  type: string;
  label: string | null;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  region: string;
  postalCode: string;
  latitude: number | null;
  longitude: number | null;
  deliveryInstructions: string | null;
  isDefault: boolean;
};

/** The API reads the customer from the Entra token, so the app never sends a user ID. */
export const addressApi = {
  getAll: async (): Promise<Address[]> => {
    const { items } = await callApi<{ items: AddressAnswer[] }>(endpoints.addresses);
    return items.map((answer) => {
      const id = answer.addressId ?? answer.id;
      // Without its ID an address cannot be chosen, changed or found again.
      if (!id) throw new Error('The API sent an address without an ID.');
      return toAddress(answer, id);
    });
  },

  /** Adds or updates. The API uses the latitude and longitude to save the miles to every restaurant. */
  save: async (address: Address): Promise<Address> => {
    const answer = await callApi<AddressAnswer>(`${endpoints.addresses}/${address.id}`, {
      method: 'PUT',
      body: {
        type: address.type[0].toUpperCase() + address.type.slice(1),
        label: address.label,
        addressLine1: address.street,
        addressLine2: address.apartment,
        city: address.city,
        region: address.state,
        postalCode: address.zip,
        countryCode: 'US',
        latitude: address.latitude ?? undefined,
        longitude: address.longitude ?? undefined,
        // The app has no screen for the instructions yet, so they go back as they came.
        deliveryInstructions: address.deliveryInstructions ?? '',
        isDefault: address.isDefault ?? false,
      },
    });
    // The app made this ID, so it does not need the one in the answer.
    return toAddress(answer, address.id);
  },

  remove: async (id: string) => {
    try {
      await callApi<void>(`${endpoints.addresses}/${id}`, { method: 'DELETE' });
    } catch (error) {
      // 404: it is already deleted, for example on another phone.
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  },
};

const types: AddressType[] = ['home', 'work', 'other'];

function toAddress(answer: AddressAnswer, id: string): Address {
  const type = types.find((known) => known === answer.type.toLowerCase()) ?? 'other';
  return {
    id,
    type,
    label: answer.label || answer.type,
    street: answer.addressLine1,
    apartment: answer.addressLine2 ?? '',
    city: answer.city,
    state: answer.region,
    zip: answer.postalCode,
    latitude: answer.latitude,
    longitude: answer.longitude,
    deliveryInstructions: answer.deliveryInstructions ?? '',
    isDefault: answer.isDefault,
  };
}
