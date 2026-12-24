import { StyleSheet, View } from 'react-native';
import { shortAddress } from '@/lib/format';
import { SigningSheet } from '@/ui/components/SigningSheet';
import type { TransactionReviewProps } from '@/ui/components/TransactionReviewActions';
import { Button } from '@/ui/primitives/Button';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke } from '@/ui/tokens';
import type { SmartAccountBatch, SmartAccountBatchCall } from '@/ui/views/smart-account/types';

type BatchReviewSheetProps = {
  batch: SmartAccountBatch;
  review: TransactionReviewProps | null;
  isSending: boolean;
  providerLabel: string;
  modeLabel: string;
  network: string;
};

const COUNT_WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
];

const CALL_TITLES: Record<SmartAccountBatchCall['kind'], string> = {
  transfer: 'Transfer',
  wrap: 'Contract call',
};

function countWord(count: number): string {
  return COUNT_WORDS[count] ?? String(count);
}

function callDetail(call: SmartAccountBatchCall): string {
  const detail = call.kind === 'wrap' ? 'deposit()' : call.amount;
  return `${shortAddress(call.to)} · ${detail}`;
}

export function BatchReviewSheet({
  batch,
  isSending,
  providerLabel,
  modeLabel,
  network,
  review,
}: BatchReviewSheetProps) {
  const count = batch.calls.length;
  const progress =
    isSending && !review
      ? {
          title: `Submitting ${count} calls`,
          subtitle: `Signing and bundling your batch through ${providerLabel}.`,
          context: `${modeLabel} · ${network}`,
          steps: [
            { label: 'Batch signed by owner wallet', state: 'done' as const },
            { label: `Bundling through ${providerLabel}`, state: 'active' as const },
            { label: `Confirming on ${network}`, state: 'next' as const },
          ],
        }
      : null;

  return (
    <SigningSheet
      review={review}
      progress={progress}
      visible={batch.visible}
      title="Review batch"
      progressTitle="Submitting batch"
      reviewTitle="Security review"
      onClose={batch.onClose}
      busy={isSending}
      testID="batch-review-sheet">
      <Text color="muted">
        {`${countWord(count)} calls run in order as one transaction. If one fails, none apply.`}
      </Text>
      <View style={styles.calls} accessibilityRole="list">
        {batch.calls.map((call, index) => (
          <View
            key={`${index}-${call.kind}`}
            style={[styles.call, index > 0 ? styles.divided : null]}>
            <View style={styles.callIndex}>
              <Text role="code" color="muted">
                {String(index + 1)}
              </Text>
            </View>
            <View style={styles.callBody}>
              <Text role="bodyMedium">{CALL_TITLES[call.kind]}</Text>
              <Text role="code" color="muted" numberOfLines={1}>
                {callDetail(call)}
              </Text>
            </View>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Button
          label={`Send ${count} calls`}
          onPress={batch.onSend}
          variant="primary"
          size="lg"
          testID="send-batch-button"
        />
        <Button
          label="Cancel"
          onPress={batch.onClose}
          variant="link"
          disabled={isSending}
          testID="cancel-button"
        />
      </View>
    </SigningSheet>
  );
}

const styles = StyleSheet.create({
  calls: {
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  call: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space3,
  },
  divided: {
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
  },
  callIndex: {
    width: size.mark,
    height: size.mark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
  },
  callBody: {
    flex: 1,
    gap: 2,
  },
  actions: {
    gap: space.space2,
  },
});
