import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { RoundButton } from './RoundButton';

type CartProps = { cartCount: number; onCart: () => void };
type TopBarProps = CartProps & { onNotifications: () => void };
type TitleBarProps = CartProps & { title: string };

/** Home: logo, bell and cart. */
export function TopBar({ cartCount, onNotifications, onCart }: TopBarProps) {
  return (
    <View style={styles.bar}>
      <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
      <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
        Restaurant<Text style={styles.nameAccent}>Wave</Text>
      </Text>
      <RoundButton icon="bell" label="Notifications" onPress={onNotifications} />
      <RoundButton icon="cart" label="Cart" count={cartCount} onPress={onCart} />
    </View>
  );
}

/** Other pages: the page title and the cart. */
export function TitleBar({ title, cartCount, onCart }: TitleBarProps) {
  return (
    <View style={styles.bar}>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      <RoundButton icon="cart" label="Cart" count={cartCount} onPress={onCart} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { width: 38, height: 38 },
  name: {
    flex: 1,
    marginLeft: -2,
    fontFamily: fonts.extraBold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.brandBlue,
  },
  title: { flex: 1, fontFamily: fonts.extraBold, fontSize: 20, lineHeight: 28, color: colors.text },
  nameAccent: { color: colors.brandGreen },
});
