import { Fragment, useRef, type ComponentRef, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { useIsSmallPhone } from '@/shared/hooks/useIsNarrow';
import type { OrderCharges } from '@/shared/contracts/cart';
import { Button, Icon, IconTile, InitialsLogo, RoundButton } from '@/shared/ui';
import { countText } from '@/shared/utils/countText';
import { money } from '@/shared/utils/money';

import { BillDetails } from '../components/BillDetails';
import { CartLineRow } from '../components/CartLineRow';
import { useCart } from '../hooks/useCart';
import { toBill } from '../models/bill';
import { itemCount, subtotal, type Cart, type CartLine } from '../models/cart';

type Props = {
  /** Under the restaurant's name: the time and the place. */
  details?: ReactNode;
  /** null while the restaurant loads. */
  charges: OrderCharges | null;
  isDelivery: boolean;
  /** Why this cart cannot be ordered now. Then checkout is off. */
  problem?: ReactNode;
  onBack: () => void;
  onAddItems: () => void;
  onEdit: (line: CartLine) => void;
  onCheckout: () => void;
};

/** The dishes of one restaurant, with their quantities and the bill. */
export function CartPage({ onBack, ...props }: Props) {
  const cart = useCart((state) => state.cart);
  if (!cart) return <EmptyCartPage onBack={onBack} />;
  const details = `${cart.restaurant.name} · ${countText(itemCount(cart), 'item')}`;

  return (
    <CartFrame details={details} onBack={onBack}>
      <FilledCart cart={cart} {...props} />
    </CartFrame>
  );
}

export function EmptyCartPage({ onBack }: { onBack: () => void }) {
  return (
    <CartFrame onBack={onBack}>
      <EmptyCart onBack={onBack} />
    </CartFrame>
  );
}

type FrameProps = { details?: string; onBack: () => void; children: ReactNode };

function CartFrame({ details, onBack, children }: FrameProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <RoundButton icon="back" label="Back" onPress={onBack} />
        <View style={styles.texts}>
          <Text style={styles.title} accessibilityRole="header">
            Your cart
          </Text>
          {details && (
            <Text style={styles.small} numberOfLines={2}>
              {details}
            </Text>
          )}
        </View>
      </View>
      {children}
    </View>
  );
}

type FilledCartProps = Omit<Props, 'onBack'> & { cart: Cart };

function FilledCart({
  cart,
  details,
  charges,
  isDelivery,
  problem,
  onAddItems,
  onEdit,
  onCheckout,
}: FilledCartProps) {
  const setQuantity = useCart((state) => state.setQuantity);
  const setNote = useCart((state) => state.setNote);
  const isSmallPhone = useIsSmallPhone();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { restaurant, lines, note } = cart;
  const cardBottom = useRef(0);
  const pageHeight = useRef(0);
  const bill = charges && toBill(cart, charges, isDelivery);

  /** The note is at the bottom of the first card. */
  const showNote = () =>
    scrollRef.current?.scrollTo({ y: Math.max(0, cardBottom.current + 16 - pageHeight.current) });

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <ScrollView
        ref={scrollRef}
        onLayout={(event) => (pageHeight.current = event.nativeEvent.layout.height)}
        style={styles.page}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {problem && <View style={styles.problem}>{problem}</View>}
        <View
          style={styles.card}
          onLayout={({ nativeEvent: { layout } }) => (cardBottom.current = layout.y + layout.height)}
        >
          <View style={styles.restaurant}>
            <InitialsLogo name={restaurant.name} size={48} />
            <View style={styles.texts}>
              <View style={styles.nameRow}>
                <Text style={[styles.name, styles.restaurantName]}>{restaurant.name}</Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={10}
                  onPress={onAddItems}
                  style={({ pressed }) => pressed && styles.pressed}
                >
                  <Text style={styles.addItems}>+ Add items</Text>
                </Pressable>
              </View>
              {details}
            </View>
          </View>

          {lines.map((line, index) => (
            <Fragment key={line.id}>
              {index > 0 && <View style={styles.divider} />}
              <CartLineRow
                line={line}
                currency={restaurant.currency}
                canAdd={!problem}
                onEdit={() => onEdit(line)}
                onChange={(quantity) => setQuantity(line.id, quantity)}
              />
            </Fragment>
          ))}

          <Text style={styles.label}>Note for the restaurant (optional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            // Waits until the keyboard is open, then shows the box above it.
            onFocus={() => setTimeout(showNote, 300)}
            placeholder="e.g. Please don’t add cutlery"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Note for the restaurant, optional"
            maxLength={250}
            style={styles.input}
          />
        </View>
        {bill && <BillDetails bill={bill} charges={charges} currency={restaurant.currency} />}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.texts}>
          <Text style={styles.total}>
            {money(restaurant.currency, bill ? bill.total : subtotal(cart))}
          </Text>
          <Text style={[styles.hint, isSmallPhone && styles.smallHint]}>
            {bill ? bill.includedText : 'Before taxes and fees'}
          </Text>
        </View>
        <View style={!isSmallPhone && styles.checkout}>
          <Button title="Proceed to checkout" disabled={Boolean(problem)} onPress={onCheckout} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function EmptyCart({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.empty}>
      <IconTile color={colors.primarySoft} size={72} round>
        <Icon name="cart" size={30} color={colors.primary} />
      </IconTile>
      <Text style={styles.name}>Your cart is empty</Text>
      <Text style={[styles.small, styles.emptyText]}>
        Add dishes from a restaurant to start an order.
      </Text>
      <Button title="Go back" variant="outline" onPress={onBack} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderColor: colors.divider,
  },
  texts: { flex: 1 },
  title: { fontFamily: fonts.extraBold, fontSize: 19, lineHeight: 26, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  page: { flex: 1 },
  content: { padding: 16 },
  card: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  problem: { marginBottom: 12 },
  restaurant: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  name: { fontFamily: fonts.extraBold, fontSize: 16, lineHeight: 23, color: colors.text },
  // On a small phone "+ Add items" goes under the name.
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 10 },
  restaurantName: { flexGrow: 1, flexShrink: 1, flexBasis: 140 },
  addItems: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.primary },
  pressed: { opacity: 0.6 },
  divider: { height: 1, backgroundColor: colors.divider },
  label: { marginTop: 12, fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  input: {
    minHeight: 48,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  total: { fontFamily: fonts.extraBold, fontSize: 18, lineHeight: 25, color: colors.text },
  hint: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  smallHint: { fontSize: 11, lineHeight: 16 },
  checkout: { flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32 },
  emptyText: { marginBottom: 8, textAlign: 'center' },
});
