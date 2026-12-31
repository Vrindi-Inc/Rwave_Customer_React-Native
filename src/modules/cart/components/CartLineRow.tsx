import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { useIsSmallPhone } from '@/shared/hooks/useIsNarrow';
import { Icon, QuantityStepper } from '@/shared/ui';
import { money } from '@/shared/utils/money';

import { linePrice, MAX_QUANTITY, type CartLine } from '../models/cart';

type Props = {
  line: CartLine;
  currency: string;
  /** False outside the delivery area. The customer can still remove. */
  canAdd: boolean;
  onEdit: () => void;
  /** 0 removes the dish. */
  onChange: (quantity: number) => void;
};

export function CartLineRow({ line, currency, canAdd, onEdit, onChange }: Props) {
  const isSmallPhone = useIsSmallPhone();
  const { name, variantName, optionsText, instructions, quantity, unitPrice } = line;

  return (
    <View style={styles.row}>
      <View style={styles.texts}>
        <Text style={[styles.name, isSmallPhone && styles.smallName]}>{name}</Text>
        {(variantName !== '' || optionsText !== '') && (
          <Text style={styles.small}>
            <Text style={styles.variant}>{variantName}</Text>
            {variantName !== '' && optionsText !== '' && ' · '}
            {optionsText}
          </Text>
        )}
        {instructions !== '' && <Text style={styles.small}>“{instructions}”</Text>}
        <Text style={styles.small}>{money(currency, unitPrice)} each</Text>
        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${name}`}
            hitSlop={6}
            onPress={onEdit}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Icon name="edit" size={14} color={colors.brandBlue} />
            <Text style={styles.edit}>Edit</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${name}`}
            hitSlop={6}
            onPress={() => onChange(0)}
            style={({ pressed }) => [styles.action, pressed && styles.pressed]}
          >
            <Text style={styles.remove}>Remove</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.numbers}>
        <QuantityStepper
          value={quantity}
          min={0}
          max={canAdd ? MAX_QUANTITY : quantity}
          itemName={name}
          variant="small"
          onChange={onChange}
        />
        <Text style={styles.price}>{money(currency, linePrice(line))}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingVertical: 14 },
  texts: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.text },
  smallName: { fontSize: 14, lineHeight: 20 },
  variant: { fontFamily: fonts.bold, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  actions: { flexDirection: 'row', gap: 18, marginTop: 4 },
  action: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 5 },
  pressed: { opacity: 0.6 },
  edit: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.brandBlue },
  remove: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.error },
  numbers: { alignItems: 'flex-end', gap: 8 },
  price: { fontFamily: fonts.extraBold, fontSize: 15, lineHeight: 21, color: colors.text },
});
