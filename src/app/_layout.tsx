import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

import { useSession } from "@/core/session/sessionStore";
import { colors } from "@/core/theme/colors";
import { AppSplash, OfflineBanner } from "@/shared/ui";
import { startApp } from "@/workflows/startApp";

// Short fade, so the native logo is gone before our badge moves.
const NATIVE_FADE_MS = 100;
SplashScreen.setOptions({ duration: NATIVE_FADE_MS });

// Keep the native splash until our own splash is drawn.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSplashDone, setIsSplashDone] = useState(false);
  const isSignedIn = useSession((state) => state.status === "signedIn");

  useEffect(() => {
    startApp()
      .catch((error) => console.error("App start failed", error))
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
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={!isSignedIn}>
          <Stack.Screen name="(auth)/welcome" />
        </Stack.Protected>
        <Stack.Protected guard={isSignedIn}>
          <Stack.Screen name="(main)" />
        </Stack.Protected>
      </Stack>
      <OfflineBanner />
    </>
  );
}
