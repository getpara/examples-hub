import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, size, space } from '@/ui/tokens';

type SkeletonProps = { variant?: 'line' | 'block' };

export function Skeleton({ variant = 'line' }: SkeletonProps) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    opacity.value = withRepeat(
      withTiming(0.5, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => cancelAnimation(opacity);
  }, [reduceMotion, opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.base, variant === 'block' ? styles.block : styles.line, pulse]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'stretch',
    backgroundColor: colors.border,
  },
  line: {
    height: space.space3,
    borderRadius: radius.sm,
  },
  block: {
    height: size.otpCell,
    borderRadius: radius.md,
  },
});
