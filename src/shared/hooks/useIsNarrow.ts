import { useWindowDimensions } from 'react-native';

const NARROW = 360;

/** A small phone, or a phone with large text. Then things next to each other need two rows. */
export function useIsNarrow() {
  const { width, fontScale } = useWindowDimensions();
  return width / fontScale < NARROW;
}

/**
 * Only a small phone, for slightly smaller text.
 * A customer who chose large text on the phone must keep it.
 */
export function useIsSmallPhone() {
  return useWindowDimensions().width < NARROW;
}
