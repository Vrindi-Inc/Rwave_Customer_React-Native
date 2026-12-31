import { useMemo } from 'react';
import { create } from 'zustand';

import type { CartItem, CartRestaurant } from '@/shared/contracts/cart';

import { readCart, writeCart } from '../api/cartStorage';
import {
  addItem,
  changeQuantity,
  itemCount,
  itemQuantities,
  replaceLine,
  type Cart,
} from '../models/cart';

type CartState = {
  /** null when the cart is empty. */
  cart: Cart | null;
  restore: () => Promise<void>;
  /** A dish from another restaurant replaces the cart, so ask the customer first. */
  add: (restaurant: CartRestaurant, item: CartItem) => void;
  replace: (lineId: string, item: CartItem) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  setNote: (note: string) => void;
  clear: () => void;
};

/** The dishes the customer wants to order. Kept on the phone, also after a restart. */
export const useCart = create<CartState>()((set, get) => {
  const save = (cart: Cart | null) => {
    set({ cart });
    try {
      writeCart(cart);
    } catch (cause) {
      // The cart still works until the app is closed.
      console.warn('Saving the cart failed', cause);
    }
  };
  const change = (next: (cart: Cart) => Cart | null) => {
    const { cart } = get();
    if (cart) save(next(cart));
  };

  return {
    cart: null,

    /** Runs at app start. */
    restore: async () => set({ cart: await readCart() }),

    add: (restaurant, item) => save(addItem(get().cart, restaurant, item)),
    replace: (lineId, item) => change((cart) => replaceLine(cart, lineId, item)),
    setQuantity: (lineId, quantity) => change((cart) => changeQuantity(cart, lineId, quantity)),
    setNote: (note) => change((cart) => ({ ...cart, note })),

    /** Runs at sign out. */
    clear: () => save(null),
  };
});

/** For the number on the cart button. */
export const useCartCount = () => useCart((state) => itemCount(state.cart));

/** For the menu: how many of each item are in the cart. */
export function useItemQuantities(storeId: string) {
  const cart = useCart((state) => state.cart);
  return useMemo(() => itemQuantities(cart, storeId), [cart, storeId]);
}
