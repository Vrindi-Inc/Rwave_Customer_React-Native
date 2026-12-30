import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon, IconTile } from '@/shared/ui';

/** Only shown for now. The map comes later. */
export function PinOnMapRow() {
  return (
    <View style={styles.row} accessible accessibilityLabel="Set pin on map, coming soon">
      <IconTile color={colors.pressed}>
        <Icon name="map" size={18} color={colors.textMuted} />
      </IconTile>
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
  texts: { flex: 1 },
  title: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.textMuted },
  text: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
});
