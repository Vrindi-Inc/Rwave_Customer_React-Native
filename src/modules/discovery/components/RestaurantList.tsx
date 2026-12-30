import type { ReactElement } from 'react';
import { ActivityIndicator, RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Button, Icon } from '@/shared/ui';

import { useRestaurants } from '../hooks/useRestaurants';
import { groupByCity } from '../models/restaurant';
import { RestaurantCard } from './RestaurantCard';

type Props = { header: ReactElement; onOpen: (storeId: string) => void };

/** All restaurants from the API, by city. The header is shown above them. */
export function RestaurantList({ header, onOpen }: Props) {
  const { restaurants, isLoading, hasFailed, reload } = useRestaurants();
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
            <View style={styles.message}>
              <Text style={styles.text} accessibilityRole="alert">
                We could not load the restaurants.
              </Text>
              <Button size="small" variant="outline" title="Try again" onPress={reload} />
            </View>
          )}
        </>
      }
      renderSectionHeader={({ section }) => (
        <View style={styles.city} accessible accessibilityRole="header">
          <Icon name="pin" size={16} color={colors.text} />
          <Text style={styles.title}>{section.title}</Text>
          <Text style={styles.count}>
            {section.data.length === 1 ? '1 store' : `${section.data.length} stores`}
          </Text>
        </View>
      )}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <RestaurantCard restaurant={item} onPress={() => onOpen(item.storeId)} />
        </View>
      )}
      ListEmptyComponent={
        isFirstLoad || (isLoading && hasFailed) ? (
          <ActivityIndicator style={styles.message} color={colors.primary} />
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
  city: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14, marginBottom: 10 },
  title: {
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  count: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  item: { marginBottom: 10 },
  message: { marginVertical: 32, alignItems: 'center', gap: 12 },
  text: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
});
