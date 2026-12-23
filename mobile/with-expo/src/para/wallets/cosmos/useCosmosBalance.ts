import { useQuery } from '@tanstack/react-query';
import { cosmosNetwork } from '@/para/networks';
import { atom, getCosmosClient } from '@/para/wallets/cosmos/client';
import type { BalanceReader } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useCosmosBalance(address: string | null): BalanceReader {
  const { data, isLoading, error } = useQuery({
    queryKey: ['cosmos-balance', address],
    enabled: address !== null,
    queryFn: async () => {
      if (address === null) {
        throw new Error('The wallet has no address yet.');
      }
      const client = await getCosmosClient();
      const coin = await client.getBalance(address, cosmosNetwork.denom);
      return BigInt(coin.amount);
    },
  });
  return {
    isLoading,
    error: error ? errorMessage(error) : null,
    balance: data === undefined ? null : atom(data),
  };
}
