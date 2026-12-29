import { StyleSheet, View } from 'react-native';

import { RestaurantList } from '@/modules/discovery';
import { LocationCard, LocationSelector } from '@/modules/location';
import { OrderSelector } from '@/modules/ordering';

/** Everything on Home scrolls together: the order choice, the location, then the restaurants. */
export function HomeScreen() {
  return (
    <RestaurantList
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
