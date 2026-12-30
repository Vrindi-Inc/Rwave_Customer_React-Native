import { Pressable, StyleSheet, Text } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { BottomSheet } from '@/shared/ui';

import type { MenuSection } from '../models/menu';

type Props = {
  visible: boolean;
  sections: MenuSection[];
  onSelect: (key: string) => void;
  onClose: () => void;
};

/** All menu categories in one list, from the Menu button. */
export function MenuSheet({ visible, sections, onSelect, onClose }: Props) {
  return (
    <BottomSheet visible={visible} title="Menu" onClose={onClose}>
      {sections.map(({ key, title, items }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={`${title}, ${items.length}`}
          onPress={() => onSelect(key)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.count}>{items.length}</Text>
        </Pressable>
      ))}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 12 },
  pressed: { opacity: 0.6 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.text },
  count: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colors.textMuted },
});
