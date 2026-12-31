import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon } from './Icon';

type Props = {
  value: number;
  /** 0 when the last "one less" removes the item. */
  min: number;
  max: number;
  /** Read out loud, so a list with several items stays clear. */
  itemName: string;
  /** small: in the cart. filled: on the menu, in the place of the ADD button. */
  variant?: 'normal' | 'small' | 'filled';
  onChange: (value: number) => void;
};

/** − 2 + */
export function QuantityStepper({ value, min, max, itemName, variant = 'normal', onChange }: Props) {
  const color = variant === 'filled' ? colors.onPrimary : colors.primary;

  return (
    <View style={[styles.stepper, variant !== 'normal' && styles[variant]]}>
      <StepButton
        icon="minus"
        label={value === 1 && min === 0 ? `Remove ${itemName}` : `One less ${itemName}`}
        disabled={value <= min}
        color={color}
        onPress={() => onChange(value - 1)}
      />
      <Text style={[styles.value, { color }]} accessibilityLabel={`Quantity ${value}`}>
        {value}
      </Text>
      <StepButton
        icon="plus"
        label={`One more ${itemName}`}
        disabled={value >= max}
        color={color}
        onPress={() => onChange(value + 1)}
      />
    </View>
  );
}

type StepButtonProps = {
  icon: 'minus' | 'plus';
  label: string;
  disabled: boolean;
  color: string;
  onPress: () => void;
};

function StepButton({ icon, label, disabled, color, onPress }: StepButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={{ top: 5, bottom: 5 }}
      onPress={onPress}
      style={[styles.step, disabled && styles.stepDisabled]}
    >
      <Icon name={icon} size={16} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stepper: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  small: { height: 36, borderRadius: 10 },
  filled: {
    width: 96,
    height: 40,
    borderRadius: 10,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  step: { flexGrow: 1, width: 36, height: '100%', alignItems: 'center', justifyContent: 'center' },
  stepDisabled: { opacity: 0.35 },
  value: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
  },
});
