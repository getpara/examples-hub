import { useParaViemSignTypedData } from '@getpara/react-native-wallet/evm/viem';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useViemClient } from '@/para/wallets/evm/viem/useViemClient';
import { DEMO_ORDER, DEMO_ORDER_PREVIEW } from '@/para/wallets/evm/demo';
import type { MessageSigner } from '@/para/wallets/types';

export function useViemSignTypedData(wallet: ChainWallet): MessageSigner {
  const viemClient = useViemClient(wallet.walletId);
  const { signTypedDataAsync } = useParaViemSignTypedData(viemClient);
  return {
    isReady: viemClient !== null,
    typedData: DEMO_ORDER_PREVIEW,
    sign: () => signTypedDataAsync(DEMO_ORDER),
  };
}
