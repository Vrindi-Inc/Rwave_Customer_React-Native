import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon } from '@/shared/ui';

import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { useLocation } from '../hooks/useLocation';
import { LocationProblemText } from './LocationProblemText';

/** "Use my current location". Shows the place when it is the chosen one. */
export function CurrentLocationButton({ onChosen }: { onChosen?: () => void }) {
  const selected = useLocation((state) => state.selected);
  const { find, isFinding, problem } = useCurrentLocation();
  const isAddressChosen = selected?.addressId !== undefined;
  const text = selected && !isAddressChosen ? selected.name : 'Your phone will ask for permission';

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ busy: isFinding }}
        disabled={isFinding}
        onPress={async () => {
          if (await find()) onChosen?.();
        }}
        style={({ pressed }) => [
          styles.current,
          isAddressChosen && styles.notChosen,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.currentIcon}>
          <Icon name="pin" size={18} color={colors.surface} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.currentTitle}>Use my current location</Text>
          <Text style={styles.currentText}>
            {isFinding ? 'Finding your location…' : text}
          </Text>
        </View>
        {isFinding ? (
          <ActivityIndicator color={colors.brandBlue} />
        ) : (
          <Icon name="chevronRight" size={18} color={colors.text} />
        )}
      </Pressable>
      <LocationProblemText problem={problem} />
    </>
  );
}

const styles = StyleSheet.create({
  current: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.brandBlue,
    backgroundColor: colors.surface,
  },
  notChosen: { borderColor: colors.divider },
  pressed: { backgroundColor: colors.pressed },
  currentIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.brandBlue,
  },
  texts: { flex: 1 },
  currentTitle: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  currentText: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: colors.textMuted },
});
