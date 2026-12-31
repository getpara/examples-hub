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
} from 'react-native-reanimated';
import { Icon } from '@/ui/icons/Icon';
import { LoadingMark } from '@/ui/primitives/LoadingMark';
import { Text } from '@/ui/primitives/Text';
import { colors, motion, radius, shadow, size, space, stroke } from '@/ui/tokens';

export type OperationStep = {
  label: string;
  state: 'done' | 'active' | 'next' | 'failed';
};

export type OperationProgressProps = {
  title: string;
  subtitle?: string;
  context?: string;
  steps?: OperationStep[];
  variant?: 'sheet' | 'screen';
  testID?: string;
};

const STEP_META: Record<OperationStep['state'], string> = {
  done: 'DONE',
  active: 'NOW',
  next: 'NEXT',
  failed: 'FAILED',
};

function ActivePulse() {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = withRepeat(
      withTiming(1, { duration: motion.step.duration, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    return () => cancelAnimation(progress);
  }, [reduceMotion, progress]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + progress.value * 0.65,
    transform: [{ scale: 0.78 + progress.value * 0.34 }],
  }));

  return <Animated.View style={[styles.pulse, reduceMotion ? null : pulseStyle]} />;
}

export function OperationProgress({
  title,
  subtitle,
  context,
  steps,
  variant = 'sheet',
  testID,
}: OperationProgressProps) {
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

  const isScreen = variant === 'screen';

  return (
    <Animated.View
      style={[
        styles.container,
        isScreen ? styles.screen : styles.sheet,
        reduceMotion ? null : enterStyle,
      ]}
      testID={testID}
      accessibilityLiveRegion="polite">
      <View style={styles.badge}>
        <LoadingMark accessibilityLabel={title} />
      </View>
      <View style={styles.copy}>
        <Text role={isScreen ? 'title' : 'heading'} align="center" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text role={isScreen ? 'body' : 'caption'} color="muted" align="center">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {context ? (
        <View style={styles.context}>
          <Text role="code" numberOfLines={1}>
            {context}
          </Text>
        </View>
      ) : null}
      {steps && steps.length > 0 ? (
        <View style={styles.steps} accessibilityRole="list">
          {steps.map((step, index) => (
            <View
              key={step.label}
              style={[styles.step, step.state === 'active' ? styles.stepActive : null]}>
              {index > 0 ? <View style={styles.divider} /> : null}
              <View
                style={[
                  styles.marker,
                  step.state === 'done' ? styles.markerDone : null,
                  step.state === 'active' ? styles.markerActive : null,
                  step.state === 'failed' ? styles.markerFailed : null,
                ]}>
                {step.state === 'done' ? (
                  <Icon name="check" size={12} color="onPrimary" />
                ) : step.state === 'active' ? (
                  <ActivePulse />
                ) : step.state === 'failed' ? (
                  <Icon name="x" size={12} color="onDestructive" />
                ) : null}
              </View>
              <View style={styles.stepLabel}>
                <Text
                  role={step.state === 'active' ? 'label' : 'caption'}
                  color={step.state === 'active' ? 'foreground' : 'muted'}>
                  {step.label}
                </Text>
              </View>
              <Text
                role="monoLabel"
                color={
                  step.state === 'done'
                    ? 'success'
                    : step.state === 'active'
                      ? 'foreground'
                      : step.state === 'failed'
                        ? 'destructive'
                        : 'muted'
                }>
                {STEP_META[step.state]}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    gap: space.space4,
    paddingTop: space.space4,
    paddingBottom: space.space3,
  },
  screen: {
    flex: 1,
    gap: space.space5,
    paddingVertical: space.space6,
  },
  badge: {
    width: size.otpCell,
    height: size.otpCell,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadow.sm,
  },
  copy: {
    alignItems: 'center',
    gap: space.space1,
    maxWidth: 300,
  },
  context: {
    paddingVertical: space.space1,
    paddingHorizontal: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  steps: {
    width: '100%',
    marginTop: space.space1,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
  },
  stepActive: {
    backgroundColor: colors.background,
  },
  divider: {
    position: 'absolute',
    top: 0,
    right: space.space4,
    left: space.space4,
    height: stroke.width,
    backgroundColor: colors.border,
  },
  marker: {
    width: size.iconMd,
    height: size.iconMd,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.borderStrong,
    borderRadius: radius.full,
    backgroundColor: colors.background,
  },
  markerDone: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  markerActive: {
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
  markerFailed: {
    borderColor: colors.destructive,
    backgroundColor: colors.destructive,
  },
  pulse: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  stepLabel: {
    flex: 1,
  },
});
