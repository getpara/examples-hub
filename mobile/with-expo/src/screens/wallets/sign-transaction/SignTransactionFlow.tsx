import { usePreventRemove } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useSigningRequest } from '@/para/wallets/useSigningRequest';
import type { EvmLibrary, SignTransactionMode, TransactionSigner } from '@/para/wallets/types';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { shortAddress } from '@/lib/format';
import { resultHref } from '@/lib/result';
import {
  failedResult,
  signedResult,
  submittedResult,
  type FlowContext,
} from '@/screens/resultParams';
import { previewRows } from '@/screens/wallets/previewRows';
import { signTransactionPath, toHref } from '@/screens/wallets/walletRoutes';
import {
  SignTransactionView,
  type CosmosSignMode,
  type TransactionVariant,
} from '@/ui/views/wallets/SignTransactionView';

function variantOf(mode: SignTransactionMode): TransactionVariant {
  if (mode === 'evm-contract') {
    return 'contract';
  }
  return mode === 'stellar-auth-entry' ? 'auth-entry' : 'sign';
}

function signModeOf(mode: SignTransactionMode): CosmosSignMode | null {
  if (mode === 'cosmos-direct') {
    return 'direct';
  }
  return mode === 'cosmos-amino' ? 'amino' : null;
}

export type SignTransactionProps = {
  chain: WalletChain;
  library: EvmLibrary;
  mode: SignTransactionMode;
  wallet: ChainWallet;
};

type SignTransactionFlowProps = SignTransactionProps & {
  signer: TransactionSigner;
};

export function SignTransactionFlow({
  chain,
  library,
  mode,
  wallet,
  signer,
}: SignTransactionFlowProps) {
  const router = useRouter();
  const { run, isSigning, review } = useSigningRequest();
  usePreventRemove(review !== null, () => review?.onStop());
  const variant = variantOf(mode);
  const context: FlowContext = {
    chain,
    wallet: shortAddress(wallet.address),
    network: CHAINS[chain].network,
    retryPath: signTransactionPath(chain, library, mode),
  };
  const preview = signer.preview ? previewRows(signer.preview, CHAINS[chain].network) : null;

  const sign = async () => {
    try {
      const signed = await run(signer.sign);
      if (signed === undefined) {
        return;
      }
      const params =
        signed.kind === 'signature'
          ? signedResult(context, signed.value)
          : submittedResult(context, signed.value, signed.confirmed);
      router.replace(resultHref(params));
    } catch (error) {
      const artifactKind = variant === 'contract' ? 'transaction' : 'signature';
      router.replace(resultHref(failedResult(context, error, artifactKind)));
    }
  };

  return (
    <SignTransactionView
      chain={chain}
      address={wallet.address}
      variant={variant}
      signMode={signModeOf(mode)}
      rows={preview?.rows ?? null}
      rawLabel={preview?.rawLabel ?? ''}
      raw={preview?.raw ?? ''}
      draftError={signer.previewError}
      isReady={signer.isReady}
      isSigning={isSigning}
      review={review}
      onBack={() => router.back()}
      onChangeSignMode={(next) =>
        router.replace(
          toHref(
            signTransactionPath(chain, library, next === 'amino' ? 'cosmos-amino' : 'cosmos-direct')
          )
        )
      }
      onSign={sign}
    />
  );
}
