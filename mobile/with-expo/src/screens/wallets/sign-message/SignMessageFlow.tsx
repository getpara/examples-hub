import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSigningRequest } from '@/para/wallets/useSigningRequest';
import type { EvmLibrary, MessageKind, MessageSigner } from '@/para/wallets/types';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { shortAddress } from '@/lib/format';
import { resultHref } from '@/lib/result';
import { failedResult, signedResult, type FlowContext } from '@/screens/resultParams';
import { typedDataRows } from '@/screens/wallets/previewRows';
import { signMessagePath } from '@/screens/wallets/walletRoutes';
import { SignMessageView } from '@/ui/views/wallets/SignMessageView';

const DEFAULT_MESSAGE = 'Sign in to Para Example';

export type SignMessageProps = {
  chain: WalletChain;
  library: EvmLibrary;
  kind: MessageKind;
  wallet: ChainWallet;
};

type SignMessageFlowProps = SignMessageProps & {
  signer: MessageSigner;
};

export function SignMessageFlow({ chain, library, kind, wallet, signer }: SignMessageFlowProps) {
  const router = useRouter();
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [isReviewOpen, setIsReviewOpen] = useState(kind === 'typed-data');
  const { run, isSigning, review } = useSigningRequest(() => setIsReviewOpen(false));
  const shortWallet = shortAddress(wallet.address);
  const context: FlowContext = {
    chain,
    wallet: shortWallet,
    network: CHAINS[chain].network,
    retryPath: signMessagePath(chain, library, kind),
  };

  const sign = async () => {
    try {
      const signature = await run(() => signer.sign(message));
      if (signature === undefined) {
        return;
      }
      router.replace(resultHref(signedResult(context, signature)));
    } catch (error) {
      router.replace(resultHref(failedResult(context, error, 'signature')));
    }
  };

  return (
    <SignMessageView
      chain={chain}
      address={wallet.address}
      shortAddress={shortWallet}
      network={CHAINS[chain].network}
      message={message}
      typedData={signer.typedData ? typedDataRows(signer.typedData) : null}
      isReady={signer.isReady}
      isReviewOpen={isReviewOpen}
      isSigning={isSigning}
      review={review}
      onBack={() => router.back()}
      onChangeMessage={setMessage}
      onReview={() => setIsReviewOpen(true)}
      onCloseReview={() => setIsReviewOpen(false)}
      onSign={sign}
    />
  );
}
