import { useSession } from '@/core/session/sessionStore';
import { useCart } from '@/modules/cart';
import { useLocation } from '@/modules/location';
import { useOrderChoice } from '@/modules/ordering';

/** Everything the app needs before the first screen. */
export async function startApp(): Promise<void> {
  await Promise.all([
    useSession.getState().restore(),
    useLocation.getState().restore(),
    useOrderChoice.getState().restore(),
    useCart.getState().restore(),
  ]);
  // Next step: load the theme.

  // The app does not wait for this. It only downloads the first time on this phone.
  const downloadAddresses = () => void useLocation.getState().downloadAddresses();
  if (useSession.getState().status === 'signedIn') downloadAddresses();

  useSession.subscribe((now, before) => {
    if (before.status !== 'signedIn' && now.status === 'signedIn') downloadAddresses();
    if (before.status === 'signedIn' && now.status === 'signedOut') {
      useCart.getState().clear();
      useLocation
        .getState()
        .clear()
        .catch((error) => console.warn('Removing the saved locations failed', error));
      useOrderChoice
        .getState()
        .clear()
        .catch((error) => console.warn('Removing the order choice failed', error));
    }
  });
}
