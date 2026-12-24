import { StyleSheet, View } from 'react-native';
import { formatUsd } from '@/lib/format';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { StatusLine } from '@/ui/components/StatusLine';
import { SuccessState } from '@/ui/components/SuccessState';
import { SummaryList } from '@/ui/components/SummaryList';
import { Button } from '@/ui/primitives/Button';
import { Input } from '@/ui/primitives/Input';
import { space } from '@/ui/tokens';
import { AuthorizationText } from '@/ui/views/ramps/AuthorizationText';
import { RampBody } from '@/ui/views/ramps/RampBody';
import { RampIntro } from '@/ui/views/ramps/RampIntro';
import { checkoutErrorMessage, type MissingSetup } from '@/ui/views/ramps/checkoutErrorMessage';
import { RecoveryActions } from '@/ui/views/ramps/RecoveryActions';

export type BankReviewMode = 'first' | 'saved' | 'reconnect';

export type RampBankViewProps = {
  onBack: () => void;
  phase: 'loading' | 'review' | 'submitted' | 'failed';
  reviewMode: BankReviewMode;
  isLinking: boolean;
  isSubmitting: boolean;
  amountUsd: number;
  symbol: string;
  network: string;
  walletAddress: string;
  savedBankLabel: string | null;
  debitBankLabel: string | null;
  legalName: string;
  onLegalNameChange: (legalName: string) => void;
  legalNameError: string | null;
  email: string;
  onEmailChange: (email: string) => void;
  emailError: string | null;
  phone: string;
  onPhoneChange: (phone: string) => void;
  phoneError: string | null;
  isIdentityMismatch: boolean;
  authorizationText: string | null;
  onContinue: () => void;
  onLinkDifferentBank: () => void;
  error: string | null;
  missing: MissingSetup | null;
  onRetry: (() => void) | null;
  onDone: () => void;
  onBackToHub: () => void;
};

const REVIEW_COPY: Record<BankReviewMode, { title: string; lede: string }> = {
  first: { title: 'Pay by bank (ACH)', lede: 'Link a U.S. bank account with Plaid Link.' },
  saved: {
    title: 'Confirm bank transfer',
    lede: 'Debit your saved checking account with no extra browser redirect.',
  },
  reconnect: {
    title: 'Reconnect your bank',
    lede: 'Your saved bank needs a new Plaid Link sign-in before the next debit.',
  },
};

