import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { useIsSmallPhone } from '@/shared/hooks/useIsNarrow';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  size?: 'normal' | 'small';
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'normal',
  icon,
  loading = false,
  disabled = false,
}: Props) {
  const isPrimary = variant === 'primary';
  const isSmallPhone = useIsSmallPhone();
  const isBlocked = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      disabled={isBlocked}
      hitSlop={size === 'small' ? 4 : 0}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        size === 'small' && styles.small,
        isSmallPhone && styles.smallPhone,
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
          <Text
            style={[
              styles.title,
              isSmallPhone && styles.smallPhoneTitle,
              size === 'small' && styles.smallTitle,
              isPrimary && styles.primaryTitle,
            ]}
          >
            {title}
          </Text>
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
  small: { minHeight: 36, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10 },
  primary: {
    backgroundColor: colors.primary,
    boxShadow: '0px 6px 16px rgba(212, 72, 30, 0.25)',
  },
  primaryPressed: { backgroundColor: colors.primaryPressed },
  outline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  outlinePressed: { backgroundColor: colors.pressed },
  disabled: { opacity: 0.5 },
  title: {
    flexShrink: 1,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 22,
    color: colors.text,
  },
  smallPhone: { paddingHorizontal: 8 },
  smallPhoneTitle: { fontSize: 14, lineHeight: 20 },
  smallTitle: { fontSize: 13, lineHeight: 20 },
  primaryTitle: { color: colors.onPrimary },
});
