import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { LocationNote } from '@/modules/location';
import { RestaurantPage } from '@/modules/restaurant';

// Temporary, until favourites and the cart are built.
const showComingSoon = () => Alert.alert('Coming soon');

/** Joins two modules: restaurant has the page, location has the customer's location. */
export function RestaurantScreen() {
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const router = useRouter();

  return (
    <RestaurantPage
      storeId={storeId}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onComingSoon={showComingSoon}
      note={<LocationNote />}
    />
  );
}
