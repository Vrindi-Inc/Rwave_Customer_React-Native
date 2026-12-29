import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/core/theme/colors';
import { TitleBar, TopBar } from '@/shared/ui';

// Temporary, until notifications and cart are built.
const showComingSoon = () => Alert.alert('Coming soon');

/** Stays on top. Home shows the logo bar. Other pages give a title, and show it with the cart. */
export function AppHeader({ title }: { title?: string }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      {title ? (
        <TitleBar title={title} onCart={showComingSoon} />
      ) : (
        <TopBar onNotifications={showComingSoon} onCart={showComingSoon} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, backgroundColor: colors.background },
});
