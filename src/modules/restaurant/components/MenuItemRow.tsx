import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { QuantityStepper } from '@/shared/ui';

import { itemChoices, itemPrice, tidy, type MenuItem } from '../models/menu';

type Props = {
  item: MenuItem;
  currency: string;
  /** How many are in the cart. */
  quantity: number;
  /** False outside the delivery area. The customer can still look and remove. */
  canAdd: boolean;
  onOpen: (item: MenuItem) => void;
  onChange: (item: MenuItem, by: 1 | -1) => void;
};

export const MenuItemRow = memo(function MenuItemRow({
  item,
  currency,
  quantity,
  canAdd,
  onOpen,
  onChange,
}: Props) {
  const price = itemPrice(item, currency);
  const choices = itemChoices(item);
  const name = tidy(item.name);
  const open = () => onOpen(item);

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityHint="Shows the item"
        disabled={!item.isAvailable}
        onPress={open}
        style={styles.texts}
      >
        <Text style={styles.name}>{name}</Text>
        {price && (
          <Text style={styles.price}>
            {price.isFrom && <Text style={styles.from}>FROM </Text>}
            {price.text}
          </Text>
        )}
        {item.description && (
          <Text style={styles.text} numberOfLines={2}>
            {tidy(item.description)}
          </Text>
        )}
        {choices !== '' && <Text style={styles.choices}>{choices}</Text>}
      </Pressable>
      {quantity > 0 && (
        <QuantityStepper
          value={quantity}
          min={0}
          max={canAdd ? 99 : quantity}
          itemName={name}
          variant="filled"
          onChange={(next) => onChange(item, next > quantity ? 1 : -1)}
        />
      )}
      {quantity === 0 && item.isAvailable && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${name}`}
          accessibilityState={{ disabled: !canAdd }}
          disabled={!canAdd}
          hitSlop={4}
          onPress={open}
          style={({ pressed }) => [styles.add, pressed && styles.pressed, !canAdd && styles.disabled]}
        >
          <Text style={styles.addText}>ADD</Text>
          {/* A character, because a picture on every row makes a big menu slow. */}
          <Text style={styles.plus}>+</Text>
        </Pressable>
      )}
      {quantity === 0 && !item.isAvailable && <Text style={styles.text}>Not available</Text>}
    </View>
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: colors.divider,
  },
  texts: { flex: 1, gap: 3 },
  name: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.text },
  price: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  from: { fontSize: 11, color: colors.textMuted },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  choices: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  add: {
    width: 96,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.pressed },
  disabled: { opacity: 0.4 },
  addText: { fontFamily: fonts.extraBold, fontSize: 14, lineHeight: 20, color: colors.primary },
  plus: {
    // The font draws + a little lower than the middle of the capitals.
    marginTop: -3,
    fontFamily: fonts.extraBold,
    fontSize: 18,
    lineHeight: 20,
    color: colors.primary,
  },
});
