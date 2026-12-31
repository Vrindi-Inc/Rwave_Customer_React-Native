import type { OrderCharges } from '@/shared/contracts/cart';

import { cents, subtotal, type Cart } from './cart';

export type Bill = {
  itemTotal: number;
  /** null for a pickup, and for a delivery without a fee. */
  deliveryFee: number | 'unknown' | null;
  tax: number | 'unknown';
  /** Without the unknown parts. */
  total: number;
  /** "To pay", or "Total before tax" when a part is unknown. */
  totalLabel: string;
  /** Beside the checkout button: "Including tax & fees". It never names a part that is not in the total. */
  includedText: string;
};

/** The tax is on the dishes only, not on the delivery fee. */
export function toBill(cart: Cart, { deliveryFee, taxRate }: OrderCharges, isDelivery: boolean): Bill {
  const items = cents(subtotal(cart));
  const fee = isDelivery && deliveryFee !== null ? cents(deliveryFee) : 0;
  const tax = Math.round((items * (taxRate ?? 0)) / 100);
  const isFeeUnknown = isDelivery && deliveryFee === null;
  const hasFee = fee > 0;
  const unknown = [isFeeUnknown && 'delivery', taxRate === null && 'tax'].filter(Boolean);

  const totalLabel = unknown.length > 0 ? `Total before ${unknown.join(' and ')}` : 'To pay';

  let includedText = totalLabel;
  if (unknown.length === 0) includedText = hasFee ? 'Including tax & fees' : 'Including tax';
  else if (hasFee) includedText = 'Including fees, before tax';

  return {
    itemTotal: items / 100,
    deliveryFee: isFeeUnknown ? 'unknown' : hasFee ? fee / 100 : null,
    tax: taxRate === null ? 'unknown' : tax / 100,
    total: (items + fee + tax) / 100,
    totalLabel,
    includedText,
  };
}
