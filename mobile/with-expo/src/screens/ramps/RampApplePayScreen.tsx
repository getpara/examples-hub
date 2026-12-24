import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { shortAddress } from '@/lib/format';
import { useApplePayCheckout } from '@/para/ramps/coinbase-apple-pay/useApplePayCheckout';
import { useApplePayContact } from '@/para/ramps/coinbase-apple-pay/useApplePayContact';
import { useCoinbaseLimitUpgrade } from '@/para/ramps/coinbase-apple-pay/useCoinbaseLimitUpgrade';
import { useRampCheckoutSetup } from '@/para/ramps/useRampCheckoutSetup';
import { readCheckoutParams } from '@/screens/ramps/rampRoutes';
import { RampApplePayView } from '@/ui/views/ramps/RampApplePayView';

export function RampApplePayScreen() {
  const router = useRouter();
  const { assetImplementationId, amountUsd } = readCheckoutParams(useLocalSearchParams());
  const { asset, wallet, missing } = useRampCheckoutSetup(assetImplementationId, 'buy');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const contactInput = { email: emailInput, phoneDigits: phoneInput };

  const contact = useApplePayContact();
  const checkout = useApplePayCheckout({
    walletId: wallet?.walletId ?? null,
    assetImplementationId,
    amountUsd,
    email: contact.email,
    phone: contact.phone,
  });
  const limitUpgrade = useCoinbaseLimitUpgrade(contact.phone);
  const { phase } = checkout;

  useEffect(() => {
    if (phase === 'settled') {
      router.back();
    }
  }, [phase, router]);

  return (
    <RampApplePayView
      onBack={() => router.back()}
      phase={missing && phase !== 'unavailable' ? 'failed' : phase}
      email={{
        value: contact.email ?? emailInput,
        onChange: setEmailInput,
        isVerified: contact.email !== null,
      }}
      phone={{
        value: contact.phone ?? phoneInput,
        onChange: setPhoneInput,
        isVerified: contact.phone !== null,
      }}
      canVerify={contact.canLink(contactInput)}
      isVerifying={contact.isRunning}
      contactProblem={contact.problem}
      verifyError={contact.error}
      onVerify={() => {
        void contact.run(contactInput);
      }}
      quote={checkout.quote}
      walletAddress={wallet ? shortAddress(wallet.address) : ''}
      network={asset?.networkName ?? ''}
      symbol={asset?.symbol ?? ''}
      limitRemainingUsd={checkout.limit?.remainingUsd ?? null}
      limitError={checkout.limitError}
      canRaiseLimit={checkout.canRaiseLimit}
      isRaisingLimit={limitUpgrade.isRunning}
      raiseLimitError={limitUpgrade.error}
      onRaiseLimit={() => {
        void limitUpgrade.run();
      }}
      webView={checkout.webView}
      error={checkout.error}
      stopReason={checkout.stopReason}
      missing={missing}
      onRetry={missing ? null : checkout.retry}
      onBackToHub={() => router.back()}
    />
  );
}
