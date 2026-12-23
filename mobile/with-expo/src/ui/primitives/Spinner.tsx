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
import { colors, radius, size, stroke } from '@/ui/tokens';

type SpinnerProps = { color?: 'foreground' | 'onPrimary' | 'muted' };

export function Spinner({ color = 'foreground' }: SpinnerProps) {
  const reduceMotion = useReducedMotion();
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }
    rotation.value = withRepeat(withTiming(360, { duration: 640, easing: Easing.linear }), -1);
    return () => cancelAnimation(rotation);
  }, [reduceMotion, rotation]);

  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.ring,
        { borderColor: colors[color], borderRightColor: colors.transparent },
        spin,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  ring: {
    width: size.iconSm,
    height: size.iconSm,
    borderWidth: stroke.strong,
    borderRadius: radius.full,
  },
});
