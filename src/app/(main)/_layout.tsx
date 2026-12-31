import { Tabs } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { LocationSheet } from '@/modules/location';
import { Icon, type IconName } from '@/shared/ui';
import { AppHeader } from '@/workflows/AppHeader';
import { OrderSheet } from '@/workflows/OrderSheet';

const tabs: { name: string; title: string; icon: IconName }[] = [
  { name: '(home)', title: 'Home', icon: 'home' },
  { name: 'search', title: 'Search', icon: 'search' },
  { name: 'offers', title: 'Offers', icon: 'offers' },
  { name: 'orders', title: 'Orders', icon: 'orders' },
  { name: 'profile', title: 'Profile', icon: 'profile' },
];

const BAR_HEIGHT = 62;

/** Pages for signed-in customers, with the header on top and the navigation bar at the bottom. */
export default function MainLayout() {
  const insets = useSafeAreaInsets();

  return (
    <>
      <Tabs
        // Back from the cart goes to the page before it.
        backBehavior="history"
        screenOptions={{
          header: ({ options }) => <AppHeader title={options.title} />,
          sceneStyle: { backgroundColor: colors.background },
          tabBarActiveTintColor: colors.brandBlue,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelPosition: 'below-icon',
          tabBarLabelStyle: styles.label,
          tabBarIconStyle: styles.icon,
          tabBarItemStyle: styles.item,
          tabBarStyle: [styles.bar, { height: BAR_HEIGHT + insets.bottom }],
        }}
      >
        {tabs.map(({ name, title, icon }) => (
          <Tabs.Screen
            key={name}
            name={name}
            options={{
              title,
              // Home has its own pages, and each one has its own header.
              headerShown: name !== '(home)',
              tabBarIcon: ({ focused }) => (
                <View style={styles.icon}>
                  {focused && <View style={styles.activeLine} />}
                  <Icon name={icon} color={focused ? colors.brandBlue : colors.textMuted} />
                </View>
              ),
            }}
          />
        ))}
        {/* Has its own header, and no button in the navigation bar. */}
        <Tabs.Screen name="cart" options={{ href: null, headerShown: false }} />
      </Tabs>
      <LocationSheet />
      <OrderSheet />
    </>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderTopColor: colors.divider },
  item: { paddingTop: 0, paddingBottom: 6 },
  icon: { width: 28, height: 34, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 2 },
  activeLine: {
    position: 'absolute',
    top: 0,
    width: 28,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: colors.brandBlue,
  },
  label: { fontFamily: fonts.bold, fontSize: 11 },
});
