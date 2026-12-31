import { ConfirmDialog, DialogBold } from '@/shared/ui';
import { countText } from '@/shared/utils/countText';

import { useCart } from '../hooks/useCart';
import { itemCount } from '../models/cart';

type Props = {
  itemName: string;
  restaurantName: string;
  onKeep: () => void;
  onClear: () => void;
};

/** Only one restaurant at a time: before a dish from another one, the customer decides. */
export function NewCartDialog({ itemName, restaurantName, onKeep, onClear }: Props) {
  const cart = useCart((state) => state.cart);
  if (!cart) return null;

  return (
    <ConfirmDialog
      title="Start a new cart?"
      cancelTitle="Keep my cart"
      confirmTitle="Clear cart & add"
      onCancel={onKeep}
      onConfirm={onClear}
    >
      Your cart has {countText(itemCount(cart), 'item')} from{' '}
      <DialogBold>{cart.restaurant.name}</DialogBold>. You can order from one restaurant at a time —
      clear it and add <DialogBold>{itemName}</DialogBold> from {restaurantName}?
    </ConfirmDialog>
  );
}
