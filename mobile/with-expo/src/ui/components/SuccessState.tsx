import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  ILLUSTRATION_ASPECT_RATIO,
  illustrations,
  type IllustrationName,
} from '@/ui/illustrations';
import { Badge } from '@/ui/primitives/Badge';
import { Text } from '@/ui/primitives/Text';
import { motion, space } from '@/ui/tokens';

export type SuccessVariant = 'complete' | 'submitted';

type SuccessStateProps = {
  variant: SuccessVariant;
  size?: 'default' | 'compact';
  status: string;
  title: string;
  message?: string;
  testID?: string;
};

const VARIANT_ART: Record<SuccessVariant, IllustrationName> = {
  complete: 'successComplete',
  submitted: 'successSubmitted',
};

const ART_WIDTH = {
  default: 204,
  compact: 136,
} as const;

export function SuccessState({
  variant,
  size = 'default',
  status,
  title,
  message,
  testID,
}: SuccessStateProps) {
  const reduceMotion = useReducedMotion();
  const entered = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      entered.value = 1;
      return;
    }
    entered.value = withTiming(1, { duration: motion.enter.duration, easing: motion.enter.easing });
  }, [reduceMotion, entered]);

  const enterStyle = useAnimatedStyle(() => ({
    opacity: entered.value,
    transform: [{ translateY: (1 - entered.value) * 6 }],
  }));

  const isCompact = size === 'compact';
  const artWidth = ART_WIDTH[size];

  return (
    <Animated.View
      style={[
        styles.container,
        isCompact ? styles.compact : styles.regular,
        reduceMotion ? null : enterStyle,
      ]}
      testID={testID}
      accessibilityLiveRegion="polite">
      <Image
        source={illustrations[VARIANT_ART[variant]]}
        style={{ width: artWidth, height: artWidth / ILLUSTRATION_ASPECT_RATIO }}
        resizeMode="contain"
        accessible={false}
      />
      <Badge label={status} variant="success" />
      <View style={styles.copy}>
        <Text role={isCompact ? 'heading' : 'title'} align="center" accessibilityRole="header">
          {title}
        </Text>
        {message ? (
          <Text role={isCompact ? 'caption' : 'body'} color="muted" align="center">
            {message}
          </Text>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regular: {
    gap: space.space3,
    paddingVertical: space.space4,
  },
  compact: {
    gap: space.space2,
    paddingVertical: space.space2,
  },
  copy: {
    alignItems: 'center',
    gap: space.space2,
    maxWidth: 310,
  },
});
