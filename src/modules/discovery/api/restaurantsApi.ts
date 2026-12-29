import { callApi } from '@/core/api/apiClient';
import { endpoints } from '@/core/api/endpoints';

import type { Restaurant } from '../models/restaurant';

type Page = { items: Restaurant[]; nextCursor: string | null };

const PAGE_SIZE = 50; // The most that the API allows.
const MAX_PAGES = 20;

/** All restaurants, in the order of the API. */
export async function getRestaurants(): Promise<Restaurant[]> {
  const restaurants: Restaurant[] = [];
  let cursor: string | null = null;

  for (let page = 0; page < MAX_PAGES; page++) {
    const next: string = cursor ? `&cursor=${encodeURIComponent(cursor)}` : '';
    const answer: Page = await callApi(`${endpoints.restaurants}?pageSize=${PAGE_SIZE}${next}`);
    restaurants.push(...answer.items);
    cursor = answer.nextCursor;
    if (!cursor) break;
  }
  return restaurants;
}
