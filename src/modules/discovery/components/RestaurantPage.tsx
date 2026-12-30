import { useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Button, Icon, RoundButton } from '@/shared/ui';

import { useRestaurantPage } from '../hooks/useRestaurantPage';
import { searchSections, tidy } from '../models/menu';
import { CategoryBar } from './CategoryBar';
import { MenuItemRow } from './MenuItemRow';
import { MenuSheet } from './MenuSheet';
import { RestaurantInfo } from './RestaurantInfo';

type Props = {
  storeId: string;
  onBack: () => void;
  /** Temporary, until favourites, the cart and the item page are built. */
  onComingSoon: () => void;
  /** Shown at the end of the white card. */
  note?: ReactNode;
};

/** One restaurant: its details, then its menu by category. */
export function RestaurantPage({ storeId, onBack, onComingSoon, note }: Props) {
  const insets = useSafeAreaInsets();
  const { page, hasFailed, reload } = useRestaurantPage(storeId);
  const [search, setSearch] = useState('');
  const [visibleKey, setVisibleKey] = useState<string | null>(null);
  const [isBarOnTop, setIsBarOnTop] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const pageRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const searchRef = useRef<ComponentRef<typeof TextInput>>(null);
  const bar = useRef({ y: 0, height: 0 });
  const sectionTops = useRef<Record<string, number>>({});
  // After a tap on a category it stays selected, also when the page is too short to reach it.
  const tappedKey = useRef<string | null>(null);

  const allSections = page?.sections;
  const sections = useMemo(() => searchSections(allSections ?? [], search), [allSections, search]);
  const activeKey = (sections.find(({ key }) => key === visibleKey) ?? sections[0])?.key;
  const hasMenu = allSections !== undefined && allSections.length > 0;

  const onScroll = (y: number) => {
    setIsBarOnTop(hasMenu && y > 0 && y >= bar.current.y);
    if (tappedKey.current) return;
    const line = y + bar.current.height + 1;
    const passed = sections.filter(({ key }) => (sectionTops.current[key] ?? Infinity) <= line);
    setVisibleKey(passed[passed.length - 1]?.key ?? null);
  };

  const showSection = (key: string) => {
    setIsMenuOpen(false);
    tappedKey.current = key;
    setVisibleKey(key);
    const top = (sectionTops.current[key] ?? 0) - bar.current.height;
    pageRef.current?.scrollTo({ y: top, animated: true });
  };

  const openSearch = () => {
    pageRef.current?.scrollTo({ y: bar.current.y - SEARCH_HEIGHT - 24, animated: true });
    searchRef.current?.focus();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        ref={pageRef}
        stickyHeaderIndices={[1]}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => onScroll(nativeEvent.contentOffset.y)}
        onScrollBeginDrag={() => {
          tappedKey.current = null;
        }}
        contentContainerStyle={styles.content}
      >
        <View>
          {/* The API has no photo yet, so an icon is shown. */}
          <View style={styles.photo}>
            <Icon name="store" size={52} color={colors.primary} />
          </View>
          <View style={styles.buttons}>
            <RoundButton icon="back" label="Back" onPress={onBack} />
            <View style={styles.space} />
            {hasMenu && <RoundButton icon="search" label="Search the menu" onPress={openSearch} />}
            <RoundButton icon="heart" label="Add to favourites" onPress={onComingSoon} />
            <RoundButton icon="cart" label="Cart" onPress={onComingSoon} />
          </View>

          {page && <RestaurantInfo details={page.details}>{note}</RestaurantInfo>}
          {!page && !hasFailed && <ActivityIndicator style={styles.message} color={colors.primary} />}
          {!page && hasFailed && (
            <View style={styles.message}>
              <Text style={styles.text} accessibilityRole="alert">
                We could not load this restaurant.
              </Text>
              <Button size="small" variant="outline" title="Try again" onPress={reload} />
            </View>
          )}
          {page && !hasMenu && (
            <Text style={[styles.message, styles.text]}>This menu is not online yet.</Text>
          )}

          {page && hasMenu && (
            <View style={styles.search}>
              <Icon name="search" size={18} color={colors.textMuted} />
              <TextInput
                ref={searchRef}
                value={search}
                onChangeText={setSearch}
                placeholder={`Search in ${page.details.name}`}
                placeholderTextColor={colors.textMuted}
                accessibilityLabel="Search the menu"
                returnKeyType="search"
                autoCorrect={false}
                numberOfLines={1}
                style={styles.input}
              />
              {search !== '' && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear the search"
                  hitSlop={12}
                  onPress={() => setSearch('')}
                >
                  <Icon name="close" size={18} color={colors.textMuted} />
                </Pressable>
              )}
            </View>
          )}
        </View>

        <View
          onLayout={({ nativeEvent: { layout } }) => {
            bar.current = { y: layout.y, height: layout.height };
          }}
        >
          {sections.length > 0 && (
            <CategoryBar
              sections={sections}
              activeKey={activeKey}
              onSelect={showSection}
              onBack={isBarOnTop ? onBack : undefined}
            />
          )}
        </View>

        {page &&
          sections.map(({ key, title, description, items }) => (
            <View
              key={key}
              style={styles.section}
              onLayout={({ nativeEvent }) => {
                sectionTops.current[key] = nativeEvent.layout.y;
              }}
            >
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle} accessibilityRole="header">
                  {title}
                </Text>
                <Text style={styles.count}>{items.length === 1 ? '1 item' : `${items.length} items`}</Text>
              </View>
              {description && <Text style={styles.description}>{tidy(description)}</Text>}
              {items.map((item) => (
                <MenuItemRow
                  key={item.key}
                  item={item}
                  currency={page.details.currency}
                  onAdd={onComingSoon}
                />
              ))}
            </View>
          ))}
        {hasMenu && sections.length === 0 && (
          <Text style={[styles.message, styles.text]}>Nothing found for “{search.trim()}”.</Text>
        )}
      </ScrollView>

      {hasMenu && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Menu"
          onPress={() => {
            setSearch('');
            setIsMenuOpen(true);
          }}
          style={({ pressed }) => [styles.menuButton, pressed && styles.menuPressed]}
        >
          <Icon name="menu" size={18} color={colors.surface} />
          <Text style={styles.menuText}>Menu</Text>
        </Pressable>
      )}
      <MenuSheet
        visible={isMenuOpen}
        restaurantName={page?.details.name ?? ''}
        sections={allSections ?? []}
        activeKey={activeKey}
        onSelect={showSection}
        onClose={() => setIsMenuOpen(false)}
      />
    </View>
  );
}

const SEARCH_HEIGHT = 46;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  // Room at the end, so the Menu button does not cover the last item.
  content: { paddingBottom: 88 },
  photo: {
    height: 200,
    paddingBottom: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
  },
  buttons: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  space: { flex: 1 },
  message: { margin: 32, alignItems: 'center', gap: 12 },
  text: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  search: {
    height: SEARCH_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 18,
    marginBottom: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  input: { flex: 1, minWidth: 0, paddingVertical: 8, fontFamily: fonts.regular, fontSize: 14, color: colors.text },
  section: { paddingHorizontal: 16, paddingTop: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  sectionTitle: {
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
  menuButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: colors.text,
    boxShadow: '0px 6px 16px rgba(30, 36, 51, 0.3)',
  },
  menuPressed: { opacity: 0.85 },
  menuText: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.surface },
});
