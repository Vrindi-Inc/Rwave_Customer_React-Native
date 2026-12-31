/** One restaurant, as the API sends it. */
export type Restaurant = {
  storeId: string;
  displayName: string;
  city: string | null;
  region: string | null;
  isPickupEnabled: boolean;
  isDeliveryEnabled: boolean;
  /** "Open" when it takes orders now. */
  acceptingOrdersStatus: string;
  /** From the customer's address or location. null without one. */
  distanceMiles: number | null;
};

/** Where the customer wants the miles from: a saved address, or only a point such as the GPS position. */
export type NearPlace = {
  addressId?: string;
  latitude?: number;
  longitude?: number;
  name?: string;
};

export type CityGroup = { title: string; data: Restaurant[] };

/** "Newton, MA" */
export function cityText({ city, region }: Restaurant) {
  return [city, region].filter(Boolean).join(', ');
}

/** "2.4 miles away", or null when the API sends no miles. */
export function milesText({ distanceMiles }: Restaurant) {
  if (distanceMiles == null) return null;
  const miles = Math.round(distanceMiles * 10) / 10;
  return `${miles} ${miles === 1 ? 'mile' : 'miles'} away`;
}

/** Groups by city. Cities and restaurants keep the order of the API. */
export function groupByCity(restaurants: Restaurant[]) {
  const groups = new Map<string, Restaurant[]>();
  for (const restaurant of restaurants) {
    const title = cityText(restaurant) || 'Other';
    groups.set(title, [...(groups.get(title) ?? []), restaurant]);
  }
  return [...groups].map(([title, data]): CityGroup => ({ title, data }));
}
