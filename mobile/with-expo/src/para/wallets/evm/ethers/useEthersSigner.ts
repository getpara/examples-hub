import { useParaEthersSigner } from '@getpara/react-native-wallet/evm/ethers';
import { ParaEthersSigner } from '@getpara/ethers-v6-integration';
import { ethersProvider } from '@/para/wallets/evm/ethers/provider';

export function useEthersSigner(walletId: string): ParaEthersSigner | null {
  const { ethersSigner } = useParaEthersSigner({ walletId, provider: ethersProvider });
  return ethersSigner instanceof ParaEthersSigner ? ethersSigner : null;
}
