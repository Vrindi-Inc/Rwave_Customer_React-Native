import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
}: Props) {
  const isPrimary = variant === 'primary';
  const isBlocked = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      disabled={isBlocked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? styles.primary : styles.outline,
        pressed && (isPrimary ? styles.primaryPressed : styles.outlinePressed),
        disabled && !loading && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.onPrimary : colors.text} />
      ) : (
        <>
          {icon}
          <Text style={[styles.title, isPrimary && styles.primaryTitle]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    borderRadius: 14,
  },
  primary: {
    backgroundColor: colors.primary,
    boxShadow: '0px 6px 16px rgba(212, 72, 30, 0.25)',
  },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  outline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  outlinePressed: { backgroundColor: colors.pressed },
  disabled: { opacity: 0.5 },
  title: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: colors.text },
  primaryTitle: { color: colors.onPrimary },
});
