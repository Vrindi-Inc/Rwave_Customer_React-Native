import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { useIsNarrow } from '@/shared/hooks/useIsNarrow';
import type { CartItem, CartRestaurant } from '@/shared/contracts/cart';
import type { DeliveryPlace } from '@/shared/contracts/place';
import { Icon, LoadFailed, RoundButton, SearchField } from '@/shared/ui';

import { useRestaurantPage } from '../hooks/useRestaurantPage';
import { deliversTo } from '../models/deliveryArea';
import { itemChoices, searchSections, type MenuItem } from '../models/menu';
import type { ChosenOrder } from '../models/waitTime';
import { CategoryBar } from '../components/CategoryBar';
import { ItemSheet } from '../components/ItemSheet';
import { MenuCategory } from '../components/MenuCategory';
import { MenuSheet } from '../components/MenuSheet';
import { NoDeliveryNote } from '../components/NoDeliveryNote';
import { RestaurantInfo } from '../components/RestaurantInfo';
import { MenuSkeleton, RestaurantInfoSkeleton } from '../components/RestaurantSkeletons';

type Props = {
  storeId: string;
  /** Pickup or delivery, or null when the customer has not chosen yet. */
  order: ChosenOrder | null;
  /** Where the order goes. Outside the delivery area nothing can be added. */
  place: DeliveryPlace | null;
  cartCount: number;
  /** How many of each menu item are in the cart. */
  quantities: Record<string, number>;
  onBack: () => void;
  onChangeAddress: () => void;
  onOpenCart: () => void;
  /** Calls onAdded when the item is in the cart. Until then the item stays open. */
  onAddToCart: (restaurant: CartRestaurant, item: CartItem, onAdded: () => void) => void;
  /** One more or one less. False when the customer must choose in the item pop-up. */
  onChangeQuantity: (itemKey: string, by: 1 | -1) => boolean;
  /** Temporary, until favourites are built. */
  onComingSoon: () => void;
  /** Shown at the end of the white card. */
  note?: ReactNode;
  /** Shown over the open item, before it is added. */
  question?: ReactNode;
  /** Stays under the menu. */
  footer?: ReactNode;
};

