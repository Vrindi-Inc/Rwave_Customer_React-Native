import type { OrderCharges } from '@/shared/contracts/cart';
import { money } from '@/shared/utils/money';

import type { DeliveryArea } from './deliveryArea';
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
  excludedZipCodes: string[] | null;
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
  latitude: string | null;
  longitude: string | null;
  /** Sales tax in percent, such as 6.25. The API does not send it yet. */
  taxRate?: number | string | null;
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
  /** How long a pickup or a delivery order takes. */
  pickupMinutes: number | null;
  deliveryMinutes: number | null;
  deliveryFee: string | null;
  charges: OrderCharges;
  minimumOrder: string | null;
  minimumOrderAmount: number | null;
  /** "3 miles": how far the restaurant delivers. */
  deliveryDistance: string | null;
  /** The restaurant delivers only here. Empty when it does not use zip codes. */
  deliveryZipCodes: string[];
  deliveryArea: DeliveryArea;
};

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
  const fees = deliveryFees(configuration);
  const minimum = Number(deliveryRule(configuration, 'Minimum Delivery Amount')?.orderAmount);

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
    pickupMinutes: minutesOf(configuration, 'BusinessHoursDeltaInMinutesForPickup'),
    deliveryMinutes: minutesOf(configuration, 'BusinessHoursDeltaInMinutes'),
    deliveryFee: feeText(currency, fees),
    charges: {
      deliveryFee: singleFee(fees),
      taxRate: taxRateOf(contact),
      state: contact.state,
    },
    minimumOrder: minimum > 0 ? money(currency, minimum) : null,
    minimumOrderAmount: minimum > 0 ? minimum : null,
    deliveryDistance: miles > 0 ? `${miles} ${miles === 1 ? 'mile' : 'miles'}` : null,
    deliveryZipCodes: area?.includedZipCodes ?? [],
    deliveryArea: {
      zipCodes: area?.includedZipCodes ?? [],
      excludedZipCodes: area?.excludedZipCodes ?? [],
      maxMiles: miles > 0 ? miles : null,
      latitude: degrees(contact.latitude),
      longitude: degrees(contact.longitude),
    },
  };
}

function deliveryRule({ orderRules }: ConfigurationAnswer, title: string) {
  const delivery = orderRules.find((item) => item.orderType.toLowerCase() === 'delivery');
  if (delivery?.enabled !== 'true') return undefined;
  return delivery.rules.find(
    (rule) => rule.enabled === 'true' && rule.title.toLowerCase() === title.toLowerCase(),
  );
}

/** The restaurant's own time for an order. null when it is not in the configuration. */
function minutesOf({ settings }: ConfigurationAnswer, name: string) {
  const minutes = Number(settings.find(({ key }) => key === name)?.value);
  return minutes > 0 ? minutes : null;
}

/** The charge by distance comes before the fixed charge. Empty without a fee. */
function deliveryFees(configuration: ConfigurationAnswer) {
  const byDistance = deliveryRule(configuration, 'Delivery Charge Based On Distance');
  const fixed = deliveryRule(configuration, 'Delivery Charge');
  const texts = byDistance?.distanceCharges?.map((item) => item.extraCharge) ?? [];
  if (texts.length === 0 && fixed?.extraCharge) texts.push(fixed.extraCharge);
  return texts.map(Number).filter(Number.isFinite);
}

/** "$3.00", or "$3.00–$5.00" when it depends on the distance. */
function feeText(currency: string, fees: number[]) {
  if (fees.length === 0) return null;
  const low = money(currency, Math.min(...fees));
  const high = money(currency, Math.max(...fees));
  return low === high ? low : `${low}–${high}`;
}

function singleFee(fees: number[]) {
  if (fees.length === 0) return 0;
  return fees.every((fee) => fee === fees[0]) ? fees[0] : null;
}

/** Text in the API. null when it is empty or not a number. */
function degrees(text: string | null) {
  const value = Number(text);
  return text && Number.isFinite(value) ? value : null;
}

/** 0 is a real rate: some states have no sales tax. */
function taxRateOf({ taxRate }: ContactAnswer) {
  if (taxRate === undefined || taxRate === null || taxRate === '') return null;
  const rate = Number(taxRate);
  return rate >= 0 ? rate : null;
}

/** Some restaurants have the full address in the first line, so the city is not added twice. */
function addressText({ addressLines, city, state, zip }: ContactAnswer) {
  const street = addressLines
    .map((line) => line.trim().replace(/,+$/, ''))
    .filter(Boolean)
    .join(', ');
  return zip && street.includes(zip) ? street : [street, city, `${state} ${zip}`].filter(Boolean).join(', ');
}
