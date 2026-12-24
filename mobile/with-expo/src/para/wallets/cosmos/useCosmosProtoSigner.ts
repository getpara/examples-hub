import { useParaCosmjsProtoSigner } from '@getpara/react-native-wallet/cosmos';
import { ParaProtoSigner } from '@getpara/cosmjs-v0-integration';
import { cosmosNetwork } from '@/para/networks';

export function useCosmosProtoSigner(walletId: string): ParaProtoSigner | null {
  const { protoSigner } = useParaCosmjsProtoSigner({ walletId, prefix: cosmosNetwork.prefix });
  return protoSigner instanceof ParaProtoSigner ? protoSigner : null;
}
