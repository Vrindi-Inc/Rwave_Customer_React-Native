import { openingToday, type BusinessDay, type Holiday } from './openingHours';

/** GET /restaurants/{storeId}. Only the parts that the app uses. */
export type RestaurantAnswer = {
  storeId: string;
  displayName: string;
  timeZoneId: string;
  fulfilment: { isPickupEnabled: boolean; isDeliveryEnabled: boolean };
  availability: { acceptingOrdersStatus: string };
};

type OrderRule = {
  title: string;
  enabled: string;
  orderAmount: string | null;
  extraCharge: string | null;
  maxDistance: string | null;
  includedZipCodes: string[] | null;
  distanceCharges: { extraCharge: string }[] | null;
};

/** GET /restaurants/{storeId}/configuration. Numbers and true/false come as text. */
export type ConfigurationAnswer = {
  currency: string;
  orderRules: { orderType: string; enabled: string; rules: OrderRule[] }[];
  settings: { key: string; value: string }[];
};

/** GET /restaurants/{storeId}/contact-detail */
export type ContactAnswer = {
  addressLines: string[];
  city: string;
  state: string;
  zip: string;
  businessHours: BusinessDay[];
  holidays: Holiday[];
};

/** What the restaurant page shows. A value is null when the API does not have it. */
export type RestaurantDetails = {
  storeId: string;
  name: string;
  city: string;
  state: string;
  address: string;
  currency: string;
  isOpen: boolean;
  hoursText: string;
  isPickupEnabled: boolean;
  isDeliveryEnabled: boolean;
  /** "20–60": from the fastest to the slowest of pickup and delivery. */
  prepMinutes: string | null;
  deliveryFee: string | null;
  minimumOrder: string | null;
  /** "3 miles": how far the restaurant delivers. */
  deliveryDistance: string | null;
  /** The restaurant delivers only here. Empty when it does not use zip codes. */
  deliveryZipCodes: string[];
};

export function money(currency: string, amount: number) {
  return currency + amount.toFixed(2);
}

export function toRestaurantDetails(
  restaurant: RestaurantAnswer,
  configuration: ConfigurationAnswer,
  contact: ContactAnswer,
  now = new Date(),
): RestaurantDetails {
  const { currency } = configuration;
  const { isOpen, hoursText } = openingToday(
    contact.businessHours,
    contact.holidays,
    restaurant.timeZoneId,
    now,
  );
  const area = deliveryRule(configuration, 'Delivery Area');
  const miles = Number(area?.maxDistance);
  const minimum = deliveryRule(configuration, 'Minimum Delivery Amount')?.orderAmount;

  return {
    storeId: restaurant.storeId,
    name: restaurant.displayName,
    city: contact.city,
    state: contact.state,
    address: addressText(contact),
    currency,
    isOpen: isOpen && restaurant.availability.acceptingOrdersStatus === 'Open',
    hoursText,
    isPickupEnabled: restaurant.fulfilment.isPickupEnabled,
    isDeliveryEnabled: restaurant.fulfilment.isDeliveryEnabled,
    prepMinutes: prepMinutes(configuration, restaurant.fulfilment),
    deliveryFee: deliveryFee(configuration),
    minimumOrder: Number(minimum) > 0 ? money(currency, Number(minimum)) : null,
    deliveryDistance: miles > 0 ? `${miles} ${miles === 1 ? 'mile' : 'miles'}` : null,
    deliveryZipCodes: area?.includedZipCodes ?? [],
  };
}

function deliveryRule({ orderRules }: ConfigurationAnswer, title: string) {
  const delivery = orderRules.find((item) => item.orderType.toLowerCase() === 'delivery');
  if (delivery?.enabled !== 'true') return undefined;
  return delivery.rules.find(
    (rule) => rule.enabled === 'true' && rule.title.toLowerCase() === title.toLowerCase(),
  );
}

/** The API has one preparation time for pickup and one for delivery. */
function prepMinutes(
  { settings }: ConfigurationAnswer,
  { isPickupEnabled, isDeliveryEnabled }: RestaurantAnswer['fulfilment'],
) {
  const minutesOf = (name: string) => Number(settings.find(({ key }) => key === name)?.value);
  const minutes = [
    isPickupEnabled ? minutesOf('BusinessHoursDeltaInMinutesForPickup') : 0,
    isDeliveryEnabled ? minutesOf('BusinessHoursDeltaInMinutes') : 0,
  ].filter((value) => value > 0);
  if (minutes.length === 0) return null;

  const low = Math.min(...minutes);
  const high = Math.max(...minutes);
  return low === high ? `${low}` : `${low}–${high}`;
}

/** The charge by distance comes before the fixed charge. "$3.00", or "$3.00–$5.00". */
function deliveryFee(configuration: ConfigurationAnswer) {
  const byDistance = deliveryRule(configuration, 'Delivery Charge Based On Distance');
  const fixed = deliveryRule(configuration, 'Delivery Charge');
  const texts = byDistance?.distanceCharges?.map((item) => item.extraCharge) ?? [];
  if (texts.length === 0 && fixed?.extraCharge) texts.push(fixed.extraCharge);
  const charges = texts.map(Number).filter(Number.isFinite);
  if (charges.length === 0) return null;

  const low = money(configuration.currency, Math.min(...charges));
  const high = money(configuration.currency, Math.max(...charges));
  return low === high ? low : `${low}–${high}`;
}

/** Some restaurants have the full address in the first line, so the city is not added twice. */
function addressText({ addressLines, city, state, zip }: ContactAnswer) {
  const street = addressLines
    .map((line) => line.trim().replace(/,+$/, ''))
    .filter(Boolean)
    .join(', ');
  return zip && street.includes(zip) ? street : [street, city, `${state} ${zip}`].filter(Boolean).join(', ');
}
