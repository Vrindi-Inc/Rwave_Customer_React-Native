import { useEffect, type ReactNode } from 'react';
import { View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/core/theme/colors';

type SkeletonProps = {
  /** Read by the screen reader, for example "Loading the menu". */
  label: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
};

/** Grey shapes in the place of content that is still loading. They fade slowly in and out. */
export function Skeleton({ label, style, children }: SkeletonProps) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(withTiming(0.45, { duration: 800 }), -1, true);
    return () => cancelAnimation(opacity);
  }, [opacity, reduceMotion]);

  const fade = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={[style, fade]}>
      {children}
    </Animated.View>
  );
}

type BlockProps = {
  width?: DimensionValue;
  height: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

/** One grey shape inside a Skeleton: a line of text, a button or a picture. */
export function SkeletonBlock({ width = '100%', height, radius = 6, style }: BlockProps) {
  return <View style={[{ width, height, borderRadius: radius, backgroundColor: colors.divider }, style]} />;
}
