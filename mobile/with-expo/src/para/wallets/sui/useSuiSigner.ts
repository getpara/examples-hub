import { useParaSuiSigner } from '@getpara/react-native-wallet/sui';
import type { ParaSuiSigner } from '@getpara/sui-sdk-integration';
import { suiNetwork } from '@/para/networks';
import { suiClient } from '@/para/wallets/sui/client';

export function useSuiSigner(walletId: string): ParaSuiSigner | null {
  const { suiSigner } = useParaSuiSigner({
    walletId,
    client: suiClient,
    network: suiNetwork.network,
  });
  return suiSigner ?? null;
}
