import { getNetworkStateAsync, useNetworkState } from 'expo-network';

export const NO_INTERNET_MESSAGE = 'Please check your internet connection.';

/** For screens: true while the phone cannot reach the internet. Updates by itself. */
export function useIsOffline() {
  // The value is undefined until the first check is done, so nothing flashes at app start.
  return useNetworkState().isInternetReachable === false;
}

/** For one check before an action: true only when there is no Wi-Fi or mobile data at all. */
export async function hasNoConnection() {
  try {
    return (await getNetworkStateAsync()).isConnected === false;
  } catch {
    return false; // Not sure, so let the action try.
  }
}
