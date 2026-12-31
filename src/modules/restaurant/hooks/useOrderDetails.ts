import type { DeliveryPlace } from '@/shared/contracts/place';

import { deliversTo } from '../models/deliveryArea';
import { waitTime, type ChosenOrder } from '../models/waitTime';
import { useRestaurantPage } from './useRestaurantPage';

/** What the cart shows from the restaurant. The texts are null while it loads. */
export function useOrderDetails(
  storeId: string,
  order: ChosenOrder | null,
  place: DeliveryPlace | null,
) {
  const { details } = useRestaurantPage(storeId);
  return {
    /** "Ready in about 20 min". Also null when the restaurant does not tell it. */
    waitText: details ? (waitTime(details, order)?.text ?? null) : null,
    charges: details?.charges ?? null,
    hasPickup: details?.isPickupEnabled ?? false,
    isOutsideArea:
      details !== undefined && order?.type === 'delivery' && !deliversTo(details.deliveryArea, place),
  };
}
