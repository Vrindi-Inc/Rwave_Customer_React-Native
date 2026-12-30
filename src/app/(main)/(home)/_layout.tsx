import { Stack } from 'expo-router';

import { colors } from '@/core/theme/colors';
import { AppHeader } from '@/workflows/AppHeader';

// Going back always ends at the list, also when a link opened a restaurant.
export const unstable_settings = { anchor: 'index' };

/** The Home tab: the restaurants, and the page of one restaurant on top of them. */
export default function HomeLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" options={{ headerShown: true, header: () => <AppHeader /> }} />
      <Stack.Screen name="restaurant/[storeId]" />
    </Stack>
  );
}
