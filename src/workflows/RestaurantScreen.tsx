import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { RestaurantPage } from '@/modules/discovery';
import { LocationNote } from '@/modules/location';

// Temporary, until favourites, the cart and the item page are built.
const showComingSoon = () => Alert.alert('Coming soon');

/** Joins two modules: discovery has the restaurant, location has the customer's location. */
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
