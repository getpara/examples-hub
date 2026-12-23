import { useQuery } from '@tanstack/react-query';
import { evmClient } from '@/para/wallets/evm/client';
import type { Confirmation } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useEvmConfirmation(hash: string): Confirmation {
  const { data, error } = useQuery({
    queryKey: ['evm-confirmation', hash],
    queryFn: () => evmClient.waitForTransactionReceipt({ hash: hash as `0x${string}` }),
    retry: false,
    staleTime: Infinity,
  });
  if (error) {
    return { status: 'failed', error: errorMessage(error) };
  }
  if (data && data.status !== 'success') {
    return {
      status: 'failed',
      error: `Transaction ${data.status}`,
    };
  }
  return { status: data ? 'confirmed' : 'waiting', error: null };
}
