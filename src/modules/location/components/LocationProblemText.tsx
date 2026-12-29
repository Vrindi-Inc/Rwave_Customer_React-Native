import { Linking, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import type { LocationProblem } from '../api/currentLocation';

const messages: Record<LocationProblem, string> = {
  denied: 'We need your permission to use your location. You can also add an address.',
  blocked: 'Location is not allowed for RestaurantWave.',
  off: 'Location is turned off on this phone. Turn it on, or add an address.',
  failed: 'We could not find your location. Please try again, or add an address.',
};

export function LocationProblemText({ problem }: { problem: LocationProblem | null }) {
  if (!problem) return null;

  return (
    <Text style={styles.text} accessibilityRole="alert">
      {messages[problem]}
      {problem === 'blocked' && (
        <Text style={styles.link} accessibilityRole="link" onPress={() => Linking.openSettings()}>
          {' '}
          Open settings
        </Text>
      )}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.error },
  link: { fontFamily: fonts.bold, textDecorationLine: 'underline' },
});
