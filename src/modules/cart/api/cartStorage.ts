import { File, Paths } from 'expo-file-system';

import type { Cart } from '../models/cart';

// A file, because a big cart does not fit in the secure storage. It has nothing secret.
const cartFile = () => new File(Paths.document, 'cart.json');

export async function readCart(): Promise<Cart | null> {
  try {
    const file = cartFile();
    if (!file.exists) return null;
    const cart = JSON.parse(await file.text()) as Partial<Cart> | null;
    return cart?.restaurant?.storeId && cart.lines?.length ? (cart as Cart) : null;
  } catch {
    return null; // A damaged file must never stop the app from opening.
  }
}

/** Not async, so quick taps on + are saved in the right order. */
export function writeCart(cart: Cart | null) {
  const file = cartFile();
  if (cart) file.writeSync(JSON.stringify(cart));
  else if (file.exists) file.delete();
}
