import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

/** Temporary page for a tab that is not built yet. */
export function EmptyPage({ children }: { children?: ReactNode }) {
  return (
    <View style={styles.page}>
      <Text style={styles.text}>Coming soon</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: colors.background,
  },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.textMuted },
});
