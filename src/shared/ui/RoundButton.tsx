import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** On a pop-up: a smaller button in this colour, without a border. */
  color?: string;
  /** A number on the corner, such as the items in the cart. Nothing for 0. */
  count?: number;
};

export function RoundButton({ icon, label, onPress, color, count = 0 }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? `${label}, ${count}` : label}
      hitSlop={color ? 4 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        color ? [styles.small, { backgroundColor: color }] : styles.outlined,
        pressed && (color ? styles.smallPressed : styles.pressed),
      ]}
    >
      <Icon name={icon} size={20} color={colors.text} />
      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.count} maxFontSizeMultiplier={1.1}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  outlined: { borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  pressed: { backgroundColor: colors.pressed },
  small: { width: 40, height: 40, borderRadius: 20 },
  smallPressed: { opacity: 0.6 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  count: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 15, color: colors.onPrimary },
});
