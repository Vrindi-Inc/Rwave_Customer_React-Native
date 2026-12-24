import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { brand, fonts } from '@/core/theme/brand';

type Props = {
  tagline: string;
  onLogoShown: () => void;
  onFinished: () => void;
};

const WAVE_HEIGHT = 150;
const LOGO_SIZE = 126;
// The badge starts here so it lines up with the native splash logo.
const LOGO_START_Y = 37;
// Must be longer than the native splash fade (NATIVE_FADE_MS in _layout.tsx).
const START_DELAY_MS = 400;
// The movement ends at 1400 ms; the rest is time to read the tagline.
const FINISH_MS = 2000;
// A frozen frame counts as this much at most, so slow phones don't skip the animation.
const MAX_FRAME_MS = 50;

/** Progress from 0 to 1 of one step, taken from the shared clock in ms. */
function step(clock: number, start: number, duration: number) {
  'worklet';
  const x = Math.min(Math.max((clock - start) / duration, 0), 1);
  return 1 - Math.pow(1 - x, 3);
}

export function AppSplash({ tagline, onLogoShown, onFinished }: Props) {
  const [isLogoLoaded, setIsLogoLoaded] = useState(false);
  const reduceMotion = useReducedMotion();
  const clock = useSharedValue(-START_DELAY_MS);
  const isFinished = useSharedValue(false);

  const frames = useFrameCallback(({ timeSincePreviousFrame }) => {
    clock.set(clock.get() + Math.min(timeSincePreviousFrame ?? 0, MAX_FRAME_MS));
    if (clock.get() >= FINISH_MS && !isFinished.get()) {
      isFinished.set(true);
      scheduleOnRN(onFinished);
    }
  }, false);

  useEffect(() => {
    if (!isLogoLoaded) return;
    if (reduceMotion) {
      // Phone setting "remove animations": show the final picture straight away.
      clock.set(FINISH_MS);
      const timer = setTimeout(onFinished, 1200);
      return () => clearTimeout(timer);
    }
    frames.setActive(true);
    // Runs once, when the logo is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLogoLoaded]);

  const gradientStyle = useAnimatedStyle(() => ({
    opacity: step(clock.get(), 0, 600),
  }));
  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(step(clock.get(), 0, 600), [0, 1], [LOGO_START_Y, 0]) }],
  }));
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: step(clock.get(), 100, 600),
  }));
  const nameStyle = useAnimatedStyle(() => {
    const p = step(clock.get(), 300, 450);
    return { opacity: p, transform: [{ translateY: (1 - p) * 18 }] };
  });
  const taglineStyle = useAnimatedStyle(() => {
    const p = step(clock.get(), 950, 450);
    return { opacity: p, transform: [{ translateY: (1 - p) * 14 }] };
  });

  const handleLogoLoadEnd = () => {
    setIsLogoLoaded(true);
    onLogoShown();
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Animated.View style={[styles.gradient, gradientStyle]} />
      <Wave clock={clock} opacity={0.14} raise={26} slideMs={8000} reverse />
      <Wave clock={clock} opacity={0.2} raise={0} slideMs={5000} />

      <Animated.View style={badgeStyle}>
        <Animated.View style={[styles.logoShadow, shadowStyle]} />
        <Image
          source={require('@/assets/images/logo.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="RestaurantWave logo"
          onLoadEnd={handleLogoLoadEnd}
        />
      </Animated.View>

      <View style={styles.nameRow}>
        <Animated.Text
          style={[styles.name, nameStyle]}
          maxFontSizeMultiplier={1.2}
          accessibilityLabel="RestaurantWave"
        >
          Restaurant
        </Animated.Text>
        {['W', 'a', 'v', 'e'].map((letter, index) => (
          <HopLetter key={letter} clock={clock} letter={letter} start={500 + index * 90} />
        ))}
      </View>

      <Animated.View style={taglineStyle}>
        <Text style={styles.tagline} maxFontSizeMultiplier={1.2}>
          {tagline}
        </Text>
      </Animated.View>
    </View>
  );
}

type HopLetterProps = {
  clock: SharedValue<number>;
  letter: string;
  start: number;
};

function HopLetter({ clock, letter, start }: HopLetterProps) {
  const style = useAnimatedStyle(() => {
    const t = clock.get() - start;
    return {
      opacity: interpolate(t, [0, 250], [0, 1], 'clamp'),
      transform: [{ translateY: interpolate(t, [0, 330, 600], [20, -9, 0], 'clamp') }],
    };
  });

  return (
    <Animated.Text
      style={[styles.name, styles.nameAccent, style]}
      maxFontSizeMultiplier={1.2}
      accessible={false}
      importantForAccessibility="no"
    >
      {letter}
    </Animated.Text>
  );
}

type WaveProps = {
  clock: SharedValue<number>;
  opacity: number;
  raise: number;
  slideMs: number;
  reverse?: boolean;
};

function Wave({ clock, opacity, raise, slideMs, reverse = false }: WaveProps) {
  const { width } = useWindowDimensions();

  const style = useAnimatedStyle(() => {
    const slide = (Math.max(clock.get(), 0) / slideMs) % 1;
    const moved = reverse ? 1 - slide : slide;
    const hidden = 1 - step(clock.get(), 0, 1000);
    return {
      transform: [
        { translateX: -moved * width },
        { translateY: hidden * (WAVE_HEIGHT + raise) },
      ],
    };
  });

  // The image is two screens wide, so it can slide by one screen and repeat.
  return (
    <Animated.View style={[styles.wave, { width: width * 2, bottom: raise - 26, opacity }, style]}>
      <Image
        source={require('@/assets/images/splash-wave.png')}
        style={StyleSheet.absoluteFill}
        contentFit="fill"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: brand.splashBackground,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundImage: brand.splashGradient,
  },
  wave: { position: 'absolute', left: 0, height: WAVE_HEIGHT },
  logo: { width: LOGO_SIZE, height: LOGO_SIZE },
  logoShadow: {
    position: 'absolute',
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    boxShadow: '0px 14px 34px rgba(8, 80, 120, 0.35)',
  },
  nameRow: { flexDirection: 'row', marginTop: 11 },
  name: {
    fontFamily: fonts.extraBold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.6,
    color: brand.onSplash,
  },
  nameAccent: { color: brand.accent },
  tagline: {
    marginTop: 6,
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 1.3,
    textAlign: 'center',
    textTransform: 'uppercase',
    color: brand.onSplashMuted,
  },
});
