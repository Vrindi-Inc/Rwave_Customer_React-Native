import { useCallback, useEffect, useState } from 'react';

import { getMenu, getRestaurantDetails } from '../api/restaurantDetailsApi';
import { toSections, type MenuSection } from '../models/menu';
import type { RestaurantDetails } from '../models/restaurantDetails';

type Page = { details: RestaurantDetails; sections: MenuSection[] };

/** Loads one restaurant and its menu when its page opens, and again with reload. */
export function useRestaurantPage(storeId: string) {
  const [page, setPage] = useState<Page | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  const load = useCallback(async () => {
    try {
      const [details, menu] = await Promise.all([getRestaurantDetails(storeId), getMenu(storeId)]);
      setPage({ details, sections: menu ? toSections(menu) : [] });
    } catch (cause) {
      console.warn('Loading the restaurant failed', cause);
      setHasFailed(true);
    }
  }, [storeId]);

  useEffect(() => {
    load();
  }, [load]);

  const reload = () => {
    setHasFailed(false);
    load();
  };

  return { page, hasFailed, reload };
}
