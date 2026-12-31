import type { DeliveryPlace } from '@/shared/contracts/place';

import { useLocation } from './useLocation';

/** The selected place, for the delivery check. null when nothing is selected. */
export function useDeliveryPlace(): DeliveryPlace | null {
  const selected = useLocation((state) => state.selected);
  const addresses = useLocation((state) => state.addresses);
  if (!selected) return null;

  const saved = addresses.find(({ id }) => id === selected.addressId);
  const { latitude, longitude } = selected;
  return { zip: saved?.zip ?? selected.zip, latitude, longitude };
}
