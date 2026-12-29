import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon, type IconName } from './Icon';

type Props = TextInputProps & { label: string; icon?: IconName; error?: string };

export function TextField({ label, icon, error, ...input }: Props) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, error && styles.boxError]}>
        {icon && <Icon name={icon} size={20} color={colors.textMuted} />}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          {...input}
        />
      </View>
      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  boxError: { borderColor: colors.error },
  input: { flex: 1, minWidth: 0, paddingVertical: 10, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  error: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.error },
});
