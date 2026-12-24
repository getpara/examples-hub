import { useQuery } from '@tanstack/react-query';
import { NotFoundError } from '@stellar/stellar-sdk';
import { parseUnits } from 'viem';
import { stellarClient, STROOP_DECIMALS } from '@/para/wallets/stellar/client';
import type { BalanceReader } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useStellarBalance(address: string | null): BalanceReader {
  const { data, isLoading, error } = useQuery({
    queryKey: ['stellar-balance', address],
    enabled: address !== null,
    queryFn: async () => {
      if (address === null) {
        throw new Error('The wallet has no address yet.');
      }
      try {
        const account = await stellarClient.loadAccount(address);
        const native = account.balances.find((line) => line.asset_type === 'native');
        return parseUnits(native?.balance ?? '0', STROOP_DECIMALS);
      } catch (error) {
        if (error instanceof NotFoundError) {
          return 0n;
        }
        throw error;
      }
    },
    retry: false,
  });
  return {
    isLoading,
    error: error ? errorMessage(error) : null,
    balance: data === undefined ? null : { units: data, decimals: STROOP_DECIMALS, symbol: 'XLM' },
  };
}
