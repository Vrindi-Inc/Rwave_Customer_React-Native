import type { ReactElement } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Icon, LoadFailed } from '@/shared/ui';
import { countText } from '@/shared/utils/countText';

import { useRestaurants } from '../hooks/useRestaurants';
import { groupByCity, type NearPlace } from '../models/restaurant';
import { RestaurantCard } from './RestaurantCard';
import { RestaurantListSkeleton } from './RestaurantListSkeleton';

type Props = {
  header: ReactElement;
  /** The customer's place. With it the list has miles, nearest first. */
  near: NearPlace | null;
  onOpen: (storeId: string) => void;
};

/** All restaurants from the API, by city. The header is shown above them. */
export function RestaurantList({ header, near, onOpen }: Props) {
  const { restaurants, isLoading, hasFailed, reload } = useRestaurants(near);
  const isFirstLoad = isLoading && restaurants === null;

  return (
    <SectionList
      style={styles.list}
      contentContainerStyle={styles.content}
      sections={groupByCity(restaurants ?? [])}
      keyExtractor={({ storeId }) => storeId}
      stickySectionHeadersEnabled={false}
      refreshControl={
        <RefreshControl
          refreshing={isLoading && !isFirstLoad}
          onRefresh={reload}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <>
          {header}
          {hasFailed && !isLoading && (
            <LoadFailed text="We could not load the restaurants." onRetry={reload} />
          )}
          {restaurants !== null && restaurants.length > 0 && (
            <Text style={styles.heading} accessibilityRole="header">
              Restaurants
            </Text>
          )}
        </>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.city} accessible accessibilityRole="header">
          <Icon name="pin" size={15} color={colors.primary} />
          <Text style={styles.title}>{section.title}</Text>
          <Text style={styles.count}>{countText(section.data.length, 'store')}</Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <RestaurantCard restaurant={item} onPress={() => onOpen(item.storeId)} />
        </View>
      )}
      ListEmptyComponent={
        isFirstLoad || (isLoading && hasFailed) ? (
          <RestaurantListSkeleton />
        ) : hasFailed ? undefined : (
          <Text style={[styles.message, styles.text]}>No restaurants yet.</Text>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 6 },
  city: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, marginBottom: 10 },
  heading: {
    marginTop: 14,
    fontFamily: fonts.extraBold,
    fontSize: 19,
    lineHeight: 26,
    color: colors.text,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  count: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  item: { marginBottom: 10 },
  message: { marginVertical: 32 },
  text: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
});
