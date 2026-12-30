import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { shortAddress } from '@/lib/format';
import { useRampCheckoutSetup } from '@/para/ramps/useRampCheckoutSetup';
import { RampBankCheckout } from '@/screens/ramps/RampBankCheckout';
import { readCheckoutParams } from '@/screens/ramps/rampRoutes';

export function RampBankScreen() {
  const router = useRouter();
  const [sessionKey, setSessionKey] = useState(0);
  const { assetImplementationId, amountUsd } = readCheckoutParams(useLocalSearchParams());
  const { asset, wallet, missing } = useRampCheckoutSetup(assetImplementationId, 'buy');

  return (
    <RampBankCheckout
      key={sessionKey}
      walletId={wallet?.walletId ?? null}
      walletAddress={wallet ? shortAddress(wallet.address) : ''}
      assetImplementationId={assetImplementationId}
      amountUsd={amountUsd}
      symbol={asset?.symbol ?? ''}
      network={asset?.networkName ?? ''}
      missing={missing}
      linkNewBank={sessionKey > 0}
      onLinkDifferentBank={() => setSessionKey((current) => current + 1)}
      onExit={() => router.back()}
    />
  );
}
