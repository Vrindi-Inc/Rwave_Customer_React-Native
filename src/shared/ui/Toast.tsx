import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';

import { Icon } from './Icon';
import { IconTile } from './IconTile';

const SHOWN_MS = 2000;

type Props = { text: string; onHide: () => void };

/** A short message with a green check. It goes away by itself. Give it a new key for each message. */
export function Toast({ text, onHide }: Props) {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(text);
    const timer = setTimeout(onHide, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [text, onHide]);

  return (
    <View style={styles.toast} pointerEvents="none">
      <IconTile color={colors.brandGreen} size={22} round>
        <Icon name="check" size={13} color={colors.surface} />
      </IconTile>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: colors.text,
  },
  text: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.surface },
});
