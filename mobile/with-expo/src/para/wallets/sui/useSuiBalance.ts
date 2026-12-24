import { useQuery } from '@tanstack/react-query';
import { MIST_DECIMALS, suiClient } from '@/para/wallets/sui/client';
import type { BalanceReader } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useSuiBalance(address: string | null): BalanceReader {
  const { data, isLoading, error } = useQuery({
    queryKey: ['sui-balance', address],
    enabled: address !== null,
    queryFn: async () => {
      if (address === null) {
        throw new Error('The wallet has no address yet.');
      }
      const { balance } = await suiClient.core.getBalance({ owner: address });
      return BigInt(balance.balance);
    },
  });
  return {
    isLoading,
    error: error ? errorMessage(error) : null,
    balance: data === undefined ? null : { units: data, decimals: MIST_DECIMALS, symbol: 'SUI' },
  };
}
