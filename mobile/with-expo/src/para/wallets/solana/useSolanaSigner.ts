import { useParaSolanaSigner } from '@getpara/react-native-wallet/solana';
import { ParaSolanaSigner } from '@getpara/solana-signers-v2-integration';
import { solanaClient } from '@/para/wallets/solana/client';

export function useSolanaSigner(walletId: string): ParaSolanaSigner | null {
  const { solanaSigner } = useParaSolanaSigner({ walletId, rpc: solanaClient });
  return solanaSigner instanceof ParaSolanaSigner ? solanaSigner : null;
}
