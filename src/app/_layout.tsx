import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { AppSplash } from '@/shared/ui';
import { startApp } from '@/workflows/startApp';

// Keep the native splash until our own splash is drawn.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSplashDone, setIsSplashDone] = useState(false);

  useEffect(() => {
    startApp()
      .catch((error) => console.error('App start failed', error))
      .finally(() => setIsLoaded(true));
  }, []);

  if (!isLoaded || !isSplashDone) {
    return (
      <AppSplash
        tagline="Delicious, delivered"
        onLogoShown={() => SplashScreen.hide()}
        onFinished={() => setIsSplashDone(true)}
      />
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}