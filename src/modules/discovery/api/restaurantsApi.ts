import { ApiError, callApi } from '@/core/api/apiClient';
import { endpoints } from '@/core/api/endpoints';

import type { NearPlace, Restaurant } from '../models/restaurant';

type Page = { items: Restaurant[]; nextCursor: string | null };

const MAX_PAGES = 50;

/**
 * All restaurants, in the order of the API. With a place: nearest first, with miles.
 * - A saved address: the API knows the miles by the ID of the address.
 * - The current location: the API calculates the miles from the point.
 * - No place: no query, and no miles.
 */
export async function getRestaurants({ addressId, latitude, longitude }: NearPlace = {}) {
  const hasPoint = latitude !== undefined && longitude !== undefined;
  // Three decimals is about 100 metres. The exact place of the customer is not needed.
  const point = hasPoint
    ? [`latitude=${latitude.toFixed(3)}`, `longitude=${longitude.toFixed(3)}`]
    : [];
  if (!addressId) return getAllPages(point);
  try {
    return await getAllPages([`addressId=${encodeURIComponent(addressId)}`]);
  } catch (error) {
    // The API does not accept this address, for example it was deleted on another phone.
    // The customer still sees the restaurants.
    if (error instanceof ApiError && error.status < 500) return getAllPages(point);
    throw error;
  }
}

async function getAllPages(filters: string[]) {
  const restaurants: Restaurant[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const query: string = [...filters, ...(cursor ? [`cursor=${encodeURIComponent(cursor)}`] : [])].join('&');
    const answer: Page = await callApi(endpoints.restaurants + (query && `?${query}`));
    restaurants.push(...answer.items);
    cursor = answer.nextCursor;
    if (!cursor) break;
  }
  return restaurants;
}
