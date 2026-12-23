import { useParaViemSignMessage } from '@getpara/react-native-wallet/evm/viem';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useViemClient } from '@/para/wallets/evm/viem/useViemClient';
import type { MessageSigner } from '@/para/wallets/types';

export function useViemSignMessage(wallet: ChainWallet): MessageSigner {
  const viemClient = useViemClient(wallet.walletId);
  const { signMessageAsync } = useParaViemSignMessage(viemClient);
  return {
    isReady: viemClient !== null,
    typedData: null,
    sign: (message) => signMessageAsync({ message }),
  };
}
