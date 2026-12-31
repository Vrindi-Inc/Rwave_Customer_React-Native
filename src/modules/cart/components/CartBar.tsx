import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { useIsSmallPhone } from '@/shared/hooks/useIsNarrow';
import { Icon, InitialsLogo } from '@/shared/ui';
import { countText } from '@/shared/utils/countText';
import { money } from '@/shared/utils/money';

import { useCart } from '../hooks/useCart';
import { itemCount, missingForDelivery, subtotal } from '../models/cart';

type Props = {
  /** Then the bar also tells what is missing for the minimum order. */
  isDelivery: boolean;
  onOpen: () => void;
};

/** "2 items · $13.98" with the way to the cart. Nothing while the cart is empty. */
export function CartBar({ isDelivery, onOpen }: Props) {
  const isSmallPhone = useIsSmallPhone();
  const cart = useCart((state) => state.cart);
  if (!cart) return null;

  const { name, currency } = cart.restaurant;
  const missing = isDelivery ? missingForDelivery(cart) : 0;
  const count = `${countText(itemCount(cart), 'item')} · ${money(currency, subtotal(cart))}`;
  const missingText = missing > 0 ? `Add ${money(currency, missing)} for delivery` : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={['View cart', count, name, missingText].filter(Boolean).join(', ')}
      onPress={onOpen}
      style={({ pressed }) => [styles.bar, isSmallPhone && styles.smallBar, pressed && styles.pressed]}
    >
      <InitialsLogo name={name} size={isSmallPhone ? 32 : 38} outlined />
      <View style={styles.texts}>
        <Text style={[styles.count, isSmallPhone && styles.smallCount]}>{count}</Text>
        <Text style={[styles.name, isSmallPhone && styles.smallName]} numberOfLines={2}>
          {missingText ?? name}
        </Text>
      </View>
      <View style={styles.view}>
        <Text style={styles.viewText}>View cart</Text>
        <Icon name="chevronRight" size={15} color={colors.brandBlue} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 12,
    marginVertical: 8,
    padding: 10,
    borderRadius: 16,
    backgroundColor: colors.brandBlue,
  },
  smallBar: { gap: 8 },
  smallCount: { fontSize: 13, lineHeight: 19 },
  smallName: { fontSize: 11, lineHeight: 16 },
  pressed: { opacity: 0.9 },
  texts: { flex: 1 },
  count: { fontFamily: fonts.extraBold, fontSize: 14, lineHeight: 20, color: colors.surface },
  name: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.surface },
  view: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 14,
    paddingRight: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  viewText: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.brandBlue },
});
