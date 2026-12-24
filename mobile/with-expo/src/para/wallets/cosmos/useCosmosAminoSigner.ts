import { useParaCosmjsAminoSigner } from '@getpara/react-native-wallet/cosmos';
import { ParaAminoSigner } from '@getpara/cosmjs-v0-integration';
import { cosmosNetwork } from '@/para/networks';

export function useCosmosAminoSigner(walletId: string): ParaAminoSigner | null {
  const { aminoSigner } = useParaCosmjsAminoSigner({ walletId, prefix: cosmosNetwork.prefix });
  return aminoSigner instanceof ParaAminoSigner ? aminoSigner : null;
}
