import { Pressable, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon, IconTile } from '@/shared/ui';

import { useOrderChoice } from '../hooks/useOrderChoice';
import { choiceText, upToDate } from '../models/orderChoice';

/** The delivery or pickup line in the header. */
export function OrderSelector() {
  const { choice, openSheet } = useOrderChoice();
  const now = new Date();
  const text = choice ? choiceText(upToDate(choice, now), now) : 'Choose delivery or pickup';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityHint="Opens the delivery and pickup choices"
      onPress={openSheet}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <IconTile color={colors.brandBlueSoft} size={34} round>
        <Icon name="clock" size={16} color={colors.brandBlue} />
      </IconTile>
      <Text style={styles.text} numberOfLines={1}>
        {text}
      </Text>
      <Icon name="chevronDown" size={16} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 },
  pressed: { opacity: 0.6 },
  text: {
    flexShrink: 1,
    marginLeft: 6,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
});
