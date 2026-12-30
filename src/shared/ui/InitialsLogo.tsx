import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { initials } from '../utils/initials';

type Props = { name: string; size: number; outlined?: boolean };

/** Stands in for a logo: the first letters of the name in a circle. */
export function InitialsLogo({ name, size, outlined = false }: Props) {
  const fontSize = Math.floor(size * 0.33);

  return (
    <View
      style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }, outlined && styles.outlined]}
    >
      <Text
        style={[styles.text, { fontSize, lineHeight: Math.round(fontSize * 1.35) }]}
        maxFontSizeMultiplier={1.2}
      >
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.brandBlue },
  outlined: { borderWidth: 2, borderColor: colors.surface },
  text: { fontFamily: fonts.extraBold, color: colors.surface },
});
