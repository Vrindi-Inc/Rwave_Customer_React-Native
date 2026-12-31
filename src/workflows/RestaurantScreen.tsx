import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import {
  CartBar,
  NewCartDialog,
  useCart,
  useCartCount,
  useItemQuantities,
} from '@/modules/cart';
import { LocationNote, useDeliveryPlace, useLocation } from '@/modules/location';
import { useOrderChoice } from '@/modules/ordering';
import { RestaurantPage } from '@/modules/restaurant';
import type { CartItem, CartRestaurant } from '@/shared/contracts/cart';
import { Toast } from '@/shared/ui';

// Temporary, until favourites are built.
const showComingSoon = () => Alert.alert('Coming soon');

/** A dish from another restaurant. It waits for the customer's answer. */
type WaitingDish = { restaurant: CartRestaurant; item: CartItem; onAdded: () => void };

/** Joins modules: restaurant has the page, location the place, ordering the choice, cart the dishes. */
export function RestaurantScreen() {
  const { storeId } = useLocalSearchParams<{ storeId: string }>();
  const router = useRouter();
  const order = useOrderChoice((state) => state.choice);
  const place = useDeliveryPlace();
  const openLocations = useLocation((state) => state.openSheet);
  const cartCount = useCartCount();
  const quantities = useItemQuantities(storeId);
  const [added, setAdded] = useState<{ id: number; name: string } | null>(null);
  const [waiting, setWaiting] = useState<WaitingDish | null>(null);
  const hideAdded = useCallback(() => setAdded(null), []);
  const openCart = useCallback(() => router.navigate('/cart'), [router]);

  const addNow = ({ restaurant, item, onAdded }: WaitingDish) => {
    useCart.getState().add(restaurant, item);
    setWaiting(null);
    onAdded();
    setAdded({ id: Date.now(), name: item.name });
  };

  /** Only one restaurant at a time: before a dish from another one, the customer decides. */
  const addToCart = (restaurant: CartRestaurant, item: CartItem, onAdded: () => void) => {
    const { cart } = useCart.getState();
    const isOther = cart !== null && cart.restaurant.storeId !== restaurant.storeId;
    if (isOther) setWaiting({ restaurant, item, onAdded });
    else addNow({ restaurant, item, onAdded });
  };

  /** − and + on the menu. False when the customer must choose in the item pop-up. */
  const changeQuantity = useCallback(
    (itemKey: string, by: 1 | -1) => {
      const { cart, setQuantity } = useCart.getState();
      const lines = cart?.lines.filter((line) => line.itemKey === itemKey) ?? [];
      if (lines.length === 1) {
        setQuantity(lines[0].id, lines[0].quantity + by);
        return true;
      }
      if (by === 1) return false;
      // The dish is in the cart in several ways. There the customer sees which one to remove.
      openCart();
      return true;
    },
    [openCart],
  );

  return (
    <RestaurantPage
      storeId={storeId}
      order={order}
      place={place}
      cartCount={cartCount}
      quantities={quantities}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      onChangeAddress={openLocations}
      onOpenCart={openCart}
      onAddToCart={addToCart}
      onChangeQuantity={changeQuantity}
      onComingSoon={showComingSoon}
      note={<LocationNote />}
      question={
        waiting && (
          <NewCartDialog
            itemName={waiting.item.name}
            restaurantName={waiting.restaurant.name}
            onKeep={() => setWaiting(null)}
            onClear={() => addNow(waiting)}
          />
        )
      }
      footer={
        <View>
          {added && (
            <View style={styles.toast} pointerEvents="none">
              <Toast key={added.id} text={`${added.name} added to cart`} onHide={hideAdded} />
            </View>
          )}
          <CartBar isDelivery={order?.type === 'delivery'} onOpen={openCart} />
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  // Above the Menu button.
  toast: { position: 'absolute', left: 16, right: 16, bottom: '100%', marginBottom: 74, alignItems: 'center' },
});
