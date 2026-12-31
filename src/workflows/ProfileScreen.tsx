import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/core/session/sessionStore';
import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { LocationCard, SelectedAddress } from '@/modules/location';
import { Button } from '@/shared/ui';

/** The address, and sign out. Later also the customer's name and phone number. */
export function ProfileScreen() {
  const signOut = useSession((state) => state.signOut);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.heading} accessibilityRole="header">
        Your address
      </Text>
      {/* Only one of the two shows. */}
      <SelectedAddress />
      <LocationCard />
      <View style={styles.signOut}>
        <Button title="Sign out" variant="outline" onPress={signOut} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  heading: {
    marginBottom: 10,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
  },
  signOut: { marginTop: 24 },
});
