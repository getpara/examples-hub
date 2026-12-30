import { StyleSheet, View } from 'react-native';
import { FailureState } from '@/ui/components/FailureState';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { space } from '@/ui/tokens';
import { AuthorizationText } from '@/ui/views/ramps/AuthorizationText';
import { RecoveryActions } from '@/ui/views/ramps/RecoveryActions';

export type WithdrawFailureProps = {
  errorMessage: string | null;
  isDepositUnknown: boolean;
  sentTransactionHash: string | null;
  enteredHash: string;
  authorizationText: string | null;
  isSubmitHashDisabled: boolean;
  isSubmittingHash: boolean;
  banksLoadError: string | null;
  onReloadBanks: () => void;
  onEnteredHashChange: (hash: string) => void;
  onSubmitHash: () => void;
  onTryAgain: (() => void) | null;
  onBackToHub: () => void;
};

export function WithdrawFailure(props: WithdrawFailureProps) {
  const { isDepositUnknown, sentTransactionHash } = props;

  return (
    <View style={styles.step}>
      <FailureState
        variant="payment"
        status={isDepositUnknown ? 'Unconfirmed' : 'Failed'}
        title={isDepositUnknown ? "We couldn't confirm your deposit" : 'Withdrawal failed'}
        message={props.errorMessage ?? undefined}
        testID="withdraw-failure-state"
      />
      {isDepositUnknown ? (
        <>
          <Input
            label="Transaction hash"
            value={props.enteredHash}
            onChangeText={props.onEnteredHashChange}
            message="Find it in your wallet activity. Don't start another withdrawal until this one is confirmed."
            disabled={props.isSubmittingHash}
            testID="offramp-tx-hash-input"
          />
          <Button
            label="Submit transaction hash"
            variant="primary"
            size="lg"
            disabled={props.isSubmitHashDisabled}
            loading={props.isSubmittingHash}
            loadingLabel="Confirming deposit"
            onPress={props.onSubmitHash}
            testID="submit-tx-hash-button"
          />
          {props.banksLoadError ? (
            <>
              <InlineAlert
                tone="destructive"
                title="Could not load your bank"
                message={props.banksLoadError}
                testID="withdraw-banks-load-error-alert"
              />
              <Button
                label="Retry loading banks"
                variant="secondary"
                onPress={props.onReloadBanks}
                testID="retry-load-banks-button"
              />
            </>
          ) : null}
          {props.authorizationText ? (
            <AuthorizationText
              text={props.authorizationText}
              testID="withdraw-authorization-text"
            />
          ) : null}
        </>
      ) : null}
      {sentTransactionHash ? (
        <InlineAlert
          tone="info"
          title="Crypto already sent"
          message={`Your crypto was sent. Contact support with transaction ${sentTransactionHash}`}
          testID="withdraw-sent-hash-alert"
        />
      ) : null}
      <RecoveryActions
        primaryLabel={props.onTryAgain ? 'Try again' : undefined}
        primaryTestID="try-again-button"
        onPrimary={props.onTryAgain ?? undefined}
        linkLabel={
          isDepositUnknown || Boolean(sentTransactionHash) ? 'Close' : 'Back to Fund and withdraw'
        }
        onLink={props.onBackToHub}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  step: {
    flexGrow: 1,
    gap: space.space4,
  },
});
