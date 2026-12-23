import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { resultHref } from '@/lib/result';
import { useHostedCheckout } from '@/para/ramps/hosted/useHostedCheckout';
import { useRampCheckoutSetup } from '@/para/ramps/useRampCheckoutSetup';
import { isPortalCallbackRoute, readPortalParams } from '@/screens/ramps/rampRoutes';
import { submittedResult } from '@/screens/resultParams';
import { RampPortalView } from '@/ui/views/ramps/RampPortalView';

export function RampPortalScreen() {
  const router = useRouter();
  const rawParams = useLocalSearchParams();
  const isCallbackRoute = isPortalCallbackRoute(rawParams);
  const params = readPortalParams(rawParams);
  const { direction, provider, amountUsd } = params;
  const { asset, wallet, missing } = useRampCheckoutSetup(params.assetImplementationId, direction);

  const checkout = useHostedCheckout({
    direction,
    provider,
    asset,
    amountUsd,
    walletId: wallet?.walletId ?? null,
    callbackPath: 'ramps/portal',
  });
  const { phase, purchaseId, depositTxHash, deposit } = checkout;

  useEffect(() => {
    if (phase === 'cancelled' || isCallbackRoute) {
      router.back();
    }
  }, [phase, isCallbackRoute, router]);

  useEffect(() => {
    if (!wallet || !asset?.chain || phase !== 'finished') {
      return;
    }
    const artifact = purchaseId ?? depositTxHash;
    if (!artifact) {
      return;
    }
    const context = {
      chain: asset.chain,
      wallet: wallet.address,
      network: asset.networkName,
      retryPath: '',
    };
    router.replace(resultHref(submittedResult(context, artifact, true, 'order', '')));
  }, [phase, purchaseId, depositTxHash, wallet, asset, router]);

  const handleBack = () => {
    if (phase === 'open' && checkout.webView !== null) {
      checkout.pauseFromWebView();
      return;
    }
    if (phase === 'paused' || phase === 'failed') {
      checkout.cancel();
      return;
    }
    router.back();
  };

  return (
    <RampPortalView
      onBack={handleBack}
      provider={provider}
      direction={direction}
      symbol={asset?.symbol ?? ''}
      network={asset?.networkName ?? ''}
      amountUsd={Number(amountUsd)}
      phase={phase}
      webView={checkout.webView}
      error={checkout.error}
      missing={isCallbackRoute ? null : missing}
      onRetry={checkout.retry}
      onReopen={checkout.reopen}
      canReopen={checkout.canReopen}
      onCheckStatus={checkout.checkStatus}
      onCancel={checkout.cancel}
      onLeaveInBackground={() => router.back()}
      onChooseProvider={checkout.cancel}
      deposit={
        deposit
          ? {
              quantity: deposit.assetQuantity ?? '',
              asset: deposit.asset ?? asset?.symbol ?? '',
              network: deposit.network ?? asset?.networkName ?? '',
              address: deposit.destinationAddress,
            }
          : null
      }
      onSendDeposit={checkout.sendDeposit}
      onCancelDeposit={checkout.dismissDeposit}
    />
  );
}
