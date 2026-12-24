import { Fragment, type ReactNode } from 'react';
import { StyleSheet, Text as NativeText, View, type ViewStyle } from 'react-native';
import { formatUsd } from '@/lib/format';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { SuccessState } from '@/ui/components/SuccessState';
import { SummaryList } from '@/ui/components/SummaryList';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';
import { AuthorizationText } from '@/ui/views/ramps/AuthorizationText';
import { RampBody } from '@/ui/views/ramps/RampBody';
import { RampIntro } from '@/ui/views/ramps/RampIntro';
import { rampProviderLabel } from '@/ui/views/ramps/rampCopy';
import { RecoveryActions } from '@/ui/views/ramps/RecoveryActions';
import { checkoutErrorMessage, type MissingSetup } from '@/ui/views/ramps/checkoutErrorMessage';

export type PaymentViewLayout = { style: ViewStyle };

export type CardQuote = {
  provider: string;
  sourceUsd: number;
  destinationAmount: string;
  feesUsd: number;
};

type CardAgreement = { code: string; issuer: string | null; type: string; url: string };

function toWords(value: string): string {
  return value.toLowerCase().replace(/_/g, ' ');
}

function formatIssuer(issuer: string | null, providerLabel: string): string {
  if (!issuer) {
    return providerLabel;
  }
  return issuer
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
    .join(' ');
}

function agreementLabel(agreement: CardAgreement, providerLabel: string): string {
  return `${formatIssuer(agreement.issuer, providerLabel)} ${toWords(agreement.type)}`;
}

function agreementSeparator(index: number, count: number): string {
  if (index === 0) {
    return '';
  }
  if (index === count - 1) {
    return count === 2 ? ' and ' : ', and ';
  }
  return ', ';
}

function failedSentence(failedAt: 'before-payment' | 'payment' | null, providerLabel: string) {
  return failedAt === 'payment'
    ? `${providerLabel} didn't complete the payment. Check your provider receipt before you try again.`
    : `${providerLabel} couldn't start this checkout, so no payment was taken.`;
}

function kycGuidance(
  status: string | null,
  canRetry: boolean,
  providerLabel: string
): { kind: 'auth' | 'alert'; tone: 'info' | 'destructive'; title: string; message: string } {
  if (status === 'in_progress' || status === 'on_hold') {
    return {
      kind: 'alert',
      tone: 'info',
      title: 'Verification in review',
      message:
        'Sumsub is reviewing your identity. This screen refreshes automatically once approved.',
    };
  }
  if (status === 'rejected' && !canRetry) {
    return {
      kind: 'alert',
      tone: 'destructive',
      title: 'Verification not approved',
      message: 'Identity verification could not be completed. Choose another provider to continue.',
    };
  }
  if (status === 'rejected') {
    return {
      kind: 'alert',
      tone: 'destructive',
      title: 'Verification needs another try',
      message:
        'Sumsub could not approve your previous submission. Start verification again in your browser.',
    };
  }
  return {
    kind: 'auth',
    tone: 'info',
    title: 'Sumsub opens in your browser',
    message: `Sumsub opens in a browser sheet. When you return, share your verified KYC with ${providerLabel} to continue to card payment.`,
  };
}

function verificationButtonLabel(status: string | null): string {
  if (status === 'in_progress' || status === 'on_hold') {
    return 'Continue Sumsub verification';
  }
  if (status === 'rejected') {
    return 'Retry Sumsub verification';
  }
  return 'Start Sumsub verification';
}

export type CardPaymentPresentationValue = 'modal' | 'embedded';

export type KycShareProblemValue = 'email_required' | 'failed';

const KYC_SHARE_PROBLEM_MESSAGES: Record<KycShareProblemValue, string> = {
  email_required: 'Enter an email address to share your verification with this provider.',
  failed: 'Could not share your verification with this provider. Try again.',
};

function kycErrorMessage(
  problem: KycShareProblemValue | null,
  error: string | null
): string | null {
  return problem ? KYC_SHARE_PROBLEM_MESSAGES[problem] : error;
}

export type CardPhase =
  | 'loading'
  | 'kyc'
  | 'review'
  | 'payment'
  | 'processing'
  | 'success'
  | 'failed';

export type RampCardViewProps = {
  onBack: () => void;
  phase: CardPhase;
  paymentPresentation: CardPaymentPresentationValue;
  provider: string;
  symbol: string;
  network: string;
  walletAddress: string;
  amountUsd: number;
  quote: CardQuote | null;
  purchaseId: string | null;
  kycStatus: string | null;
  canRetryKyc: boolean;
  canShareKyc: boolean;
  isKycShared: boolean;
  kycConsentText: string | null;
  needsEmailForShare: boolean;
  shareEmail: string;
  onChangeShareEmail: (value: string) => void;
  isStartingVerification: boolean;
  showRefreshKyc: boolean;
  isRefreshingKyc: boolean;
  isSharingKyc: boolean;
  kycProblem: KycShareProblemValue | null;
  kycError: string | null;
  onStartVerification: () => void;
  onRefreshKyc: () => void;
  onOpenConsentDetails: () => void;
  onShareKyc: () => void;
  onContinueAfterKyc: () => void;
  agreements: CardAgreement[];
  onOpenAgreement: (url: string) => void;
  isConfirming: boolean;
  onConfirm: () => void;
  renderPaymentView: ((layout: PaymentViewLayout) => ReactNode) | null;
  failedAt: 'before-payment' | 'payment' | null;
  error: string | null;
  missing: MissingSetup | null;
  onRetry: (() => void) | null;
  onDone: () => void;
  onChooseProvider: () => void;
};

