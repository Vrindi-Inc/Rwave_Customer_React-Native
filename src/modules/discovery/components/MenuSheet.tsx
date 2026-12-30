import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { BottomSheet } from '@/shared/ui';

import { categoryIcon } from '../models/categoryIcon';
import type { MenuSection } from '../models/menu';

type Props = {
  visible: boolean;
  restaurantName: string;
  sections: MenuSection[];
  /** The category the customer is looking at. */
  activeKey?: string;
  onSelect: (key: string) => void;
  onClose: () => void;
};

/** All menu categories in one list, from the Menu button. */
export function MenuSheet({ visible, restaurantName, sections, activeKey, onSelect, onClose }: Props) {
  return (
    <BottomSheet
      visible={visible}
      title="Menu"
      subtitle={`${restaurantName} · jump to a category`}
      onClose={onClose}
    >
      <View>
        {sections.map(({ key, title, items }) => {
          const count = `${items.length} ${items.length === 1 ? 'item' : 'items'}`;
          const isActive = key === activeKey;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${title}, ${count}`}
              onPress={() => onSelect(key)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <View style={styles.icon}>
                <Text style={styles.emoji}>{categoryIcon(title)}</Text>
              </View>
              <Text style={[styles.title, isActive && styles.active]}>{title}</Text>
              <Text style={styles.count}>{count}</Text>
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 4,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  pressed: { opacity: 0.6 },
  icon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: colors.pressed,
  },
  emoji: { fontSize: 16, lineHeight: 22 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: colors.text },
  active: { color: colors.primary },
  count: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 17, color: colors.textMuted },
});
