import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon, type IconName } from './Icon';

type Props = { onNotifications: () => void; onCart: () => void };

/** Home: logo, bell and cart. */export function TopBar({ onNotifications, onCart }: Props) {
  return (
    <View style={styles.bar}>
      <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
      <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
        Restaurant<Text style={styles.nameAccent}>Wave</Text>
      </Text>
      <RoundButton icon="bell" label="Notifications" onPress={onNotifications} />
      <RoundButton icon="cart" label="Cart" onPress={onCart} />
    </View>
  );
}

/** Other pages: the page title and the cart. */
export function TitleBar({ title, onCart }: { title: string; onCart: () => void }) {
  return (
    <View style={styles.bar}>
      <Text style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </Text>
      <RoundButton icon="cart" label="Cart" onPress={onCart} />
    </View>
  );
}

type RoundButtonProps = { icon: IconName; label: string; onPress: () => void };

export function RoundButton({ icon, label, onPress }: RoundButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && styles.roundPressed]}
    >
      <Icon name={icon} size={20} color={colors.text} />
    </Pressable>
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
  round: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  roundPressed: { backgroundColor: colors.pressed },
});
