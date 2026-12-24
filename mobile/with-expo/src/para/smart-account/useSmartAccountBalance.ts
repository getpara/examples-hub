import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createPublicClient, http } from 'viem';
import type { SmartAccount } from '@/para/smart-account/types';
import type { TokenAmount } from '@/para/wallets/types';

export type SmartAccountBalance = { isLoading: boolean; balance: TokenAmount | null };

export function useSmartAccountBalance(account: SmartAccount | null): SmartAccountBalance {
  const chain = account?.chain ?? null;
  const publicClient = useMemo(
    () => (chain ? createPublicClient({ chain, transport: http() }) : null),
    [chain]
  );
  const query = useQuery({
    queryKey: ['smart-account-balance', chain?.id ?? null, account?.smartAccountAddress ?? null],
    queryFn: async (): Promise<TokenAmount | null> => {
      if (!account || !publicClient) {
        return null;
      }
      const units = await publicClient.getBalance({ address: account.smartAccountAddress });
      const { decimals, symbol } = account.chain.nativeCurrency;
      return { units, decimals, symbol };
    },
    enabled: account !== null,
  });
  return { isLoading: query.isLoading, balance: query.data ?? null };
}
