import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { countText } from '@/shared/utils/countText';

import { tidy, type MenuItem, type MenuSection } from '../models/menu';
import { MenuItemRow } from './MenuItemRow';

type Props = {
  section: MenuSection;
  currency: string;
  onOpen: (item: MenuItem) => void;
  /** Tells the page where the category is, to jump to it. */
  onPlaced: (key: string, top: number) => void;
};

/** One category with its items. It is only drawn again when its own items change. */
export const MenuCategory = memo(function MenuCategory({ section, currency, onOpen, onPlaced }: Props) {
  const { key, title, description, items } = section;

  return (
    <View style={styles.section} onLayout={({ nativeEvent }) => onPlaced(key, nativeEvent.layout.y)}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.count}>{countText(items.length, 'item')}</Text>
      </View>
      {description && <Text style={styles.description}>{tidy(description)}</Text>}
      {items.map((item) => (
        <MenuItemRow key={item.key} item={item} currency={currency} onOpen={onOpen} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  section: { paddingHorizontal: 16, paddingTop: 20 },
  header: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  title: {
    flexShrink: 1,
    fontFamily: fonts.extraBold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.primary,
  },
  count: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  description: {
    marginTop: 2,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
