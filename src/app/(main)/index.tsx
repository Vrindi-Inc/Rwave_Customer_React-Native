import { StyleSheet, Text, View } from 'react-native';

import { useSession } from '@/core/session/sessionStore';
import { colors } from '@/core/theme/colors';
import { Button } from '@/shared/ui';

// Temporary page, until the real Home screen is built.
export default function Home() {
  const signOut = useSession((state) => state.signOut);

  return (
    <View style={styles.container}>
      <Text>You are signed in.</Text>
      <Button title="Sign out" variant="outline" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    backgroundColor: colors.background,
  },
});
