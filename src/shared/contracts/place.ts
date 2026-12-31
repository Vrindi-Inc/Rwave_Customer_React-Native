/** Where an order goes. A part is missing when the phone does not know it. */
export type DeliveryPlace = {
  zip?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};
