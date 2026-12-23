import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Dock } from '@/ui/components/Dock';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Badge } from '@/ui/primitives/Badge';
import { Button } from '@/ui/primitives/Button';
import { Text } from '@/ui/primitives/Text';
import { colors, motion, radius, shadow, size, space, stroke } from '@/ui/tokens';
import { environmentLabel, type EnvironmentKey } from '@/ui/views/environmentLabel';

export type WelcomeViewProps = {
  environment: EnvironmentKey;
  isRestoring: boolean;
  onGetStarted: () => void;
};

type HeroCell = IconName | 'dots' | 'brand';

const HERO_ROWS: HeroCell[][] = [
  ['dots', 'ethereum', 'dots', 'envelope-simple'],
  ['solana', 'brand', 'para-passkey', 'stellar'],
  ['dots', 'device-mobile', 'sui', 'cosmos'],
];

const LOGO_HEIGHT = 25;
const DOT_TILE = 18;
const DOT_TILES = Array.from({ length: 36 }, (_, index) => index);
const RISE_DISTANCE = space.space5;

function HeroCellView({ cell }: { cell: HeroCell }) {
  if (cell === 'brand') {
    return (
      <View style={[styles.cell, styles.brandCell]}>
        <Icon name="para-mark" size={space.space10} color="onPrimary" />
      </View>
    );
  }
  if (cell === 'dots') {
    return (
      <View style={[styles.cell, styles.dotCell]}>
        {DOT_TILES.map((tile) => (
          <Icon key={tile} name="pixel-dot" size={DOT_TILE} color="borderStrong" />
        ))}
      </View>
    );
  }
  return (
    <View style={styles.cell}>
      <Icon name={cell} size={size.iconLg} />
    </View>
  );
}

function HeroGrid() {
  return (
    <View style={styles.grid} accessible={false} importantForAccessibility="no-hide-descendants">
      {HERO_ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.gridRow}>
          {row.map((cell, cellIndex) => (
            <HeroCellView key={`${rowIndex}-${cellIndex}`} cell={cell} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Headline() {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = withTiming(1, {
      duration: motion.enter.duration,
      easing: motion.enter.easing,
    });
  }, [reduceMotion, progress]);

  const rise = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * RISE_DISTANCE }],
  }));

  return (
    <Animated.View style={[styles.copy, reduceMotion ? null : rise]}>
      <View>
        <Text role="display" accessibilityRole="header">
          One sign-in,
        </Text>
        <Text role="display" color="accent">
          every chain
        </Text>
      </View>
      <Text role="body" color="muted">
        Use email, phone, or a social account to get wallets on EVM, Solana, Cosmos, Stellar, and
        Sui. Then sign, send, and buy crypto without a seed phrase.
      </Text>
    </Animated.View>
  );
}

export function WelcomeView({ environment, isRestoring, onGetStarted }: WelcomeViewProps) {
  if (isRestoring) {
    return (
      <Screen testID="session-restore-screen" scroll={false}>
        <OperationProgress
          variant="screen"
          title="Para Examples"
          subtitle="Checking for your saved session on this device."
          context="Restoring session"
        />
      </Screen>
    );
  }

  const environmentName = environmentLabel(environment);
  return (
    <Screen
      testID="welcome-screen"
      body={{ paddingTop: 0 }}
      flush
      dock={
        <Dock note={`Runs on the Para ${environmentName} environment with test funds only.`}>
          <Button
            label="Get started"
            size="lg"
            onPress={onGetStarted}
            testID="get-started-button"
          />
        </Dock>
      }>
      <View style={styles.content}>
        <View style={styles.bar}>
          <Icon name="para-logo" size={LOGO_HEIGHT} accessibilityLabel="Para" />
          <Badge label={environmentName} />
        </View>
        <HeroGrid />
        <Headline />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: space.space12,
    paddingHorizontal: space.gutter,
  },
  grid: {
    gap: space.space2,
    marginTop: space.space6,
    marginHorizontal: space.gutter,
  },
  gridRow: {
    flexDirection: 'row',
    gap: space.space2,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  brandCell: {
    borderColor: colors.accent,
    backgroundColor: colors.accent,
    boxShadow: shadow.md,
  },
  dotCell: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  copy: {
    gap: space.space4,
    paddingTop: space.space8,
    paddingHorizontal: space.gutter,
  },
});
