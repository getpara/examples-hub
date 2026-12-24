import { useQuery } from '@tanstack/react-query';
import { evmChain } from '@/para/networks';
import { evmClient } from '@/para/wallets/evm/client';
import type { BalanceReader } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useEvmBalance(address: string | null): BalanceReader {
  const { data, isLoading, error } = useQuery({
    queryKey: ['evm-balance', address],
    enabled: address !== null,
    queryFn: async () => {
      if (address === null) {
        throw new Error('The wallet has no address yet.');
      }
      return evmClient.getBalance({ address: address as `0x${string}` });
    },
  });
  return {
    isLoading,
    error: error ? errorMessage(error) : null,
    balance:
      data === undefined
        ? null
        : {
            units: data,
            decimals: evmChain.nativeCurrency.decimals,
            symbol: evmChain.nativeCurrency.symbol,
          },
  };
}
