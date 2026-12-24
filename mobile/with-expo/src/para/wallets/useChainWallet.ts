import { useAccount } from '@getpara/react-native-wallet';
import { para } from '@/para/client';
import { toParaWalletType } from '@/para/networks';
import type { WalletChain } from '@/lib/chains';

export type ChainWallet = { walletId: string; address: string };

export function useChainWallet(chain: WalletChain | null): ChainWallet | null {
  const { embedded } = useAccount();
  if (!chain) {
    return null;
  }
  const walletType = toParaWalletType(chain);
  const wallet = (embedded.wallets ?? []).find(
    (candidate) => candidate.type === walletType && !candidate.isExternal
  );
  if (!wallet) {
    return null;
  }
  const address = para.getDisplayAddress(wallet.id, { addressType: walletType }) || wallet.address;
  if (!address) {
    return null;
  }
  return { walletId: wallet.id, address };
}