/** One restaurant: its details, then its menu by category. */
export function RestaurantPage({
  storeId,
  order,
  place,
  cartCount,
  quantities,
  onBack,
  onChangeAddress,
  onOpenCart,
  onAddToCart,
  onChangeQuantity,
  onComingSoon,
  note,
  question,
  footer,
}: Props) {
  const insets = useSafeAreaInsets();
  const isNarrow = useIsNarrow();
  const { details, sections: allSections, hasFailed, reload } = useRestaurantPage(storeId);
  const [search, setSearch] = useState('');
  const [visibleKey, setVisibleKey] = useState<string | null>(null);
  const [isBarOnTop, setIsBarOnTop] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openItem, setOpenItem] = useState<MenuItem | null>(null);
  const [drawnCount, setDrawnCount] = useState(1);

  const pageRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const searchRef = useRef<ComponentRef<typeof TextInput>>(null);
  const searchTop = useRef(0);
  const bar = useRef({ y: 0, height: 0 });
  const sectionTops = useRef<Record<string, number>>({});
  // After a tap on a category it stays selected, also when the page is too short to reach it.
  const tappedKey = useRef<string | null>(null);
  // A category to jump to as soon as the whole menu is drawn.
  const jumpKey = useRef<string | null>(null);

  const sections = useMemo(() => searchSections(allSections ?? [], search), [allSections, search]);
  const activeKey = (sections.find(({ key }) => key === visibleKey) ?? sections[0])?.key;
  const isLoaded = details !== undefined && allSections !== undefined;
  const isOutsideArea =
    details !== undefined && order?.type === 'delivery' && !deliversTo(details.deliveryArea, place);
  const hasMenu = isLoaded && allSections.length > 0;

  // A big menu takes long to draw. The first category shows at once, the others follow one by one.
  const drawnSections = search === '' ? sections.slice(0, drawnCount) : sections;
  const isDrawing = hasMenu && drawnSections.length < sections.length;
  useEffect(() => {
    if (!isDrawing) return;
    const timer = setTimeout(() => setDrawnCount(drawnCount + 1), 16);
    return () => clearTimeout(timer);
  }, [isDrawing, drawnCount]);

  const onScroll = (y: number) => {
    setIsBarOnTop(hasMenu && y > 0 && y >= bar.current.y);
    if (tappedKey.current) return;
    const line = y + bar.current.height + 1;
    const passed = drawnSections.filter(({ key }) => (sectionTops.current[key] ?? Infinity) <= line);
    setVisibleKey(passed[passed.length - 1]?.key ?? null);
  };

  const scrollToSection = (key: string) => {
    const top = (sectionTops.current[key] ?? 0) - bar.current.height;
    pageRef.current?.scrollTo({ y: top, animated: true });
  };

  const placeSection = useCallback((key: string, top: number) => {
    sectionTops.current[key] = top;
  }, []);

  const changeItem = useCallback(
    (item: MenuItem, by: 1 | -1) => {
      // One more of an item with choices: the customer chooses again.
      const mustChoose = by === 1 && itemChoices(item) !== '';
      if (mustChoose || !onChangeQuantity(item.key, by)) setOpenItem(item);
    },
    [onChangeQuantity],
  );

  const showSection = (key: string) => {
    setIsMenuOpen(false);
    tappedKey.current = key;
    setVisibleKey(key);
    if (drawnSections.length === sections.length) {
      scrollToSection(key);
    } else {
      // The category may not be there yet: draw all, then jump.
      jumpKey.current = key;
      setDrawnCount(sections.length);
    }
  };

  const changeSearch = (text: string) => {
    // The whole menu comes back, so it is drawn in steps again.
    if (text === '' && search !== '') setDrawnCount(1);
    setSearch(text);
  };

  const openSearch = () => {
    pageRef.current?.scrollTo({ y: searchTop.current - 18, animated: true });
    searchRef.current?.focus();
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <View style={styles.page}>
        <ScrollView
          ref={pageRef}
          stickyHeaderIndices={[1]}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={({ nativeEvent }) => onScroll(nativeEvent.contentOffset.y)}
          onScrollBeginDrag={() => {
            tappedKey.current = null;
            jumpKey.current = null;
          }}
          onContentSizeChange={() => {
            const key = jumpKey.current;
            if (!key || isDrawing) return;
            jumpKey.current = null;
            // Just after this, the page also knows where the new categories are.
            setTimeout(() => scrollToSection(key), 50);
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
              <RoundButton icon="cart" label="Cart" count={cartCount} onPress={onOpenCart} />
            </View>

            {details && (
              <RestaurantInfo details={details} order={order}>
                {isOutsideArea && (
                  <NoDeliveryNote
                    restaurantName={details.name}
                    hasPickup={details.isPickupEnabled}
                    onChangeAddress={onChangeAddress}
                  />
                )}
                {note}
              </RestaurantInfo>
            )}
            {!details && !hasFailed && <RestaurantInfoSkeleton />}
            {!isLoaded && !hasFailed && <MenuSkeleton />}
            {!isLoaded && hasFailed && (
              <LoadFailed
                text={`We could not load ${details ? 'the menu' : 'this restaurant'}.`}
                onRetry={reload}
              />
            )}
            {isLoaded && !hasMenu && (
              <Text style={[styles.message, styles.text]}>This menu is not online yet.</Text>
            )}

            {hasMenu && (
              <View
                style={styles.search}
                onLayout={({ nativeEvent }) => {
                  searchTop.current = nativeEvent.layout.y;
                }}
              >
                <SearchField
                  ref={searchRef}
                  label="Search the menu"
                  placeholder={isNarrow ? 'Search the menu' : `Search in ${details.name}`}
                  value={search}
                  onChange={changeSearch}
                />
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

          {hasMenu &&
            drawnSections.map((section) => (
              <MenuCategory
                key={section.key}
                section={section}
                currency={details.currency}
                quantities={quantities}
                canAdd={!isOutsideArea}
                onOpen={setOpenItem}
                onChange={changeItem}
                onPlaced={placeSection}
              />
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
              changeSearch('');
              setIsMenuOpen(true);
            }}
            style={({ pressed }) => [styles.menuButton, pressed && styles.menuPressed]}
          >
            <Icon name="menu" size={18} color={colors.surface} />
            <Text style={styles.menuText}>Menu</Text>
          </Pressable>
        )}
      </View>
      {footer}
      <MenuSheet
        visible={isMenuOpen}
        restaurantName={details?.name ?? ''}
        sections={allSections ?? []}
        activeKey={activeKey}
        onSelect={showSection}
        onClose={() => setIsMenuOpen(false)}
      />
      {details && openItem && (
        <ItemSheet
          item={openItem}
          restaurant={details}
          order={order}
          isOutsideArea={isOutsideArea}
          onDone={(item) =>
            onAddToCart(
              {
                storeId,
                name: details.name,
                currency: details.currency,
                minimumDelivery: details.minimumOrderAmount,
              },
              item,
              () => setOpenItem(null),
            )
          }
          question={question}
          onClose={() => setOpenItem(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1 },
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
  message: { margin: 32 },
  text: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  search: { marginHorizontal: 16, marginTop: 18, marginBottom: 6 },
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