export function RampCardView(props: RampCardViewProps) {
  const { phase: stage, quote, symbol, network } = props;
  const isPayment = stage === 'payment';
  const showEmbeddedPayment = isPayment && props.paymentPresentation === 'embedded';
  const showReview = stage === 'review' || (isPayment && props.paymentPresentation === 'modal');
  const label = rampProviderLabel(quote?.provider ?? props.provider);
  const received = quote ? `${quote.destinationAmount} ${symbol}` : symbol;
  const paid = formatUsd(quote ? quote.sourceUsd : props.amountUsd);
  const guidance = kycGuidance(props.kycStatus, props.canRetryKyc, label);
  const canLaunchVerification = props.kycStatus !== 'rejected' || props.canRetryKyc;
  const kycErrorText = kycErrorMessage(props.kycProblem, props.kycError);
  const orderContext = [received, network].filter(Boolean).join(' · ');
  const failureMessage =
    checkoutErrorMessage(props.missing, props.error) ?? failedSentence(props.failedAt, label);

  return (
    <Screen
      testID="ramp-card-screen"
      nav={{ title: 'Headless card', onBack: props.onBack }}
      onHardwareBack={props.onBack}
      scroll={!showEmbeddedPayment}
      edgeToEdge={showEmbeddedPayment}>
      {stage === 'loading' ? (
        <OperationProgress
          variant="screen"
          title="Getting a card quote"
          subtitle={`Loading fees and payment terms from ${label}.`}
          context={orderContext || undefined}
        />
      ) : null}
      {stage === 'kyc' && props.canShareKyc ? (
        <RampBody fill>
          <RampIntro
            title="Share verified KYC"
            lede={`Your identity is verified with Sumsub. Share it with ${label} once to continue to card payment.`}
          />
          {props.kycConsentText ? <AuthorizationText text={props.kycConsentText} /> : null}
          {props.needsEmailForShare ? (
            <Input
              label="Email address"
              value={props.shareEmail}
              onChangeText={props.onChangeShareEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoComplete="email"
              testID="kyc-share-email-input"
            />
          ) : null}
          {kycErrorText ? (
            <InlineAlert tone="destructive" title="KYC not shared" message={kycErrorText} />
          ) : null}
          <View style={styles.actions}>
            <Button
              label={`Share verified KYC with ${label}`}
              variant="primary"
              size="lg"
              icon="seal-check"
              loading={props.isSharingKyc}
              loadingLabel="Sharing KYC"
              disabled={props.needsEmailForShare && props.shareEmail.trim().length === 0}
              onPress={props.onShareKyc}
              testID="share-kyc-button"
            />
            <Button
              label="What's shared"
              variant="link"
              onPress={props.onOpenConsentDetails}
              testID="kyc-consent-details-button"
            />
            <Button
              label="Choose another provider"
              variant="link"
              onPress={props.onChooseProvider}
            />
          </View>
        </RampBody>
      ) : null}
      {stage === 'kyc' && !props.canShareKyc && props.isKycShared ? (
        <RampBody fill>
          <RampIntro
            title="Identity verified"
            lede={`Your verification is shared with ${label}. Continue to load your card quote.`}
          />
          <View style={styles.actions}>
            <Button
              label="Continue to quote"
              variant="primary"
              size="lg"
              onPress={props.onContinueAfterKyc}
              testID="continue-after-kyc-button"
            />
            <Button
              label="Choose another provider"
              variant="link"
              onPress={props.onChooseProvider}
            />
          </View>
        </RampBody>
      ) : null}
      {stage === 'kyc' && !props.canShareKyc && !props.isKycShared ? (
        <RampBody fill>
          <RampIntro
            title="Verify identity once"
            lede="Complete reusable KYC with Sumsub once, then share the verified credential with Banxa and Transak."
          />
          {guidance.kind === 'auth' ? (
            <AuthorizationText text={guidance.message} />
          ) : (
            <InlineAlert tone={guidance.tone} title={guidance.title} message={guidance.message} />
          )}
          {props.kycStatus ? (
            <Text role="caption" color="muted">
              {`Reusable KYC status: ${toWords(props.kycStatus)}`}
            </Text>
          ) : null}
          {kycErrorText ? (
            <InlineAlert tone="destructive" title="Verification error" message={kycErrorText} />
          ) : null}
          <View style={styles.actions}>
            {canLaunchVerification ? (
              <Button
                label={verificationButtonLabel(props.kycStatus)}
                variant="primary"
                size="lg"
                icon="seal-check"
                loading={props.isStartingVerification}
                loadingLabel="Opening Sumsub"
                onPress={props.onStartVerification}
                testID="start-kyc-button"
              />
            ) : null}
            {props.showRefreshKyc ? (
              <Button
                label="Check verification status"
                variant="secondary"
                size="lg"
                loading={props.isRefreshingKyc}
                loadingLabel="Checking status"
                onPress={props.onRefreshKyc}
                testID="refresh-kyc-button"
              />
            ) : null}
            <Button
              label="Choose another provider"
              variant="link"
              onPress={props.onChooseProvider}
            />
          </View>
        </RampBody>
      ) : null}
      {showReview ? (
        <RampBody fill>
          <RampIntro
            title="Review card quote"
            lede="Confirm the quote and terms before entering your card details."
          />
          <SummaryList
            accessibilityLabel="Card quote"
            rows={
              quote
                ? [
                    { label: 'Provider', value: `${label} (Meld router)` },
                    { label: 'You receive', value: received, role: 'data' },
                    { label: 'Fees', value: formatUsd(quote.feesUsd) },
                    { label: 'Total', value: paid },
                  ]
                : []
            }
          />
          {props.agreements.length > 0 ? (
            <AuthorizationText>
              <Text role="caption" color="muted" testID="card-agreements">
                Continuing accepts the{' '}
                {props.agreements.map((agreement, index) => (
                  <Fragment key={agreement.code}>
                    {agreementSeparator(index, props.agreements.length)}
                    <NativeText
                      accessibilityRole="link"
                      style={styles.agreementLink}
                      onPress={() => props.onOpenAgreement(agreement.url)}>
                      {agreementLabel(agreement, label)}
                    </NativeText>
                  </Fragment>
                ))}{' '}
                for this purchase.
              </Text>
            </AuthorizationText>
          ) : null}
          <View style={styles.actions}>
            <Button
              label="Continue to payment"
              variant="primary"
              size="lg"
              loading={props.isConfirming || isPayment}
              loadingLabel={isPayment ? 'Opening payment form' : 'Creating the order'}
              onPress={props.onConfirm}
              testID="continue-to-payment-button"
            />
          </View>
        </RampBody>
      ) : null}
      {isPayment && props.renderPaymentView
        ? props.renderPaymentView({
            style: showEmbeddedPayment ? styles.payment : styles.nativePaymentHost,
          })
        : null}
      {showEmbeddedPayment && !props.renderPaymentView ? (
        <View style={styles.opening}>
          <OperationProgress
            variant="screen"
            title="Opening payment form"
            subtitle={`Preparing secure card entry with ${label}.`}
          />
        </View>
      ) : null}
      {stage === 'processing' ? (
        <RampBody fill>
          <View style={styles.stage}>
            <OperationProgress
              variant="screen"
              title="Purchase processing"
              subtitle={`${label} has your card payment. ${symbol} arrives in your wallet once settlement completes.`}
              context={orderContext || undefined}
              steps={[
                { label: 'Quote accepted and order created', state: 'done' },
                { label: `Card submitted to ${label}`, state: 'done' },
                { label: 'Waiting for on-chain settlement', state: 'active' },
              ]}
            />
          </View>
          <View style={styles.actions}>
            <Button
              label="Continue in background"
              variant="secondary"
              size="lg"
              onPress={props.onDone}
            />
          </View>
        </RampBody>
      ) : null}
      {stage === 'success' ? (
        <RampBody fill>
          <View style={styles.stage}>
            <SuccessState
              variant="complete"
              status="Complete"
              title={`${received} received`}
              message={`${label} delivered the purchase to your wallet on ${network}.`}
            />
            <SummaryList
              accessibilityLabel="Card purchase"
              rows={[
                { label: 'Paid', value: paid },
                {
                  label: 'Wallet',
                  value: props.walletAddress ? `${props.walletAddress} · ${network}` : '',
                },
                { label: 'Order', value: props.purchaseId ?? '', role: 'code' },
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
        </RampBody>
      ) : null}
      {stage === 'failed' ? (
        <RampBody fill>
          <View style={styles.stage}>
            <FailureState
              variant="payment"
              status={props.failedAt === 'payment' ? 'Declined' : 'Stopped'}
              title="Card purchase failed"
              message={failureMessage}
            />
          </View>
          <RecoveryActions
            primaryLabel={props.onRetry ? 'Try again' : undefined}
            primaryTestID="try-again-button"
            onPrimary={props.onRetry ?? undefined}
            linkLabel="Choose another provider"
            onLink={props.onChooseProvider}
          />
        </RampBody>
      ) : null}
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
  agreementLink: {
    textDecorationLine: 'underline',
  },
  payment: {
    flex: 1,
  },
  nativePaymentHost: {
    width: 0,
    height: 0,
  },
  opening: {
    flex: 1,
    paddingHorizontal: space.gutter,
  },
});
