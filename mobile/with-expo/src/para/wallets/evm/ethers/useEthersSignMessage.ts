import { useParaEthersSignMessage } from '@getpara/react-native-wallet/evm/ethers';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useEthersSigner } from '@/para/wallets/evm/ethers/useEthersSigner';
import type { MessageSigner } from '@/para/wallets/types';

export function useEthersSignMessage(wallet: ChainWallet): MessageSigner {
  const signer = useEthersSigner(wallet.walletId);
  const { signMessageAsync } = useParaEthersSignMessage(signer);
  return {
    isReady: signer !== null,
    typedData: null,
    sign: (message) => signMessageAsync(message),
  };
}
