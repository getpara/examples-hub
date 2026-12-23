import { useParaStellarSigner } from '@getpara/react-native-wallet/stellar';
import type { ParaStellarSigner } from '@getpara/stellar-sdk-v14-integration';
import { stellarNetwork } from '@/para/networks';

export function useStellarSigner(walletId: string): ParaStellarSigner | null {
  const { stellarSigner } = useParaStellarSigner({
    walletId,
    networkPassphrase: stellarNetwork.networkPassphrase,
  });
  return stellarSigner ?? null;
}
