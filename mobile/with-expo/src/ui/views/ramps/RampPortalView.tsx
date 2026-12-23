import type { RefObject } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent, type WebViewNavigation } from 'react-native-webview';
import { formatUsd } from '@/lib/format';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { SuccessState } from '@/ui/components/SuccessState';
import { SummaryList } from '@/ui/components/SummaryList';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { colors, space, stroke } from '@/ui/tokens';
import { checkoutErrorMessage, type MissingSetup } from '@/ui/views/ramps/checkoutErrorMessage';
import { DepositSheet } from '@/ui/views/ramps/DepositSheet';
import { RampBody } from '@/ui/views/ramps/RampBody';
import { rampProviderLabel } from '@/ui/views/ramps/rampCopy';
import { RecoveryActions } from '@/ui/views/ramps/RecoveryActions';

const WEBVIEW_ORIGINS = ['http://*', 'https://*', 'about:srcdoc'];

export type PortalWebView = {
  uri: string;
  ref: RefObject<WebView | null>;
  sharedCookiesEnabled: boolean;
  onMessage: (event: WebViewMessageEvent) => void;
  onShouldStartLoadWithRequest: (request: WebViewNavigation) => boolean;
};

export type PortalPhase =
  | 'creating'
  | 'open'
  | 'checking'
  | 'paused'
  | 'processing'
  | 'deposit'
  | 'sending'
  | 'finished'
  | 'deposit-sent'
  | 'cancelled'
  | 'failed';

export type PortalDeposit = {
  quantity: string;
  asset: string;
  network: string;
  address: string;
};

export type RampPortalViewProps = {
  onBack: () => void;
  provider: string;
  direction: 'buy' | 'sell';
  symbol: string;
  network: string;
  amountUsd: number;
  phase: PortalPhase;
  webView: PortalWebView | null;
  error: string | null;
  missing: MissingSetup | null;
  onRetry: () => void;
  onReopen: () => void;
  canReopen: boolean;
  onCheckStatus: () => void;
  onCancel: () => void;
  onLeaveInBackground: () => void;
  onChooseProvider: () => void;
  deposit: PortalDeposit | null;
  onSendDeposit: () => void;
  onCancelDeposit: () => void;
};

function loadingCopy(phase: PortalPhase, label: string): { title: string; subtitle: string } {
  if (phase === 'deposit' || phase === 'sending') {
    return {
      title: 'Waiting for deposit',
      subtitle: 'Sign the off-ramp deposit to complete your withdrawal.',
    };
  }
  if (phase === 'open') {
    return {
      title: `Continue in ${label}`,
      subtitle: 'Finish checkout in the browser window to return to this app.',
    };
  }
  if (phase === 'checking') {
    return {
      title: 'Checking your order',
      subtitle: `Confirming your latest status with ${label}.`,
    };
  }
  return {
    title: 'Opening hosted checkout',
    subtitle: `Preparing your ${label} checkout session.`,
  };
}

