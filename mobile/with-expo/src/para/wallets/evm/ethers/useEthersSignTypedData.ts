import { useParaEthersSignTypedData } from '@getpara/react-native-wallet/evm/ethers';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useEthersSigner } from '@/para/wallets/evm/ethers/useEthersSigner';
import { DEMO_ORDER, DEMO_ORDER_PREVIEW } from '@/para/wallets/evm/demo';
import type { MessageSigner } from '@/para/wallets/types';

export function useEthersSignTypedData(wallet: ChainWallet): MessageSigner {
  const signer = useEthersSigner(wallet.walletId);
  const { signTypedDataAsync } = useParaEthersSignTypedData(signer);
  return {
    isReady: signer !== null,
    typedData: DEMO_ORDER_PREVIEW,
    sign: () =>
      signTypedDataAsync({
        domain: DEMO_ORDER.domain,
        types: { Order: [...DEMO_ORDER.types.Order] },
        value: { ...DEMO_ORDER.message },
      }),
  };
}
