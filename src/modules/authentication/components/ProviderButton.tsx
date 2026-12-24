import { Image } from 'expo-image';

import { Button } from '@/shared/ui';

import type { SignInProvider } from '../models/signIn';

const providers = {
  microsoft: { name: 'Microsoft', logo: require('@/assets/images/auth/microsoft.svg') },
  google: { name: 'Google', logo: require('@/assets/images/auth/google.svg') },
  apple: { name: 'Apple', logo: require('@/assets/images/auth/apple.svg') },
};

type Props = {
  provider: SignInProvider;
  onPress: () => void;
  loading: boolean;
  disabled: boolean;
};

export function ProviderButton({ provider, onPress, loading, disabled }: Props) {
  const { name, logo } = providers[provider];

  return (
    <Button
      variant="outline"
      title={`Continue with ${name}`}
      icon={<Image source={logo} style={{ width: 20, height: 20 }} contentFit="contain" />}
      onPress={onPress}
      loading={loading}
      disabled={disabled}
    />
  );
}
