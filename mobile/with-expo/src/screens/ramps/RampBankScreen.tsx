import { useLocalSearchParams, useRouter } from 'expo-router';
import { shortAddress } from '@/lib/format';
import { useBankCheckout } from '@/para/ramps/brale-ach/useBankCheckout';
import { useRampCheckoutSetup } from '@/para/ramps/useRampCheckoutSetup';
import { readCheckoutParams } from '@/screens/ramps/rampRoutes';
import { RampBankView } from '@/ui/views/ramps/RampBankView';

export function RampBankScreen() {
  const router = useRouter();
  const { assetImplementationId, amountUsd } = readCheckoutParams(useLocalSearchParams());
  const { asset, wallet, missing } = useRampCheckoutSetup(assetImplementationId, 'buy');

  const checkout = useBankCheckout({
    walletId: wallet?.walletId ?? null,
    assetImplementationId,
    amountUsd,
  });

  return (
    <RampBankView
      onBack={() => router.back()}
      phase={missing ? 'failed' : checkout.phase}
      reviewMode={checkout.reviewMode}
      isLinking={checkout.isLinking}
      isSubmitting={checkout.isSubmitting}
      amountUsd={Number(amountUsd)}
      symbol={asset?.symbol ?? ''}
      network={asset?.networkName ?? ''}
      walletAddress={wallet ? shortAddress(wallet.address) : ''}
      savedBankLabel={checkout.savedBankLabel}
      debitBankLabel={checkout.debitBankLabel}
      legalName={checkout.legalName}
      onLegalNameChange={checkout.setLegalName}
      legalNameError={checkout.legalNameError}
      email={checkout.email}
      onEmailChange={checkout.setEmail}
      emailError={checkout.emailError}
      phone={checkout.phone}
      onPhoneChange={checkout.setPhone}
      phoneError={checkout.phoneError}
      isIdentityMismatch={checkout.isIdentityMismatch}
      authorizationText={checkout.authorizationText}
      onContinue={checkout.confirm}
      onLinkDifferentBank={checkout.linkDifferentBank}
      error={checkout.error}
      missing={missing}
      onRetry={missing ? null : checkout.retry}
      onDone={() => router.back()}
      onBackToHub={() => router.back()}
    />
  );
}
