import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { shortAddress } from '@/lib/format';
import { HeadlessOnRampPaymentView } from '@/para/ramps/meld-headless/paymentView';
import { useCardCheckout } from '@/para/ramps/meld-headless/useCardCheckout';
import { useRampCheckoutSetup } from '@/para/ramps/useRampCheckoutSetup';
import { readProviderParams } from '@/screens/ramps/rampRoutes';
import { RampCardView } from '@/ui/views/ramps/RampCardView';

export function RampCardScreen() {
  const router = useRouter();
  const { assetImplementationId, amountUsd, provider } = readProviderParams(useLocalSearchParams());
  const { asset, wallet, missing } = useRampCheckoutSetup(assetImplementationId, 'buy');
  const [shareEmail, setShareEmail] = useState('');

  const checkout = useCardCheckout({
    walletId: wallet?.walletId ?? null,
    assetImplementationId,
    amountUsd,
    provider,
  });
  const { quote, payment, kyc } = checkout;

  const handleBack = () => {
    if (checkout.cancelPayment()) {
      return;
    }
    router.back();
  };

  return (
    <RampCardView
      onBack={handleBack}
      phase={missing ? 'failed' : checkout.phase}
      paymentPresentation={checkout.paymentPresentation}
      provider={provider}
      symbol={asset?.symbol ?? ''}
      network={asset?.networkName ?? ''}
      walletAddress={wallet ? shortAddress(wallet.address) : ''}
      amountUsd={Number(amountUsd)}
      quote={
        quote
          ? {
              provider: quote.provider,
              sourceUsd: quote.sourceAmount,
              destinationAmount: String(quote.destinationAmount),
              feesUsd: quote.fees.total,
            }
          : null
      }
      purchaseId={checkout.purchaseId}
      kycStatus={kyc.status}
      canRetryKyc={kyc.canRetry}
      canShareKyc={kyc.canShare}
      isKycShared={kyc.isShared}
      kycConsentText={kyc.consentText}
      needsEmailForShare={kyc.needsEmail}
      shareEmail={shareEmail}
      onChangeShareEmail={setShareEmail}
      isStartingVerification={kyc.isStartingVerification}
      showRefreshKyc={kyc.canRefresh}
      isRefreshingKyc={kyc.isRefreshing}
      isSharingKyc={kyc.isSharing}
      kycProblem={kyc.problem}
      kycError={kyc.error}
      onStartVerification={() => {
        void kyc.startVerification();
      }}
      onRefreshKyc={() => {
        void kyc.refresh();
      }}
      onOpenConsentDetails={() => {
        void kyc.openConsentDetails();
      }}
      onShareKyc={() => {
        void kyc.share(shareEmail);
      }}
      onContinueAfterKyc={kyc.continueToQuote}
      agreements={checkout.agreements}
      onOpenAgreement={(url) => {
        void checkout.openAgreement(url);
      }}
      isConfirming={checkout.isConfirming}
      onConfirm={checkout.confirm}
      renderPaymentView={
        payment
          ? (layout) => (
              <HeadlessOnRampPaymentView
                {...layout}
                order={payment.order}
                environment={payment.environment}
                onPaymentSubmitted={payment.onPaymentSubmitted}
                onCancel={payment.onCancel}
                onError={payment.onError}
              />
            )
          : null
      }
      failedAt={missing ? 'before-payment' : checkout.failedAt}
      error={checkout.error}
      missing={missing}
      onRetry={!missing && checkout.canRetry ? checkout.retry : null}
      onDone={() => router.back()}
      onChooseProvider={() => router.back()}
    />
  );
}
