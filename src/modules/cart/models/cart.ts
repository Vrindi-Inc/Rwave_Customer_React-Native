import type { CartItem, CartRestaurant } from '@/shared/contracts/cart';

export type CartLine = CartItem & { id: string };

/** Dishes from one restaurant. An empty cart is null, so it belongs to no restaurant. */
export type Cart = {
  restaurant: CartRestaurant;
  lines: CartLine[];
  /** For the whole order, such as "No cutlery". */
  note: string;
};

export const MAX_QUANTITY = 99;

/** The same dish with the same choices and instructions is one line. */
function lineId({ itemKey, variantKey, options, instructions }: CartItem) {
  const chosen = options.map(({ groupKey, key }) => `${groupKey}:${key}`).sort();
  return JSON.stringify([itemKey, variantKey, chosen, instructions]);
}

/** Only one restaurant at a time: a dish from another restaurant starts a new cart. */
export function addItem(cart: Cart | null, restaurant: CartRestaurant, item: CartItem): Cart {
  const isSame = cart?.restaurant.storeId === restaurant.storeId;
  const lines = isSame ? cart.lines : [];
  const note = isSame ? cart.note : '';
  const line = { ...item, id: lineId(item) };
  const same = lines.find(({ id }) => id === line.id);
  if (!same) return { restaurant, note, lines: [...lines, line] };

  const quantity = Math.min(same.quantity + item.quantity, MAX_QUANTITY);
  // The newest price counts.
  const next = { ...line, quantity };
  return { restaurant, note, lines: lines.map((old) => (old === same ? next : old)) };
}

/** After Edit. When the changed dish is already in the cart, the two become one line. */
export function replaceLine(cart: Cart, id: string, item: CartItem): Cart {
  const line = { ...item, id: lineId(item) };
  const twin = cart.lines.find((old) => old.id === line.id && old.id !== id);
  const quantity = Math.min(line.quantity + (twin?.quantity ?? 0), MAX_QUANTITY);
  const lines = cart.lines
    .filter((old) => old !== twin)
    .map((old) => (old.id === id ? { ...line, quantity } : old));
  return { ...cart, lines };
}

/** 0 removes the line. Without lines there is no cart. */
export function changeQuantity(cart: Cart, id: string, quantity: number): Cart | null {
  const lines = cart.lines
    .map((line) => (line.id === id ? { ...line, quantity: Math.min(quantity, MAX_QUANTITY) } : line))
    .filter((line) => line.quantity > 0);
  return lines.length > 0 ? { ...cart, lines } : null;
}

export function itemCount(cart: Cart | null) {
  return cart?.lines.reduce((count, { quantity }) => count + quantity, 0) ?? 0;
}

/** How many of each menu item are in the cart of this restaurant. */
export function itemQuantities(cart: Cart | null, storeId: string) {
  const quantities: Record<string, number> = {};
  if (cart?.restaurant.storeId !== storeId) return quantities;
  for (const { itemKey, quantity } of cart.lines) {
    quantities[itemKey] = (quantities[itemKey] ?? 0) + quantity;
  }
  return quantities;
}

export const cents = (amount: number) => Math.round(amount * 100);

/** Counted in cents, so many small prices do not add up to a wrong cent. */
export function linePrice({ unitPrice, quantity }: CartLine) {
  return (cents(unitPrice) * quantity) / 100;
}

export function subtotal({ lines }: Cart) {
  return lines.reduce((sum, line) => sum + cents(linePrice(line)), 0) / 100;
}

/** What is missing for a delivery. 0 when it is enough, or when there is no minimum. */
export function missingForDelivery(cart: Cart) {
  return Math.max(0, cents(cart.restaurant.minimumDelivery ?? 0) - cents(subtotal(cart))) / 100;
}
