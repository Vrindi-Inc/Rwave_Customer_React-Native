import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NO_INTERNET_MESSAGE, useIsOffline } from '@/core/network/network';
import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

/** Shown under every page while there is no internet. Disappears when it is back. */
export function OfflineBanner() {
  const insets = useSafeAreaInsets();
  const isOffline = useIsOffline();

  if (!isOffline) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.banner, { paddingBottom: insets.bottom + 12 }]}
    >
      <Text style={styles.title}>No internet</Text>
      <Text style={styles.message}>{NO_INTERNET_MESSAGE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingTop: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
    backgroundColor: colors.text,
  },
  title: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: colors.surface },
  message: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.surface,
  },
});
