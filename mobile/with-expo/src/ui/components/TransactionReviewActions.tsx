import { Image, StyleSheet, View } from 'react-native';
import { FailureState } from '@/ui/components/FailureState';
import { ILLUSTRATION_ASPECT_RATIO, illustrations } from '@/ui/illustrations';
import { Button } from '@/ui/primitives/Button';
import { LoadingMark } from '@/ui/primitives/LoadingMark';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

export type TransactionReviewProps = {
  hasError: boolean;
  onReopen: () => void;
  onStop: () => void;
};

const ART_WIDTH = 164;

export function TransactionReviewActions({ hasError, onReopen, onStop }: TransactionReviewProps) {
  return (
    <View style={styles.actions} accessibilityLiveRegion="polite">
      {hasError ? (
        <FailureState
          variant="portal"
          size="compact"
          tone="warning"
          status="Browser closed"
          title="Couldn't open Para Portal"
          message="Try opening the review again in your browser."
          testID="transaction-review-status"
        />
      ) : (
        <View style={styles.pending}>
          <Image
            source={illustrations.portalPending}
            style={{ width: ART_WIDTH, height: ART_WIDTH / ILLUSTRATION_ASPECT_RATIO }}
            resizeMode="contain"
            accessible={false}
          />
          <View style={styles.copy}>
            <Text role="heading" align="center">
              Approve in Para Portal
            </Text>
            <Text role="caption" color="muted" align="center">
              Finish the security review in your browser to continue.
            </Text>
          </View>
          <View style={styles.pill} testID="transaction-review-status">
            <LoadingMark accessibilityLabel="Waiting for Para Portal" />
            <Text role="caption" color="muted">
              Waiting for Para Portal
            </Text>
          </View>
        </View>
      )}
      <View style={styles.cta}>
        <Button
          label="Reopen review"
          variant={hasError ? 'primary' : 'secondary'}
          size="lg"
          icon="arrow-square-out"
          onPress={onReopen}
          testID="reopen-review-button"
        />
        <Button label="Stop waiting" variant="link" onPress={onStop} testID="stop-waiting-button" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    width: '100%',
    gap: space.space4,
  },
  pending: {
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space2,
  },
  copy: {
    alignItems: 'center',
    gap: space.space1,
    maxWidth: 280,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
    paddingVertical: space.space1,
    paddingHorizontal: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  cta: {
    gap: space.space2,
  },
});
