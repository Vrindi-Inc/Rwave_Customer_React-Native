import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { RestaurantList } from '@/modules/discovery';
import { useLocation } from '@/modules/location';
import { OrderCard } from '@/modules/ordering';

/** Everything on Home scrolls together: delivery or pickup, then the restaurants. */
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
        <View style={styles.order}>
          <OrderCard hasLocation={selected !== null} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  order: { marginTop: -4, marginBottom: 8 },
});
