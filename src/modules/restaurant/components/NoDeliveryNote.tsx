import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

type Props = { restaurantName: string; hasPickup: boolean; onChangeAddress: () => void };

/** Shown when the selected address is outside the restaurant's delivery area. */
export function NoDeliveryNote({ restaurantName, hasPickup, onChangeAddress }: Props) {
  return (
    <View style={styles.note} accessibilityRole="alert">
      <Icon name="info" size={16} color={colors.error} />
      <View style={styles.texts}>
        <Text style={styles.title}>Sorry, we don’t deliver to your address</Text>
        <Text style={styles.text}>
          Your address is outside the delivery area of {restaurantName}.
          {hasPickup && ' You can choose pickup on Home.'}{' '}
          <Text style={styles.link} accessibilityRole="button" onPress={onChangeAddress}>
            Change address
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.error },
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text },
  link: { fontFamily: fonts.bold, color: colors.primary },
});
