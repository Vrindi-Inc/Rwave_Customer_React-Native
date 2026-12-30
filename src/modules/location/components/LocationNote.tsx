import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import { useLocation } from '../hooks/useLocation';

/** Shown on a restaurant page until the customer sets a location. */
export function LocationNote() {
  const isSet = useLocation((state) => state.selected !== null);
  const openSheet = useLocation((state) => state.openSheet);

  if (isSet) return null;

  return (
    <View style={styles.note}>
      <Icon name="info" size={16} color={colors.brandBlue} />
      <Text style={styles.text}>
        Set your location to see how far this store is from you.{' '}
        <Text style={styles.link} accessibilityRole="button" onPress={openSheet}>
          Set location
        </Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.brandBlueSoft,
  },
  text: { flex: 1, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.text },
  link: { fontFamily: fonts.bold, color: colors.primary },
});