export function RampBankView(props: RampBankViewProps) {
  const { phase: stage, reviewMode, isLinking, isSubmitting } = props;
  const isBusy = isLinking || isSubmitting;
  const debitAmount = formatUsd(props.amountUsd);
  const receive = props.symbol ? `${props.symbol} · ${props.network}` : '';
  const destination = props.walletAddress ? `${props.walletAddress} · ${props.network}` : '';
  const bankAccount = props.savedBankLabel ?? 'Saved bank account';
  const legalNameError = props.isIdentityMismatch
    ? "Your bank account wasn't linked. Check that your name, email, and phone match what your bank has."
    : props.legalNameError;
  const submittedBank = props.debitBankLabel ?? props.savedBankLabel ?? 'your bank';
  const failureMessage =
    checkoutErrorMessage(props.missing, props.error) ??
    "Plaid Link couldn't open, so no debit was submitted. Try again in a moment.";

  return (
    <Screen testID="ramp-bank-screen" nav={{ title: 'Bank transfer', onBack: props.onBack }} scroll>
      <RampBody fill>
        {stage === 'loading' ? (
          <OperationProgress
            variant="screen"
            title="Preparing bank transfer"
            subtitle="Loading your Brale ACH transfer details and authorization."
            context={props.symbol ? `${debitAmount} · ${props.symbol}` : debitAmount}
          />
        ) : null}
        {stage === 'review' ? (
          <>
            <RampIntro title={REVIEW_COPY[reviewMode].title} lede={REVIEW_COPY[reviewMode].lede} />
            <SummaryList
              accessibilityLabel="Bank transfer review"
              rows={
                reviewMode === 'saved'
                  ? [
                      { label: 'Bank account', value: bankAccount },
                      { label: 'Debit amount', value: `${debitAmount} USD`, role: 'data' },
                      { label: 'You receive', value: receive },
                    ]
                  : [
                      { label: 'Debit amount', value: `${debitAmount} USD`, role: 'data' },
                      { label: 'You receive', value: receive },
                      { label: 'Destination', value: destination },
                    ]
              }
            />
            {reviewMode !== 'saved' ? (
              <>
                <Input
                  label="Legal name"
                  value={props.legalName}
                  onChangeText={props.onLegalNameChange}
                  placeholder="First and last name"
                  message={legalNameError ?? 'Must match the name on your bank account.'}
                  invalid={legalNameError !== null}
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  disabled={isBusy}
                  testID="legal-name-input"
                />
                <Input
                  label="Email"
                  value={props.email}
                  onChangeText={props.onEmailChange}
                  placeholder="you@example.com"
                  message={props.emailError ?? undefined}
                  invalid={props.emailError !== null}
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  disabled={isBusy}
                  testID="bank-email-input"
                />
                <Input
                  label="Phone number"
                  value={props.phone}
                  onChangeText={props.onPhoneChange}
                  placeholder="(503) 555-0123"
                  message={
                    props.phoneError ??
                    'Use the email and phone number your bank has. At least one must match.'
                  }
                  invalid={props.phoneError !== null}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  disabled={isBusy}
                  testID="bank-phone-input"
                />
              </>
            ) : null}
            {props.authorizationText ? (
              <AuthorizationText text={props.authorizationText} />
            ) : (
              <StatusLine label="Loading authorization text" />
            )}
            <View style={styles.actions}>
              {reviewMode === 'saved' ? (
                <>
                  <Button
                    label={`Confirm ${debitAmount} transfer`}
                    variant="primary"
                    size="lg"
                    loading={isBusy}
                    loadingLabel="Submitting transfer"
                    disabled={!props.authorizationText}
                    onPress={props.onContinue}
                    testID="confirm-transfer-button"
                  />
                  <Button
                    label="Link a different bank"
                    variant="link"
                    disabled={isBusy}
                    onPress={props.onLinkDifferentBank}
                  />
                </>
              ) : (
                <Button
                  label={props.isIdentityMismatch ? 'Link bank again' : 'Continue to link bank'}
                  variant="primary"
                  size="lg"
                  loading={isBusy}
                  loadingLabel={isLinking ? 'Plaid Link is open' : 'Submitting transfer'}
                  disabled={!props.authorizationText}
                  onPress={props.onContinue}
                  testID="link-bank-button"
                />
              )}
            </View>
          </>
        ) : null}
        {stage === 'submitted' ? (
          <>
            <View style={styles.stage}>
              <SuccessState
                variant="submitted"
                size="compact"
                status="Submitted"
                title="Transfer submitted"
                message={`Debiting ${debitAmount} from ${submittedBank}. ${props.symbol || 'Funds'} arrive once the bank debit clears.`}
              />
              <SummaryList
                accessibilityLabel="Submitted bank transfer"
                rows={[
                  { label: 'Debit amount', value: `${debitAmount} USD`, role: 'data' },
                  { label: 'You receive', value: receive },
                  { label: 'Bank account', value: submittedBank },
                  { label: 'Settlement', value: '1 to 3 business days' },
                ]}
              />
            </View>
            <View style={styles.actions}>
              <Button
                label="Done"
                variant="primary"
                size="lg"
                onPress={props.onDone}
                testID="done-button"
              />
            </View>
          </>
        ) : null}
        {stage === 'failed' ? (
          <>
            <View style={styles.stage}>
              <FailureState
                variant="payment"
                status="Stopped"
                title="Bank transfer stopped"
                message={failureMessage}
              />
            </View>
            <RecoveryActions
              primaryLabel={props.onRetry ? 'Try again' : undefined}
              primaryTestID="try-again-button"
              onPrimary={props.onRetry ?? undefined}
              linkLabel="Back to Fund and withdraw"
              onLink={props.onBackToHub}
            />
          </>
        ) : null}
      </RampBody>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    justifyContent: 'center',
    gap: space.space4,
  },
  actions: {
    marginTop: 'auto',
    gap: space.space2,
  },
});
