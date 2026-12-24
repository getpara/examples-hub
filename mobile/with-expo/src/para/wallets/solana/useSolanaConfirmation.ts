import { useQuery } from '@tanstack/react-query';
import { signature } from '@solana/kit';
import { solanaClient } from '@/para/wallets/solana/client';
import type { Confirmation } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

const POLL_MS = 2000;

export function useSolanaConfirmation(hash: string): Confirmation {
  const { data, error } = useQuery({
    queryKey: ['solana-confirmation', hash],
    queryFn: async () => {
      const { value } = await solanaClient.getSignatureStatuses([signature(hash)]).send();
      return value[0] ?? null;
    },
    refetchInterval: (query) => {
      const status = query.state.data;
      return status && (status.err || status.confirmationStatus !== 'processed') ? false : POLL_MS;
    },
  });
  if (error) {
    return { status: 'failed', error: errorMessage(error) };
  }
  if (data?.err) {
    return { status: 'failed', error: JSON.stringify(data.err) };
  }
  const isConfirmed =
    data?.confirmationStatus === 'confirmed' || data?.confirmationStatus === 'finalized';
  return {
    status: isConfirmed ? 'confirmed' : 'waiting',
    error: null,
  };
}
