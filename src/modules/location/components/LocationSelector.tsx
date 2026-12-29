import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import { useLocation } from '../hooks/useLocation';

/** The location line in the header. */
export function LocationSelector() {
  const selected = useLocation((state) => state.selected);
  const openSheet = useLocation((state) => state.openSheet);
  const label = selected?.label ?? 'Location not set';
  const name = selected?.name ?? 'Set your location';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${name}`}
      accessibilityHint="Opens the location choices"
      onPress={openSheet}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.pin}>
        <Icon name="pin" size={16} color={colors.primary} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        <View style={styles.valueRow}>
          <Text style={styles.value} numberOfLines={1}>
            {name}
          </Text>
          <Icon name="chevronDown" size={16} color={colors.text} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  pressed: { opacity: 0.6 },
  pin: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
  },
  texts: { flex: 1 },
  label: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16, color: colors.textMuted },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  value: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
});