export function RampPortalView(props: RampPortalViewProps) {
  const { phase, webView, deposit } = props;
  const isFailed = phase === 'failed' || props.missing !== null;
  const isPaused = !isFailed && phase === 'paused';
  const isProcessing = !isFailed && phase === 'processing';
  const isDepositSent = !isFailed && phase === 'deposit-sent';
  const showsNativeState = isFailed || isPaused || isProcessing || isDepositSent;
  const isDepositVisible = phase === 'deposit' || phase === 'sending';
  const isOpen = !showsNativeState && (phase === 'open' || isDepositVisible);
  const showsWebView = isOpen && webView !== null;
  const label = rampProviderLabel(props.provider);
  const title =
    props.direction === 'sell' ? `Withdraw · ${label}` : `Buy ${props.symbol} · ${label}`;
  const navTitle = isDepositSent
    ? `Withdraw · ${label}`
    : showsNativeState
      ? 'Hosted checkout'
      : title;
  const errorText = checkoutErrorMessage(props.missing, props.error);
  const depositAmount = deposit ? `${deposit.quantity} ${deposit.asset}`.trim() : '';
  const contextParts = [
    props.amountUsd > 0 ? formatUsd(props.amountUsd) : '',
    props.symbol,
    props.network,
  ].filter(Boolean);
  const orderContext = contextParts.length > 0 ? contextParts.join(' · ') : undefined;
  const inFlight = loadingCopy(phase, label);

  return (
    <Screen
      testID="ramp-portal-screen"
      nav={{ title: navTitle, onBack: props.onBack }}
      onHardwareBack={props.onBack}
      scroll={!showsWebView}
      edgeToEdge={showsWebView}>
      {isFailed ? (
        <RampBody fill>
          <View style={styles.stage}>
            <FailureState
              variant="payment"
              tone="warning"
              status="Not completed"
              title="Checkout didn't finish"
              message={
                errorText ??
                'The checkout closed before the order finished. Check your provider receipt before you try again.'
              }
            />
          </View>
          <RecoveryActions
            primaryLabel="Retry hosted checkout"
            primaryTestID="retry-checkout-button"
            onPrimary={props.onRetry}
            linkLabel="Choose another provider"
            onLink={props.onChooseProvider}
          />
        </RampBody>
      ) : null}
      {isPaused ? (
        <RampBody fill>
          <View style={styles.stage}>
            <FailureState
              variant="portal"
              tone="warning"
              status="Paused"
              title="Checkout paused"
              message={
                webView !== null
                  ? 'Finish your order in checkout, or check whether your payment already went through.'
                  : 'Finish your order in the browser, or check whether your payment already went through.'
              }
            />
            {props.error ? (
              <InlineAlert tone="destructive" title="Status check failed" message={props.error} />
            ) : null}
          </View>
          <View style={styles.actions}>
            {props.canReopen ? (
              <Button
                label="Reopen checkout"
                variant="primary"
                size="lg"
                icon="arrow-square-out"
                onPress={props.onReopen}
                testID="reopen-checkout-button"
              />
            ) : null}
            <Button
              label="Check order status"
              variant="secondary"
              size="lg"
              onPress={props.onCheckStatus}
              testID="check-order-status-button"
            />
            <Button
              label="Cancel and go back"
              variant="link"
              onPress={props.onCancel}
              testID="cancel-checkout-button"
            />
          </View>
        </RampBody>
      ) : null}
      {isProcessing ? (
        <RampBody fill>
          <View style={styles.stage}>
            <OperationProgress
              variant="screen"
              title="Purchase processing"
              subtitle="Your order is in progress. Para listens for settlement confirmation from the provider."
              context={orderContext}
              steps={[
                { label: 'Order created', state: 'done' },
                { label: 'Returned from provider checkout', state: 'done' },
                { label: 'Waiting for settlement', state: 'active' },
              ]}
            />
            {props.error ? (
              <InlineAlert tone="destructive" title="Status check failed" message={props.error} />
            ) : null}
          </View>
          <View style={styles.actions}>
            <Button
              label="Check status now"
              variant="secondary"
              size="lg"
              onPress={props.onCheckStatus}
              testID="check-order-status-button"
            />
            {props.canReopen ? (
              <Button
                label="Reopen checkout"
                variant="link"
                onPress={props.onReopen}
                testID="reopen-checkout-button"
              />
            ) : null}
            <Button
              label="Leave in background"
              variant="link"
              onPress={props.onLeaveInBackground}
              testID="leave-in-background-button"
            />
          </View>
        </RampBody>
      ) : null}
      {isDepositSent ? (
        <RampBody fill>
          <View style={styles.stage}>
            <SuccessState
              variant="submitted"
              size="compact"
              status="Deposit sent"
              title="Crypto deposit sent"
              message={`Your ${props.symbol || 'crypto'} transfer is on its way. ${label} will confirm your payout once the deposit clears.`}
            />
            <SummaryList
              accessibilityLabel="Deposit summary"
              rows={[
                {
                  label: 'Sent',
                  value: depositAmount || (props.amountUsd > 0 ? formatUsd(props.amountUsd) : ''),
                  role: 'data',
                },
                { label: 'Provider', value: label },
                { label: 'Network', value: deposit?.network || props.network },
                { label: 'Payout status', value: 'Waiting for confirmation' },
              ]}
            />
            {props.error ? (
              <InlineAlert tone="destructive" title="Status check failed" message={props.error} />
            ) : null}
          </View>
          <View style={styles.actions}>
            <Button
              label="Check status now"
              variant="primary"
              size="lg"
              onPress={props.onCheckStatus}
              testID="check-order-status-button"
            />
            <Button
              label="Leave in background"
              variant="link"
              onPress={props.onLeaveInBackground}
              testID="leave-in-background-button"
            />
          </View>
        </RampBody>
      ) : null}
      {showsWebView ? (
        <View style={styles.webViewFrame}>
          <WebView
            ref={webView.ref}
            source={{ uri: webView.uri }}
            originWhitelist={WEBVIEW_ORIGINS}
            sharedCookiesEnabled={webView.sharedCookiesEnabled}
            onMessage={webView.onMessage}
            onShouldStartLoadWithRequest={webView.onShouldStartLoadWithRequest}
            style={styles.webView}
            testID="ramp-webview"
          />
        </View>
      ) : null}
      {!showsNativeState && !showsWebView ? (
        <OperationProgress
          variant="screen"
          title={inFlight.title}
          subtitle={inFlight.subtitle}
          context={orderContext}
        />
      ) : null}
      {deposit ? (
        <DepositSheet
          visible={isDepositVisible}
          amount={depositAmount}
          address={deposit.address}
          network={deposit.network}
          sendLabel={`Sign and send ${depositAmount}`}
          isSending={phase === 'sending'}
          error={phase === 'deposit' ? props.error : null}
          onSend={props.onSendDeposit}
          onCancel={props.onCancelDeposit}
        />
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
