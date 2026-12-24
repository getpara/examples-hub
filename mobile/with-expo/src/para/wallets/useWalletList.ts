import { useAccount } from '@getpara/react-native-wallet';
import { para } from '@/para/client';
import { toParaWalletType } from '@/para/networks';
import { useChainWallet, type ChainWallet } from '@/para/wallets/useChainWallet';
import { WALLET_CHAINS, type WalletChain } from '@/lib/chains';

export type WalletRowStatus = 'ready' | 'missing' | 'disabled';

export type WalletRow = { chain: WalletChain; status: WalletRowStatus; wallet: ChainWallet | null };

export type WalletList = {
  isLoading: boolean;
  isSignedIn: boolean;
  rows: WalletRow[];
};

function isEnabled(chain: WalletChain): boolean {
  const walletType = toParaWalletType(chain);
  return para.supportedWalletTypes.some((supported) => supported.type === walletType);
}

export function useWalletList(): WalletList {
  const { isLoading, isConnected } = useAccount();
  const wallets: Record<WalletChain, ChainWallet | null> = {
    evm: useChainWallet('evm'),
    solana: useChainWallet('solana'),
    cosmos: useChainWallet('cosmos'),
    stellar: useChainWallet('stellar'),
    sui: useChainWallet('sui'),
  };

  const rows: WalletRow[] = WALLET_CHAINS.map((chain) => ({
    chain,
    status: wallets[chain] ? 'ready' : isEnabled(chain) ? 'missing' : 'disabled',
    wallet: wallets[chain],
  }));

  return { isLoading, isSignedIn: isConnected, rows };
}
