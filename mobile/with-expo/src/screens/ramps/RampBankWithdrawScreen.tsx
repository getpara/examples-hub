import { useEffect, useState } from 'react';
import { usePreventRemove } from '@react-navigation/native';
import { setStringAsync } from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { shortAddress } from '@/lib/format';
import { useBankWithdraw } from '@/para/ramps/brale-offramp/useBankWithdraw';
import { useRampCheckoutSetup } from '@/para/ramps/useRampCheckoutSetup';
import { readCheckoutParams } from '@/screens/ramps/rampRoutes';
import { checkoutErrorMessage } from '@/ui/views/ramps/checkoutErrorMessage';
import { RampBankWithdrawView } from '@/ui/views/ramps/RampBankWithdrawView';

const COPIED_RESET_MS = 2000;

export function RampBankWithdrawScreen() {
  const router = useRouter();
  const { assetImplementationId, amountUsd } = readCheckoutParams(useLocalSearchParams());
  const { isLoading, asset, wallet, missing } = useRampCheckoutSetup(assetImplementationId, 'sell');
  const withdraw = useBankWithdraw({
    walletId: wallet?.walletId ?? null,
    amountUsd,
    assetImplementationId,
    fallbackSymbol: asset?.symbol ?? '',
    fallbackNetwork: asset?.networkName ?? '',
  });
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const [isClosingToHome, setIsClosingToHome] = useState(false);

  usePreventRemove(withdraw.isNavigationBlocked && !isClosingToHome, () => {});

  useEffect(() => {
    if (isClosingToHome) {
      router.dismissTo('/home');
    }
  }, [isClosingToHome, router]);

  useEffect(() => {
    if (!copiedHash) {
      return;
    }
    const timer = setTimeout(() => setCopiedHash(null), COPIED_RESET_MS);
    return () => clearTimeout(timer);
  }, [copiedHash]);

  const exit = () => router.back();
  const closeToHome = () => setIsClosingToHome(true);
  const back = () => (missing ? exit() : withdraw.handleBack(exit));
  const { transactionHash } = withdraw.tracker;

  const copyHash = async () => {
    if (transactionHash) {
      await setStringAsync(transactionHash);
      setCopiedHash(transactionHash);
    }
  };

  return (
    <RampBankWithdrawView
      phase={missing ? 'failed' : isLoading ? 'loading' : withdraw.phase}
      isLoadingBanks={withdraw.isLoadingBanks}
      onBack={back}
      onHardwareBack={back}
      banksStep={withdraw.banksStep}
      directForm={withdraw.directForm}
      review={{
        ...withdraw.review,
        walletLabel: wallet ? shortAddress(wallet.address) : '',
        onClose: closeToHome,
      }}
      tracker={{
        ...withdraw.tracker,
        isHashCopied: transactionHash !== null && copiedHash === transactionHash,
        onCopyHash: () => {
          void copyHash();
        },
        onDone: closeToHome,
      }}
      failure={{
        ...withdraw.failure,
        errorMessage: checkoutErrorMessage(missing, withdraw.failure.errorMessage),
        isDepositUnknown: !missing && withdraw.failure.isDepositUnknown,
        onTryAgain: missing ? null : withdraw.failure.onTryAgain,
        onBackToHub:
          withdraw.failure.isDepositUnknown || Boolean(withdraw.failure.sentTransactionHash)
            ? closeToHome
            : exit,
      }}
    />
  );
}
