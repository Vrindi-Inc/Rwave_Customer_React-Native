import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon, type IconName } from '@/shared/ui';

import { useOrderChoice } from '../hooks/useOrderChoice';
import { upToDate, whenText, type OrderType } from '../models/orderChoice';

const types: { type: OrderType; title: string; icon: IconName }[] = [
  { type: 'delivery', title: 'Delivery', icon: 'home' },
  { type: 'pickup', title: 'Pickup', icon: 'store' },
];

type Props = {
  /** A delivery needs a location first. Without one, Delivery opens the pop-up. */
  hasLocation: boolean;
};

/** Delivery or pickup, and when. On top of Home. */
export function OrderCard({ hasLocation }: Props) {
  const choice = useOrderChoice((state) => state.choice);
  const setType = useOrderChoice((state) => state.setType);
  const openSheet = useOrderChoice((state) => state.openSheet);
  const now = new Date();
  const when = choice ? whenText(upToDate(choice, now), now) : 'Choose a time';

  const select = (type: OrderType) => {
    if (type === 'delivery' && !hasLocation) openSheet(type);
    else setType(type);
  };

  return (
    <View style={styles.card}>
      <View style={styles.switch}>
        {types.map(({ type, title, icon }) => {
          const isSelected = choice?.type === type;
          return (
            <Pressable
              key={type}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={title}
              onPress={() => select(type)}
              style={[styles.type, isSelected && styles.selected]}
            >
              <Icon name={icon} size={18} color={isSelected ? colors.surface : colors.textMuted} />
              <Text style={[styles.typeText, isSelected && styles.selectedText]}>{title}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Time: ${when}`}
        accessibilityHint="Opens the delivery and pickup choices"
        onPress={() => openSheet()}
        style={({ pressed }) => [styles.when, pressed && styles.pressed]}
      >
        <Icon name="clock" size={16} color={colors.brandBlue} />
        <Text style={styles.whenText}>{when}</Text>
        <Text style={styles.change}>Change</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
    boxShadow: '0px 4px 14px rgba(30, 36, 51, 0.06)',
  },
  switch: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 15, backgroundColor: colors.pressed },
  type: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
  },
  selected: { backgroundColor: colors.brandBlue },
  typeText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.textMuted },
  selectedText: { color: colors.surface },
  when: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },
  pressed: { opacity: 0.6 },
  whenText: { flex: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  change: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.primary },
});
