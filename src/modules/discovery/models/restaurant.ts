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
};

export type CityGroup = { title: string; data: Restaurant[] };

/** "Newton, MA" */
export function cityText({ city, region }: Restaurant) {
  return [city, region].filter(Boolean).join(', ');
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

/** "House Of Tandoor" → "HO" */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).slice(0, 2);
  return words.map((word) => [...word][0] ?? '').join('').toUpperCase();
}
