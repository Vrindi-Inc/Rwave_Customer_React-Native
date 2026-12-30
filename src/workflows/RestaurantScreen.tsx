import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { LocationNote } from '@/modules/location';
import { useOrderChoice } from '@/modules/ordering';
import { RestaurantPage } from '@/modules/restaurant';

// Temporary, until favourites and the cart are built.
const showComingSoon = () => Alert.alert('Coming soon');

/** Joins modules: restaurant has the page, location the customer's place, ordering the choice. */
export function RestaurantScreen() {
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const router = useRouter();
  const order = useOrderChoice((state) => state.choice);

  return (
    <RestaurantPage
      storeId={storeId}
      order={order}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onComingSoon={showComingSoon}
      note={<LocationNote />}
    />
  );
}
