import { ActivityIndicator, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import type { CartItem } from '@/shared/contracts/cart';
import { BottomSheet, LoadFailed } from '@/shared/ui';

import { useRestaurantPage } from '../hooks/useRestaurantPage';
import type { ChosenOrder } from '../models/waitTime';
import { ItemSheet } from './ItemSheet';

type Props = {
  storeId: string;
  /** The item as it is in the cart. */
  cartItem: CartItem;
  order: ChosenOrder | null;
  onSave: (item: CartItem) => void;
  onClose: () => void;
};

/** The item pop-up for a dish that is already in the cart. It loads the menu when needed. */
export function EditItemSheet({ storeId, cartItem, order, onSave, onClose }: Props) {
  const { details, sections, hasFailed, reload } = useRestaurantPage(storeId);
  const item = sections?.flatMap(({ items }) => items).find(({ key }) => key === cartItem.itemKey);

  if (details && item?.isAvailable) {
    return (
      <ItemSheet
        item={item}
        restaurant={details}
        order={order}
        cartItem={cartItem}
        onDone={onSave}
        onClose={onClose}
      />
    );
  }

  const isGone = sections !== undefined && !item?.isAvailable;
  return (
    <BottomSheet visible title={cartItem.name} onClose={onClose}>
      {isGone && <Text style={styles.text}>This dish is not available now. You can remove it.</Text>}
      {!isGone && hasFailed && <LoadFailed text="We could not load this dish." onRetry={reload} />}
      {!isGone && !hasFailed && <ActivityIndicator color={colors.primary} style={styles.loading} />}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },
  loading: { marginVertical: 32 },
});
