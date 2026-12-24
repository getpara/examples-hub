import { useParaViemClient } from '@getpara/react-native-wallet/evm/viem';
import { http, type WalletClient } from 'viem';
import { evmChain } from '@/para/networks';

const transport = http();

export function useViemClient(walletId: string): WalletClient | null {
  const { viemClient } = useParaViemClient({
    walletId,
    walletClientConfig: { chain: evmChain, transport },
  });
  return viemClient ?? null;
}
