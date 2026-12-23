import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { colors, size } from '@/ui/tokens';

const GRID = 14;
const SCALE = size.iconMd / GRID;
const DOT = 2 * SCALE;
const CYCLE_MS = 800;
const DOT_DELAY_MS = 100;
const DOTS: readonly [number, number][] = [
  [0, 0],
  [6, 0],
  [12, 0],
  [12, 6],
  [12, 12],
  [6, 12],
  [0, 12],
  [0, 6],
];

type LoadingMarkProps = {
  tone?: 'accent' | 'onPrimary';
  accessibilityLabel?: string;
};

function Dot({
  x,
  y,
  index,
  progress,
  color,
}: {
  x: number;
  y: number;
  index: number;
  progress: SharedValue<number>;
  color: string;
}) {
  const offset = (index * DOT_DELAY_MS) / CYCLE_MS;
  const fade = useAnimatedStyle(() => {
    const phase = (((progress.value - offset) % 1) + 1) % 1;
    return { opacity: phase < 1 / 3 ? 1 : phase < 2 / 3 ? 0.5 : 0.2 };
  });
  return (
    <Animated.View
      style={[styles.dot, { left: x * SCALE, top: y * SCALE, backgroundColor: color }, fade]}
    />
  );
}

export function LoadingMark({ tone = 'accent', accessibilityLabel = 'Loading' }: LoadingMarkProps) {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    progress.value = withRepeat(withTiming(1, { duration: CYCLE_MS, easing: Easing.linear }), -1);
    return () => cancelAnimation(progress);
  }, [reduceMotion, progress]);

  return (
    <View
      style={styles.mark}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}>
      {DOTS.map(([x, y], index) => (
        <Dot key={`${x}-${y}`} x={x} y={y} index={index} progress={progress} color={colors[tone]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: size.iconMd,
    height: size.iconMd,
  },
  dot: {
    position: 'absolute',
    width: DOT,
    height: DOT,
  },
});
