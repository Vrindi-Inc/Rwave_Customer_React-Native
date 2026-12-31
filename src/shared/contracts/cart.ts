/** The restaurant of a cart. */
export type CartRestaurant = {
  storeId: string;
  name: string;
  currency: string;
  /** The lowest amount for a delivery. null without a minimum. */
  minimumDelivery: number | null;
};

/** What the restaurant adds to the price of the dishes. */
export type OrderCharges = {
  /** 0 without a fee. null when it depends on the distance. */
  deliveryFee: number | null;
  /** 6.25 is 6.25%. null when the API does not send it. */
  taxRate: number | null;
  /** "MA" */
  state: string;
};

/** A menu item as the customer chose it. The menu makes it, and the cart keeps it. */
export type CartItem = {
  itemKey: string;
  name: string;
  /** null for an item without variants. */
  variantKey: string | null;
  options: { groupKey: string; key: string }[];
  /** "Chicken". Empty when there was no variant to choose. */
  variantName: string;
  /** "Lamb, Garlic Nan". Empty without options. */
  optionsText: string;
  instructions: string;
  /** One item, with its options. The API must check it again at checkout. */
  unitPrice: number;
  quantity: number;
};
