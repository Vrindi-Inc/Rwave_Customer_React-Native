import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { RestaurantList } from '@/modules/discovery';
import { LocationCard, LocationSelector, useLocation } from '@/modules/location';
import { OrderSelector } from '@/modules/ordering';

/** Everything on Home scrolls together: the order choice, the location, then the restaurants. */
export function HomeScreen() {
  const router = useRouter();
  const selected = useLocation((state) => state.selected);

  return (
    <RestaurantList
      near={selected}
      onOpen={(storeId) =>
        router.navigate({ pathname: '/restaurant/[storeId]', params: { storeId } })
      }
      header={
        <>
          <View style={styles.selectors}>
            <OrderSelector />
            <LocationSelector />
          </View>
          <LocationCard />
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  // The list starts lower than the logo bar needs, so the rows move up a little.
  selectors: { gap: 4, marginTop: -12, marginBottom: 16 },
});
