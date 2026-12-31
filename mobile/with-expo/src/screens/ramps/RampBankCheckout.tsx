import { usePreventRemove } from '@react-navigation/native';
import { useBankCheckout } from '@/para/ramps/brale-ach/useBankCheckout';
import { RampBankView } from '@/ui/views/ramps/RampBankView';
import type { MissingSetup } from '@/ui/views/ramps/checkoutErrorMessage';

type RampBankCheckoutProps = {
  walletId: string | null;
  walletAddress: string;
  assetImplementationId: string;
  amountUsd: string;
  symbol: string;
  network: string;
  missing: MissingSetup | null;
  linkNewBank: boolean;
  onLinkDifferentBank: () => void;
  onExit: () => void;
};

export function RampBankCheckout({
  walletId,
  walletAddress,
  assetImplementationId,
  amountUsd,
  symbol,
  network,
  missing,
  linkNewBank,
  onLinkDifferentBank,
  onExit,
}: RampBankCheckoutProps) {
  const checkout = useBankCheckout({ walletId, assetImplementationId, amountUsd, linkNewBank });
  usePreventRemove(checkout.isNavigationBlocked, () => {});

  return (
    <RampBankView
      onBack={() => {
        if (!checkout.isNavigationBlocked) {
          onExit();
        }
      }}
      onHardwareBack={checkout.isNavigationBlocked ? () => {} : undefined}
      phase={missing ? 'failed' : checkout.phase}
      reviewMode={checkout.reviewMode}
      plaidLinkMode={checkout.plaidLinkMode}
      balanceCheck={checkout.balanceCheck}
      testMode={checkout.testMode}
      isLinking={checkout.isLinking}
      isSubmitting={checkout.isSubmitting}
      amountUsd={Number(amountUsd)}
      symbol={symbol}
      network={network}
      walletAddress={walletAddress}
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
      onLinkDifferentBank={onLinkDifferentBank}
      error={checkout.error}
      missing={missing}
      onRetry={missing ? null : checkout.retry}
      onDone={onExit}
      onBackToHub={onExit}
    />
  );
}
