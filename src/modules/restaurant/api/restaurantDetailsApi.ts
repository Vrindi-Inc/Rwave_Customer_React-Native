import { ApiError, callApi } from '@/core/api/apiClient';
import { endpoints } from '@/core/api/endpoints';

import type { Menu } from '../models/menu';
import {
  toRestaurantDetails,
  type ConfigurationAnswer,
  type ContactAnswer,
  type RestaurantAnswer,
} from '../models/restaurantDetails';

export async function getRestaurantDetails(storeId: string) {
  const [restaurant, configuration, contact] = await Promise.all([
    callApi<RestaurantAnswer>(endpoints.restaurant(storeId)),
    callApi<ConfigurationAnswer>(endpoints.restaurantConfiguration(storeId)),
    callApi<ContactAnswer>(endpoints.restaurantContact(storeId)),
  ]);
  return toRestaurantDetails(restaurant, configuration, contact);
}

/** Null when the restaurant has not published a menu yet. */
export async function getMenu(storeId: string): Promise<Menu | null> {
  try {
    return await callApi<Menu>(`${endpoints.restaurantMenu(storeId)}?type=Regular`);
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) return null;
    throw cause;
  }
}
