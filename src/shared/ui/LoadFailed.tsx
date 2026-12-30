import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Button } from './Button';

type Props = { text: string; onRetry: () => void };

/** Shown in place of content that could not be loaded. */
export function LoadFailed({ text, onRetry }: Props) {
  return (
    <View style={styles.message}>
      <Text style={styles.text} accessibilityRole="alert">
        {text}
      </Text>
      <Button size="small" variant="outline" title="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  message: { marginVertical: 32, paddingHorizontal: 16, alignItems: 'center', gap: 12 },
  text: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
});
