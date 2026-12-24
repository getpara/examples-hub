import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { formatUsd } from '@/lib/format';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { SummaryList } from '@/ui/components/SummaryList';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { colors, space, stroke } from '@/ui/tokens';
import { LimitBar } from '@/ui/views/ramps/LimitBar';
import { RampBody } from '@/ui/views/ramps/RampBody';
import { RampIntro } from '@/ui/views/ramps/RampIntro';
import { RecoveryActions } from '@/ui/views/ramps/RecoveryActions';
import { checkoutErrorMessage, type MissingSetup } from '@/ui/views/ramps/checkoutErrorMessage';

type ApplePayPhaseValue =
  | 'unavailable'
  | 'contact'
  | 'quoting'
  | 'paying'
  | 'settling'
  | 'processing'
  | 'settled'
  | 'failed';

export type ApplePayWebViewProps = {
  uri: string;
  injectedJavaScriptBeforeContentLoaded: string;
  onMessage: (event: WebViewMessageEvent) => void;
};

export type ApplePayContactProblemValue = 'invalid-email' | 'invalid-phone' | 'link-failed';

export type ApplePayQuoteValue = {
  purchaseAmount: string | null;
  purchaseCurrency: string | null;
  feeUsd: number | null;
  totalUsd: number | null;
};

export type ApplePayStopReasonValue = 'apple-pay-closed' | 'purchase-cancelled';

const STOP_MESSAGES: Record<ApplePayStopReasonValue, string> = {
  'apple-pay-closed':
    'Apple Pay closed before finishing. Each checkout link works once, so retrying starts a new order.',
  'purchase-cancelled': 'Coinbase cancelled the purchase.',
};

function nationalPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) {
    return phone;
  }
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

const CONTACT_MESSAGES: Record<'invalid-email' | 'invalid-phone', string> = {
  'invalid-email': 'Enter a valid email address.',
  'invalid-phone': 'Enter a 10-digit U.S. phone number.',
};

function contactMessage(problem: ApplePayContactProblemValue | null, error: string | null) {
  return problem === 'invalid-email' || problem === 'invalid-phone'
    ? CONTACT_MESSAGES[problem]
    : error;
}

function receivedText(quote: ApplePayQuoteValue | null): string | null {
  return quote?.purchaseAmount && quote.purchaseCurrency
    ? `${quote.purchaseAmount} ${quote.purchaseCurrency}`
    : null;
}

export type ContactField = {
  value: string;
  onChange: (value: string) => void;
  isVerified: boolean;
};

export type RampApplePayViewProps = {
  onBack: () => void;
  phase: ApplePayPhaseValue;
  email: ContactField;
  phone: ContactField;
  canVerify: boolean;
  isVerifying: boolean;
  contactProblem: ApplePayContactProblemValue | null;
  verifyError: string | null;
  onVerify: () => void;
  quote: ApplePayQuoteValue | null;
  walletAddress: string;
  network: string;
  symbol: string;
  limitRemainingUsd: number | null;
  limitError: string | null;
  canRaiseLimit: boolean;
  isRaisingLimit: boolean;
  raiseLimitError: string | null;
  onRaiseLimit: () => void;
  webView: ApplePayWebViewProps | null;
  error: string | null;
  stopReason: ApplePayStopReasonValue | null;
  missing: MissingSetup | null;
  onRetry: (() => void) | null;
  onBackToHub: () => void;
};

