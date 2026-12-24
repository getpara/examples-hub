import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { LINKED_LOGINS_QUERY_KEY } from '@/para/account/linking/useLinkedLogins';
import { linkErrorCode, type LinkOutcome } from '@/para/account/linking/linkError';
import { errorMessage } from '@/lib/errors';

export type LoginChange = {
  run: (change: () => Promise<void>) => Promise<LinkOutcome>;
  isRunning: boolean;
  error: string | null;
  clearError: () => void;
};

export function useLoginChange(): LoginChange {
  const queryClient = useQueryClient();
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (change: () => Promise<void>): Promise<LinkOutcome> => {
    setIsRunning(true);
    setError(null);
    try {
      await change();
      await queryClient.invalidateQueries({ queryKey: LINKED_LOGINS_QUERY_KEY });
      return 'done';
    } catch (caught) {
      const message = errorMessage(caught);
      const code = linkErrorCode(message);
      if (code !== 'CANCELLED') {
        setError(message);
      }
      return code ?? 'failed';
    } finally {
      setIsRunning(false);
    }
  };

  return { run, isRunning, error, clearError: () => setError(null) };
}
