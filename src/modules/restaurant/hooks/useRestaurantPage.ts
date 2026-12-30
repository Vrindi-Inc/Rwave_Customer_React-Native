import { useCallback, useEffect, useState } from 'react';

import { getMenu, getRestaurantDetails } from '../api/restaurantDetailsApi';
import { toSections, type MenuSection } from '../models/menu';
import type { RestaurantDetails } from '../models/restaurantDetails';

/** A part is missing while it loads. A restaurant without a menu has no sections. */
type Page = { details?: RestaurantDetails; sections?: MenuSection[] };

/** The restaurants opened since the app started. */
const openedPages = new Map<string, Page>();

/**
 * Loads one restaurant and its menu. Each part shows as soon as it arrives.
 * A restaurant that was opened before shows at once, and changes when the API has news.
 */
export function useRestaurantPage(storeId: string) {
  const [page, setPage] = useState<Page>(() => openedPages.get(storeId) ?? {});
  const [hasFailed, setHasFailed] = useState(false);

  const load = useCallback(async () => {
    const show = (part: Page) => {
      const before = openedPages.get(storeId) ?? {};
      const next = { ...before, ...part };
      // The same answer again must not draw the whole menu again.
      if (JSON.stringify(next) === JSON.stringify(before)) return;
      openedPages.set(storeId, next);
      setPage(next);
    };

    try {
      await Promise.all([
        getRestaurantDetails(storeId).then((details) => show({ details })),
        getMenu(storeId).then((menu) => show({ sections: menu ? toSections(menu) : [] })),
      ]);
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

  return { ...page, hasFailed, reload };
}
