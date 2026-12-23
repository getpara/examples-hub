import { useParaSuiSignPersonalMessage } from '@getpara/react-native-wallet/sui';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useSuiSigner } from '@/para/wallets/sui/useSuiSigner';
import type { MessageSigner } from '@/para/wallets/types';

export function useSuiSignMessage(wallet: ChainWallet): MessageSigner {
  const signer = useSuiSigner(wallet.walletId);
  const { signPersonalMessageAsync } = useParaSuiSignPersonalMessage(signer);
  return {
    isReady: signer !== null,
    typedData: null,
    sign: async (message) => {
      const result = await signPersonalMessageAsync(new TextEncoder().encode(message));
      return result.signature;
    },
  };
}
