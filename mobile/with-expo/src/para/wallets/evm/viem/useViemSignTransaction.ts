import { useParaViemSignTransaction } from '@getpara/react-native-wallet/evm/viem';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useViemClient } from '@/para/wallets/evm/viem/useViemClient';
import { useEvmTransferDraft } from '@/para/wallets/evm/useEvmTransferDraft';
import { evmChain } from '@/para/networks';
import type { TransactionSigner } from '@/para/wallets/types';

export function useViemSignTransaction(wallet: ChainWallet): TransactionSigner {
  const viemClient = useViemClient(wallet.walletId);
  const { request, preview, error } = useEvmTransferDraft(wallet.address);
  const { signTransactionAsync } = useParaViemSignTransaction(viemClient);
  return {
    isReady: viemClient !== null && request !== null,
    preview,
    previewError: error,
    sign: async () => {
      if (!request) {
        throw new Error('The demo transaction is not ready yet.');
      }
      const signed = await signTransactionAsync({ ...request, chain: evmChain });
      return { kind: 'signature', value: signed, confirmed: true };
    },
  };
}
