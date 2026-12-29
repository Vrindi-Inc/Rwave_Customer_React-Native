import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import type { Address } from '../models/location';
import { CurrentLocationButton } from './CurrentLocationButton';
import { SavedAddresses } from './SavedAddresses';

type Props = { onChosen: () => void; onAdd: () => void; onEdit: (address: Address) => void };

export function LocationChoices({ onChosen, onAdd, onEdit }: Props) {
  return (
    <>
      <CurrentLocationButton onChosen={onChosen} />

      <Text style={styles.heading} accessibilityRole="header">
        Saved addresses
      </Text>
      <SavedAddresses onChosen={onChosen} onAdd={onAdd} onEdit={onEdit} />

      <View style={styles.info}>
        <Icon name="info" size={18} color={colors.brandBlue} />
        <Text style={styles.infoText}>
          No location → we list every store, grouped by city. With a location → nearest stores
          first, with the distance on each card.
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: 8, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  info: {
    marginTop: 8,
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.brandBlueSoft,
  },
  infoText: { flex: 1, fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.brandBlue },
});
