import { useQuery } from '@tanstack/react-query';
import { suiClient } from '@/para/wallets/sui/client';
import type { Confirmation } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useSuiConfirmation(digest: string): Confirmation {
  const { data, error } = useQuery({
    queryKey: ['sui-confirmation', digest],
    queryFn: () => suiClient.core.waitForTransaction({ digest }),
    retry: false,
    staleTime: Infinity,
  });
  if (error) {
    return { status: 'failed', error: errorMessage(error) };
  }
  if (data?.$kind === 'FailedTransaction') {
    return { status: 'failed', error: `Transaction ${digest} failed.` };
  }
  return { status: data ? 'confirmed' : 'waiting', error: null };
}
