import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon, IconTile } from '@/shared/ui';

import { addressText, type Address, type AddressType } from '../models/location';

const pictures: Record<AddressType, string> = { home: '🏠', work: '💼', other: '📍' };

type Props = { address: Address; selected: boolean; onPress: () => void; onEdit: () => void };

/** One saved address: tap to use it, or tap the pencil to change it. */
export function AddressRow({ address, selected, onPress, onEdit }: Props) {
  const text = addressText(address);

  return (
    <View style={[styles.row, selected && styles.selected]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={`${address.label}${address.isDefault ? ', default' : ''}, ${text}`}
        onPress={onPress}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <IconTile color={colors.pressed}>
          <Text style={styles.emoji}>{pictures[address.type]}</Text>
        </IconTile>
        <View style={styles.texts}>
          <View style={styles.title}>
            <Text style={styles.label} numberOfLines={1}>
              {address.label}
            </Text>
            {address.isDefault && <Text style={styles.default}>Default</Text>}
          </View>
          <Text style={styles.text} numberOfLines={2}>
            {text}
          </Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Edit ${address.label}`}
        onPress={onEdit}
        style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
      >
        <Icon name="edit" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.brandBlue },
  pressed: { opacity: 0.6 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 12 },
  emoji: { fontSize: 15 },
  texts: { flex: 1 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  default: {
    paddingHorizontal: 8,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: colors.brandBlueSoft,
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 18,
    color: colors.brandBlue,
  },
  label: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  edit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
