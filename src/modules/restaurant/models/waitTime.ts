import type { RestaurantDetails } from './restaurantDetails';

/** What the customer chose on Home. time is null for "as soon as possible". */
export type ChosenOrder = { type: 'delivery' | 'pickup'; time: string | null };

type Times = Pick<
  RestaurantDetails,
  'isOpen' | 'isPickupEnabled' | 'isDeliveryEnabled' | 'pickupMinutes' | 'deliveryMinutes'
>;

/**
 * How long an order takes, from the restaurant's configuration: the time for pickup or for
 * delivery, or both as a range when the customer has not chosen yet. null when it is not known.
 */
export function waitTime(restaurant: Times, order: ChosenOrder | null) {
  const pickup = restaurant.isPickupEnabled ? restaurant.pickupMinutes : null;
  const delivery = restaurant.isDeliveryEnabled ? restaurant.deliveryMinutes : null;

  const type = usedType(restaurant, order);
  if (type) {
    const minutes = type === 'pickup' ? pickup : delivery;
    if (minutes === null) return null;
    const startsNow = restaurant.isOpen && !order?.time;
    return { minutes: `${minutes}`, label: `min ${type}`, text: sentence(type, minutes, startsNow) };
  }

  const known = [pickup, delivery].filter((minutes) => minutes !== null);
  if (known.length === 0) return null;
  const low = Math.min(...known);
  const high = Math.max(...known);
  const minutes = low === high ? `${low}` : `${low}–${high}`;
  return { minutes, label: 'minutes', text: `About ${minutes} min` };
}

/** A restaurant with only pickup or only delivery always uses that one. */
function usedType({ isPickupEnabled, isDeliveryEnabled }: Times, order: ChosenOrder | null) {
  if (isPickupEnabled && !isDeliveryEnabled) return 'pickup';
  if (isDeliveryEnabled && !isPickupEnabled) return 'delivery';
  return order?.type ?? null;
}

function sentence(type: ChosenOrder['type'], minutes: number, startsNow: boolean) {
  // For a later time or a closed restaurant, "Ready in 20 min" would be wrong.
  if (!startsNow) return `${type === 'pickup' ? 'Pickup' : 'Delivery'} takes about ${minutes} min`;
  return `${type === 'pickup' ? 'Ready' : 'Delivery'} in about ${minutes} min`;
}