export function RampApplePayView(props: RampApplePayViewProps) {
  const { phase, webView, quote } = props;
  const isPaying = phase === 'paying' && webView !== null;
  const isQuoting = phase === 'quoting' || (phase === 'paying' && webView === null);
  const isSettling = phase === 'settling' || phase === 'processing' || phase === 'settled';
  const received = receivedText(quote);
  const quoteRows = [
    ...(received ? [{ label: 'You receive', value: received, role: 'data' as const }] : []),
    ...(props.walletAddress
      ? [{ label: 'Destination', value: `${props.walletAddress} · ${props.network}` }]
      : []),
    ...(quote && quote.feeUsd !== null ? [{ label: 'Fee', value: formatUsd(quote.feeUsd) }] : []),
    ...(quote && quote.totalUsd !== null
      ? [{ label: 'Total', value: formatUsd(quote.totalUsd) }]
      : []),
  ];
  const limitText =
    props.limitRemainingUsd !== null
      ? `${formatUsd(props.limitRemainingUsd)} weekly guest limit remaining`
      : null;
  const quoteContext =
    quote && quote.totalUsd !== null && received
      ? `${formatUsd(quote.totalUsd)} → ${received}`
      : (received ?? undefined);
  const settleContext = [received ?? props.symbol, props.network].filter(Boolean).join(' · ');
  const failureMessage =
    checkoutErrorMessage(
      props.missing,
      props.stopReason ? STOP_MESSAGES[props.stopReason] : props.error
    ) ??
    'Apple Pay closed before finishing. Each checkout link works once, so retrying starts a new order.';

  return (
    <Screen
      testID="ramp-apple-pay-screen"
      nav={{ title: 'Apple Pay', onBack: props.onBack }}
      scroll={!isPaying}
      edgeToEdge={isPaying}>
      {phase === 'contact' ? (
        <RampBody fill>
          <RampIntro
            title="Verify phone and email"
            lede="Coinbase guest checkout needs a verified U.S. phone and email on your Para account."
          />
          <Input
            label="Email"
            value={props.email.value}
            onChangeText={props.email.onChange}
            message={
              props.email.isVerified
                ? 'Verified on your Para account.'
                : 'Not verified yet. Para Portal sends the code.'
            }
            disabled={props.email.isVerified || props.isVerifying}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            testID="contact-email-input"
          />
          <Input
            label="U.S. phone number"
            value={props.phone.isVerified ? nationalPhone(props.phone.value) : props.phone.value}
            onChangeText={props.phone.onChange}
            prefix="US +1"
            message={
              props.phone.isVerified
                ? 'Verified on your Para account.'
                : 'Not verified yet. Para Portal sends the code.'
            }
            disabled={props.phone.isVerified || props.isVerifying}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            testID="contact-phone-input"
          />
          {contactMessage(props.contactProblem, props.verifyError) ? (
            <InlineAlert
              tone="destructive"
              title="Contact not verified"
              message={contactMessage(props.contactProblem, props.verifyError) ?? undefined}
            />
          ) : null}
          <View style={styles.actions}>
            <Button
              label="Verify in Para Portal"
              variant="primary"
              size="lg"
              icon="arrow-square-out"
              iconPosition="end"
              loading={props.isVerifying}
              loadingLabel="Waiting for Para Portal"
              disabled={!props.canVerify}
              onPress={props.onVerify}
              testID="verify-contact-button"
            />
          </View>
        </RampBody>
      ) : null}
      {isQuoting ? (
        <RampBody fill>
          {quoteRows.length > 0 ? (
            <SummaryList accessibilityLabel="Coinbase quote" rows={quoteRows} />
          ) : null}
          {limitText || props.canRaiseLimit ? (
            <LimitBar
              text={limitText ?? 'Coinbase guest limits apply'}
              canRaise={props.canRaiseLimit}
              isRaising={props.isRaisingLimit}
              onRaise={props.onRaiseLimit}
            />
          ) : null}
          {props.limitError ? (
            <InlineAlert tone="warning" title="Limits not loaded" message={props.limitError} />
          ) : null}
          {props.raiseLimitError ? (
            <InlineAlert
              tone="destructive"
              title="Limit not raised"
              message={props.raiseLimitError}
            />
          ) : null}
          <View style={styles.stage}>
            <OperationProgress
              variant="screen"
              title="Preparing Apple Pay"
              subtitle="Locking your quote and opening Apple Pay checkout."
              context={quoteContext}
            />
          </View>
        </RampBody>
      ) : null}
      {isPaying ? (
        <View style={styles.webViewFrame}>
          <WebView
            source={{ uri: webView.uri }}
            injectedJavaScriptBeforeContentLoaded={webView.injectedJavaScriptBeforeContentLoaded}
            onMessage={webView.onMessage}
            style={styles.webView}
            testID="apple-pay-webview"
          />
        </View>
      ) : null}
      {isSettling ? (
        <RampBody fill>
          <View style={styles.stage}>
            <OperationProgress
              variant="screen"
              title={phase === 'processing' ? 'Purchase processing' : 'Finishing your purchase'}
              subtitle={
                phase === 'processing'
                  ? `Apple Pay confirmed the payment. ${received ?? (props.symbol || 'Your purchase')} arrives in your wallet on ${props.network} once settlement finishes.`
                  : `Apple Pay confirmed the payment. Para now settles ${received ?? (props.symbol || 'the purchase')} to your wallet on ${props.network}.`
              }
              context={settleContext || undefined}
              steps={[
                { label: 'Apple Pay confirmed in iOS', state: 'done' },
                {
                  label:
                    phase === 'processing'
                      ? 'Waiting for on-chain settlement'
                      : 'Settling purchase to your wallet',
                  state: phase === 'settled' ? 'done' : 'active',
                },
              ]}
            />
          </View>
          <View style={styles.actions}>
            <Button
              label="Continue in background"
              variant="secondary"
              size="lg"
              onPress={props.onBackToHub}
            />
          </View>
        </RampBody>
      ) : null}
      {phase === 'failed' ? (
        <RampBody fill>
          <View style={styles.stage}>
            <FailureState
              variant="payment"
              status="Stopped"
              title="Apple Pay checkout stopped"
              message={failureMessage}
            />
          </View>
          <RecoveryActions
            primaryLabel="Start a new order"
            primaryTestID="try-again-button"
            onPrimary={props.onRetry ?? undefined}
            linkLabel="Back to payment options"
            onLink={props.onBackToHub}
          />
        </RampBody>
      ) : null}
      {phase === 'unavailable' ? (
        <RampBody fill>
          <View style={styles.stage}>
            <FailureState
              variant="payment"
              tone="warning"
              status="iOS only"
              title="Apple Pay requires iOS"
              message="On Android, choose bank transfer, card, or a hosted provider instead."
            />
          </View>
          <View style={styles.actions}>
            <Button
              label="Back to payment options"
              variant="primary"
              size="lg"
              onPress={props.onBackToHub}
            />
          </View>
        </RampBody>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  webViewFrame: {
    flex: 1,
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  webView: {
    flex: 1,
  },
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
