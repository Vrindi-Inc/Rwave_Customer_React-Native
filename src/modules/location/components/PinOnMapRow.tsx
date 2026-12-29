import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

/** Only shown for now. The map comes later. */
export function PinOnMapRow() {
  return (
    <View style={styles.row} accessible accessibilityLabel="Set pin on map, coming soon">
      <View style={styles.icon}>
        <Icon name="map" size={18} color={colors.textMuted} />
      </View>
      <View style={styles.texts}>
        <Text style={styles.title}>Set pin on map</Text>
        <Text style={styles.text}>Coming soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.pressed,
  },
  texts: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.textMuted },
  text: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
});
