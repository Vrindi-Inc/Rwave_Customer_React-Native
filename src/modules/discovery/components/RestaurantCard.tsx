import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import { cityText, initials, type Restaurant } from '../models/restaurant';

type Props = { restaurant: Restaurant; onPress: () => void };

export function RestaurantCard({ restaurant, onPress }: Props) {
  const isOpen = restaurant.acceptingOrdersStatus === 'Open';
  const services = [
    restaurant.isDeliveryEnabled && 'Delivery',
    restaurant.isPickupEnabled && 'Pickup',
  ].filter(Boolean);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens the restaurant"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {/* The API has no photo and no logo yet, so the card shows an icon and the initials. */}
      <View style={[styles.photo, !isOpen && styles.closed]}>
        {isOpen ? (
          <Icon name="store" size={48} color={colors.primary} />
        ) : (
          <Text style={styles.closedText}>Closed now</Text>
        )}
      </View>
      <View style={styles.body}>
        <View style={styles.logo}>
          <Text style={styles.initials} maxFontSizeMultiplier={1.2}>
            {initials(restaurant.displayName)}
          </Text>
        </View>
        <View style={styles.texts}>
          <Text style={styles.name} numberOfLines={2}>
            {restaurant.displayName}
          </Text>
          {services.length > 0 && <Text style={styles.text}>{services.join(' · ')}</Text>}
          <View style={styles.place}>
            <Icon name="pin" size={14} color={colors.primary} />
            <Text style={styles.city} numberOfLines={1}>
              {restaurant.city ?? cityText(restaurant)}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.8 },
  photo: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  closed: { backgroundColor: colors.textMuted },
  closedText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.surface },
  body: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingBottom: 14 },
  logo: {
    width: 54,
    height: 54,
    marginTop: -18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.brandBlue,
  },
  initials: { fontFamily: fonts.extraBold, fontSize: 17, lineHeight: 23, color: colors.surface },
  texts: { flex: 1, paddingTop: 12, gap: 2 },
  name: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.text },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  place: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  city: { flex: 1, fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
});
