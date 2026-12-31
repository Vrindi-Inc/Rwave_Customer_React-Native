import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { CartPage, EmptyCartPage, useCart, type CartLine } from '@/modules/cart';
import { useDeliveryPlace, useLocation } from '@/modules/location';
import { useOrderChoice } from '@/modules/ordering';
import { EditItemSheet, NoDeliveryNote, useOrderDetails } from '@/modules/restaurant';
import { Icon } from '@/shared/ui';

// Temporary, until checkout is built.
const showComingSoon = () => Alert.alert('Coming soon');

/** Joins modules: cart has the page, restaurant the item to edit, the time and the charges, location the address. */
export function CartScreen() {
  const router = useRouter();
  const storeId = useCart((state) => state.cart?.restaurant.storeId);
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!storeId) return <EmptyCartPage onBack={goBack} />;
  return <FilledCartScreen key={storeId} storeId={storeId} onBack={goBack} />;
}

function FilledCartScreen({ storeId, onBack }: { storeId: string; onBack: () => void }) {
  const router = useRouter();
  const replace = useCart((state) => state.replace);
  const order = useOrderChoice((state) => state.choice);
  const [editing, setEditing] = useState<CartLine | null>(null);
  const name = useCart((state) => state.cart?.restaurant.name ?? '');
  const place = useDeliveryPlace();
  const openLocations = useLocation((state) => state.openSheet);
  const { waitText, charges, hasPickup, isOutsideArea } = useOrderDetails(storeId, order, place);

  return (
    <>
      <CartPage
        details={<CartDetails waitText={waitText} />}
        charges={charges}
        isDelivery={order?.type === 'delivery'}
        problem={
          isOutsideArea && (
            <NoDeliveryNote
              restaurantName={name}
              hasPickup={hasPickup}
              onChangeAddress={openLocations}
            />
          )
        }
        onBack={onBack}
        onAddItems={() =>
          router.navigate({ pathname: '/restaurant/[storeId]', params: { storeId } })
        }
        onEdit={setEditing}
        onCheckout={showComingSoon}
      />
      {editing && (
        <EditItemSheet
          storeId={storeId}
          cartItem={editing}
          order={order}
          onSave={(item) => {
            replace(editing.id, item);
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

/** "Delivery in about 60 min · to Home · 1450 Oak Tree Rd" */
function CartDetails({ waitText }: { waitText: string | null }) {
  const order = useOrderChoice((state) => state.choice);
  const place = useLocation((state) => state.selected);
  const to = order?.type === 'delivery' && place ? `to ${place.label} · ${place.name}` : null;
  const text = [waitText, to].filter(Boolean).join(' · ');
  if (!text) return null;

  return (
    <View style={styles.details}>
      <View style={styles.clock}>
        <Icon name="clock" size={13} color={colors.textMuted} />
      </View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  details: { flexDirection: 'row', gap: 5 },
  clock: { height: 18, justifyContent: 'center' },
  text: { flex: 1, fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colors.textMuted },
});
