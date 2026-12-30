import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { itemChoices, itemPrice, tidy, type MenuItem } from '../models/menu';

type Props = { item: MenuItem; currency: string; onOpen: (item: MenuItem) => void };

export const MenuItemRow = memo(function MenuItemRow({ item, currency, onOpen }: Props) {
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
      {item.isAvailable ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Add ${name}`}
          hitSlop={4}
          onPress={open}
          style={({ pressed }) => [styles.add, pressed && styles.pressed]}
        >
          <Text style={styles.addText}>ADD</Text>
          {choices !== '' && <Text style={styles.plus}>+</Text>}
        </Pressable>
      ) : (
        <Text style={styles.text}>Not available</Text>
      )}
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
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.pressed },
  addText: { fontFamily: fonts.extraBold, fontSize: 14, lineHeight: 20, color: colors.primary },
  plus: {
    position: 'absolute',
    top: 1,
    right: 7,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.primary,
  },
});
