import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import { initials } from '../models/restaurant';
import type { RestaurantDetails } from '../models/restaurantDetails';

type Props = { details: RestaurantDetails; children?: ReactNode };

/** The white card on top of the restaurant page. */
export function RestaurantInfo({ details, children }: Props) {
  const facts = [
    { value: details.prepMinutes, label: 'minutes' },
    { value: details.city, label: `${details.state} store` },
    { value: details.deliveryFee, label: 'delivery' },
    { value: details.minimumOrder, label: 'min. order' },
  ].filter((fact) => fact.value);
  const { deliveryDistance, deliveryZipCodes } = details;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        {/* The API has no logo yet, so the initials are shown. */}
        <View style={styles.logo}>
          <Text style={styles.initials} maxFontSizeMultiplier={1.2}>
            {initials(details.name)}
          </Text>
        </View>
        <View style={styles.texts}>
          <Text style={styles.name} accessibilityRole="header">
            {details.name}
          </Text>
          <View style={styles.row}>
            <Icon name="pin" size={14} color={colors.brandBlue} />
            <Text style={styles.store}>{details.city} store</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.badge, !details.isOpen && styles.closedBadge]}>
              {details.isOpen ? 'Open now' : 'Closed now'}
            </Text>
            {details.hoursText !== '' && <Text style={styles.text}>{details.hoursText}</Text>}
          </View>
        </View>
      </View>

      <View style={styles.line} />

      <View style={styles.facts}>
        {facts.map(({ value, label }) => (
          <View key={label} style={styles.fact} accessible>
            <Text style={styles.value}>{value}</Text>
            <Text style={styles.label}>{label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.address}>
        <Icon name="pin" size={14} color={colors.textMuted} />
        <Text style={[styles.text, styles.addressText]}>
          {details.address}
          {details.isPickupEnabled && ' · pickup available'}
        </Text>
      </View>

      {(deliveryDistance || deliveryZipCodes.length > 0) && (
        <View style={styles.address}>
          <Icon name="map" size={14} color={colors.textMuted} />
          <View style={styles.area}>
            {deliveryDistance && <Text style={styles.text}>Delivers up to {deliveryDistance}</Text>}
            {deliveryZipCodes.length > 0 && (
              <Text style={styles.text}>Delivery zip codes: {deliveryZipCodes.join(', ')}</Text>
            )}
          </View>
        </View>
      )}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    marginHorizontal: 16,
    marginTop: -56,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
    boxShadow: '0px 4px 14px rgba(30, 36, 51, 0.08)',
  },
  top: { flexDirection: 'row', gap: 14 },
  logo: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    backgroundColor: colors.brandBlue,
  },
  initials: { fontFamily: fonts.extraBold, fontSize: 21, lineHeight: 28, color: colors.surface },
  texts: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.extraBold, fontSize: 20, lineHeight: 27, color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: 4 },
  store: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.brandBlue },
  badge: {
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 17,
    color: colors.success,
    backgroundColor: colors.successSoft,
  },
  closedBadge: { color: colors.textMuted, backgroundColor: colors.pressed },
  text: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.textMuted },
  line: { borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.border },
  facts: { flexDirection: 'row', justifyContent: 'space-around', gap: 6 },
  fact: { flexShrink: 1, alignItems: 'center' },
  value: {
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  label: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
  address: { flexDirection: 'row', gap: 6 },
  area: { flex: 1, marginTop: -2, gap: 2 },
  addressText: { flex: 1, marginTop: -2 },
});
