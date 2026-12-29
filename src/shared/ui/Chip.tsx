import { Pressable, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

type Props = { title: string; selected?: boolean; onPress: () => void };

export function Chip({ title, selected = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={title}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && styles.pressed, selected && styles.selected]}
    >
      <Text style={[styles.title, selected && styles.selectedTitle]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 15,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.pressed },
  selected: { borderColor: colors.brandBlue, backgroundColor: colors.brandBlueSoft },
  title: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  selectedTitle: { color: colors.brandBlue },
});
