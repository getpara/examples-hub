import { useQuery } from '@tanstack/react-query';
import { address } from '@solana/kit';
import { LAMPORTS_DECIMALS, solanaClient } from '@/para/wallets/solana/client';
import type { BalanceReader } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useSolanaBalance(walletAddress: string | null): BalanceReader {
  const { data, isLoading, error } = useQuery({
    queryKey: ['solana-balance', walletAddress],
    enabled: walletAddress !== null,
    queryFn: async () => {
      if (walletAddress === null) {
        throw new Error('The wallet has no address yet.');
      }
      return (await solanaClient.getBalance(address(walletAddress)).send()).value;
    },
  });
  return {
    isLoading,
    error: error ? errorMessage(error) : null,
    balance:
      data === undefined ? null : { units: data, decimals: LAMPORTS_DECIMALS, symbol: 'SOL' },
  };
}
