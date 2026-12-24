import { Image } from 'expo-image';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/core/theme/brand';
import { colors } from '@/core/theme/colors';
import { Button } from '@/shared/ui';

import { ProviderButton } from '../components/ProviderButton';
import { useSignIn } from '../hooks/useSignIn';
import type { SignInProvider } from '../models/signIn';

const providers: SignInProvider[] = ['microsoft', 'google', 'apple'];

export function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { start, active, error } = useSignIn();
  const isBusy = active !== null;
  const isEmailActive = isBusy && !active.provider;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <View style={styles.column}>
        <View style={styles.brand}>
          <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
          <Text style={styles.brandName}>
            Restaurant<Text style={styles.brandAccent}>Wave</Text>
          </Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">
          Good food from stores near you
        </Text>
        <Text style={styles.subtitle}>
          Sign in to order, earn Wave Points and track your deliveries.
        </Text>

        <View style={[styles.buttons, styles.mainButtons]}>
          <Button
            title="Sign in"
            onPress={() => start({ mode: 'signin' })}
            loading={isEmailActive && active.mode === 'signin'}
            disabled={isBusy}
          />
          <Button
            title="Create account"
            variant="outline"
            onPress={() => start({ mode: 'signup' })}
            loading={isEmailActive && active.mode === 'signup'}
            disabled={isBusy}
          />
        </View>

        {error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.dividerText}>or continue with</Text>
          <View style={styles.line} />
        </View>

        <View style={styles.buttons}>
          {providers.map((provider) => (
            <ProviderButton
              key={provider}
              provider={provider}
              onPress={() => start({ mode: 'signin', provider })}
              loading={active?.provider === provider}
              disabled={isBusy}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: 24, alignItems: 'center' },
  column: { width: '100%', maxWidth: 440 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  logo: { width: 38, height: 38 },
  brandName: { fontFamily: fonts.extraBold, fontSize: 17, lineHeight: 24, color: colors.brandBlue },
  brandAccent: { color: colors.brandGreen },
  title: {
    marginTop: 20,
    fontFamily: fonts.extraBold,
    fontSize: 26,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  buttons: { gap: 10 },
  mainButtons: { marginTop: 20 },
  error: {
    marginTop: 12,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.error,
  },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 20 },
  line: { flex: 1, height: 1, backgroundColor: colors.divider },
  dividerText: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: colors.textMuted },
});
