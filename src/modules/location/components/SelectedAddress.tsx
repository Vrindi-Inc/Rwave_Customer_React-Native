import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon, IconTile } from '@/shared/ui';

import { useLocation } from '../hooks/useLocation';

/** The address in use. A tap opens the location choices. Nothing until a location is set. */
export function SelectedAddress() {
  const selected = useLocation((state) => state.selected);
  const openSheet = useLocation((state) => state.openSheet);
  if (!selected) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${selected.label}. ${selected.name}`}
      accessibilityHint="Opens the location choices"
      onPress={openSheet}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <IconTile color={colors.primarySoft} size={42} round>
        <Icon name="pin" size={20} color={colors.primary} />
      </IconTile>
      <View style={styles.texts}>
        <Text style={styles.label}>{selected.label}</Text>
        <Text style={styles.name}>{selected.name}</Text>
      </View>
      <Text style={styles.change}>Change</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.6 },
  texts: { flex: 1, gap: 2 },
  label: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.text },
  name: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  change: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.primary },
});
