import type { BankWithdrawPhase } from '@/lib/bankWithdraw';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { RampBody } from '@/ui/views/ramps/RampBody';
import {
  RampDirectBankForm,
  type RampDirectBankFormProps,
} from '@/ui/views/ramps/RampDirectBankForm';
import { WithdrawBanks, type WithdrawBanksProps } from '@/ui/views/ramps/WithdrawBanks';
import { WithdrawFailure, type WithdrawFailureProps } from '@/ui/views/ramps/WithdrawFailure';
import { WithdrawReview, type WithdrawReviewProps } from '@/ui/views/ramps/WithdrawReview';
import { WithdrawTracker, type WithdrawTrackerProps } from '@/ui/views/ramps/WithdrawTracker';

export type RampBankWithdrawViewProps = {
  phase: BankWithdrawPhase;
  isLoadingBanks: boolean;
  onBack: () => void;
  onHardwareBack: () => void;
  banksStep: WithdrawBanksProps;
  directForm: RampDirectBankFormProps;
  review: WithdrawReviewProps;
  tracker: Omit<WithdrawTrackerProps, 'stage'>;
  failure: WithdrawFailureProps;
};

export function RampBankWithdrawView(props: RampBankWithdrawViewProps) {
  const { phase } = props;

  return (
    <Screen
      testID="ramp-bank-withdraw-screen"
      nav={{ title: 'Withdraw to bank', onBack: props.onBack }}
      onHardwareBack={props.onHardwareBack}
      scroll>
      <RampBody fill>
        {phase === 'loading' ? (
          <OperationProgress
            variant="screen"
            title={props.isLoadingBanks ? 'Loading your banks' : 'Preparing your withdrawal'}
            testID="withdraw-loading"
          />
        ) : null}
        {phase === 'banks' ? <WithdrawBanks {...props.banksStep} /> : null}
        {phase === 'direct-form' ? <RampDirectBankForm {...props.directForm} /> : null}
        {phase === 'review' ? <WithdrawReview {...props.review} /> : null}
        {phase === 'sending' || phase === 'processing' || phase === 'completed' ? (
          <WithdrawTracker {...props.tracker} stage={phase} />
        ) : null}
        {phase === 'failed' ? <WithdrawFailure {...props.failure} /> : null}
      </RampBody>
    </Screen>
  );
}
