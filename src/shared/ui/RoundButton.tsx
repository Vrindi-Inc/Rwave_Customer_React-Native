import { Pressable, StyleSheet } from 'react-native';

import { colors } from '@/core/theme/colors';

import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** On a pop-up: a smaller button in this colour, without a border. */
  color?: string;
};

export function RoundButton({ icon, label, onPress, color }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={color ? 4 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        color ? [styles.small, { backgroundColor: color }] : styles.outlined,
        pressed && (color ? styles.smallPressed : styles.pressed),
      ]}
    >
      <Icon name={icon} size={20} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  outlined: { borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  pressed: { backgroundColor: colors.pressed },
  small: { width: 40, height: 40, borderRadius: 20 },
  smallPressed: { opacity: 0.6 },
});
