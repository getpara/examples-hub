import { StyleSheet, View } from 'react-native';
import type {
  BankWithdrawSigningReview,
  BankWithdrawTrackerStep,
  BankWithdrawTrackerStepState,
} from '@/lib/bankWithdraw';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { OperationProgress, type OperationStep } from '@/ui/components/OperationProgress';
import { SuccessState } from '@/ui/components/SuccessState';
import { SummaryList } from '@/ui/components/SummaryList';
import { TransactionReviewActions } from '@/ui/components/TransactionReviewActions';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { space } from '@/ui/tokens';

export type WithdrawTrackerProps = {
  stage: 'sending' | 'processing' | 'completed';
  amountUsd: string;
  bankLabel: string;
  testMode: boolean;
  steps: BankWithdrawTrackerStep[];
  transactionHash: string | null;
  signingReview: BankWithdrawSigningReview | null;
  isHashCopied: boolean;
  onCopyHash: () => void;
  onDone: () => void;
};

const STEP_STATES: Record<BankWithdrawTrackerStepState, OperationStep['state']> = {
  done: 'done',
  active: 'active',
  todo: 'next',
  failed: 'failed',
};

export function WithdrawTracker(props: WithdrawTrackerProps) {
  const { stage, signingReview } = props;
  const summary = `$${props.amountUsd} to ${props.bankLabel}`;
  const references = props.steps.flatMap((step) => step.references);

  return (
    <View style={styles.step}>
      {props.testMode ? (
        <InlineAlert
          tone="warning"
          title="Test mode"
          message="No money will reach your bank."
          testID="withdraw-test-mode-alert"
        />
      ) : null}
      {stage === 'completed' ? (
        <SuccessState
          variant="complete"
          size="compact"
          status="Complete"
          title="Withdrawal complete"
          message={summary}
          testID="withdraw-complete-state"
        />
      ) : stage === 'sending' && signingReview !== null ? (
        <TransactionReviewActions {...signingReview} />
      ) : (
        <OperationProgress
          variant="screen"
          title={stage === 'sending' ? 'Sending your crypto' : 'Withdrawal in progress'}
          subtitle={summary}
          steps={props.steps.map((step) => ({
            label: `${step.label} · ${step.detail}`,
            state: STEP_STATES[step.state],
          }))}
          testID="withdraw-tracker"
        />
      )}
      {references.length > 0 ? (
        <View collapsable={false} testID="withdraw-payment-references">
          <GroupHeading label="Bank payout" />
          <SummaryList
            accessibilityLabel="Bank payout references"
            rows={references.map((reference) => ({
              label: reference.label,
              value: reference.value,
              stacked: true,
            }))}
          />
        </View>
      ) : null}
      <View style={styles.actions}>
        {props.transactionHash ? (
          <Button
            label={props.isHashCopied ? 'Copied' : 'Copy transaction hash'}
            variant="outline"
            icon={props.isHashCopied ? 'check' : 'copy'}
            onPress={props.onCopyHash}
            testID="copy-tx-hash-button"
          />
        ) : null}
        {stage !== 'sending' ? (
          <Button
            label="Done"
            variant="primary"
            size="lg"
            onPress={props.onDone}
            testID="done-button"
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: {
    flexGrow: 1,
    gap: space.space4,
  },
  actions: {
    marginTop: 'auto',
    gap: space.space2,
  },
});
