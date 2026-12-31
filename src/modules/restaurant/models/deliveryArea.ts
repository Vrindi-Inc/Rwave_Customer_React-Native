import type { DeliveryPlace } from '@/shared/contracts/place';

/** Where a restaurant delivers, from its configuration. */
export type DeliveryArea = {
  zipCodes: string[];
  excludedZipCodes: string[];
  maxMiles: number | null;
  /** Where the restaurant is. */
  latitude: number | null;
  longitude: number | null;
};

const EARTH_MILES = 3958.8;

/**
 * An excluded zip code is always out. With a list of zip codes, the list decides.
 * Otherwise the distance decides. True when the place is not known well enough:
 * the API must check the address again at checkout.
 */
export function deliversTo(area: DeliveryArea, place: DeliveryPlace | null) {
  if (!place) return true;
  const zip = place.zip?.trim().slice(0, 5); // "02132-1234" is 02132.
  if (zip && area.excludedZipCodes.includes(zip)) return false;
  if (zip && area.zipCodes.length > 0) return area.zipCodes.includes(zip);

  const miles = milesBetween(area, place);
  return area.maxMiles === null || miles === null || miles <= area.maxMiles;
}

type Point = Pick<DeliveryPlace, 'latitude' | 'longitude'>;

/** In a straight line. null when a position is missing. */
function milesBetween(a: Point, b: Point) {
  if (a.latitude == null || a.longitude == null || b.latitude == null || b.longitude == null) return null;
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) *
      Math.cos(rad(b.latitude)) *
      Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 2 * EARTH_MILES * Math.asin(Math.sqrt(h));
}
