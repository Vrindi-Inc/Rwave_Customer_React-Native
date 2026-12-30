import { useEffect, useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { RoundButton } from '@/shared/ui';

import type { MenuSection } from '../models/menu';

type Props = {
  sections: MenuSection[];
  activeKey?: string;
  onSelect: (key: string) => void;
  /** Set while the bar is at the top of the screen, where the other back button is gone. */
  onBack?: () => void;
};

/** The menu categories. They stay on top while the menu scrolls. */
export function CategoryBar({ sections, activeKey, onSelect, onBack }: Props) {
  const listRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const positions = useRef<Record<string, number>>({});

  useEffect(() => {
    if (!activeKey) return;
    listRef.current?.scrollTo({ x: (positions.current[activeKey] ?? 0) - 16, animated: true });
  }, [activeKey]);

  return (
    <View style={styles.bar}>
      {onBack && (
        <View style={styles.back}>
          <RoundButton icon="back" label="Back" onPress={onBack} />
        </View>
      )}
      <ScrollView
        ref={listRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.chips}
      >
        {sections.map(({ key, title, items }) => {
          const isActive = key === activeKey;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${title}, ${items.length}`}
              onPress={() => onSelect(key)}
              onLayout={({ nativeEvent }) => {
                positions.current[key] = nativeEvent.layout.x;
              }}
              style={[styles.chip, isActive && styles.active]}
            >
              <Text style={[styles.title, isActive && styles.activeTitle]}>
                {title} <Text style={[styles.count, isActive && styles.activeCount]}>{items.length}</Text>
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.background,
  },
  back: { paddingLeft: 16 },
  chips: { alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  chip: {
    height: 38,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  active: { borderColor: colors.text, backgroundColor: colors.text },
  title: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 19, color: colors.text },
  activeTitle: { color: colors.surface },
  count: { fontFamily: fonts.regular, color: colors.textMuted },
  activeCount: { color: colors.border },
});
