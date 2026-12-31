import { useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/core/theme/colors';
import { useCartCount } from '@/modules/cart';
import { TitleBar, TopBar } from '@/shared/ui';

// Temporary, until notifications are built.
const showComingSoon = () => Alert.alert('Coming soon');

/** Stays on top. Home shows the logo bar. Other pages give a title, and show it with the cart. */
export function AppHeader({ title }: { title?: string }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const cartCount = useCartCount();
  const openCart = () => router.navigate('/cart');

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      {title ? (
        <TitleBar title={title} cartCount={cartCount} onCart={openCart} />
      ) : (
        <TopBar cartCount={cartCount} onNotifications={showComingSoon} onCart={openCart} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, backgroundColor: colors.background },
});
