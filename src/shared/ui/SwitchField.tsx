import { StyleSheet, Switch, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

type Props = { label: string; value: boolean; onChange: (value: boolean) => void; disabled?: boolean };

/** A question the customer answers with on or off. */
export function SwitchField({ label, value, onChange, disabled }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        trackColor={{ false: colors.divider, true: colors.brandBlue }}
        thumbColor={colors.surface}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { flex: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
});
