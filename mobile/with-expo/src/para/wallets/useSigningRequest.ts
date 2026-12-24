import { useRef, useState } from 'react';
import { useTransactionReview } from '@getpara/react-native-wallet';
import { dismissTransactionReview } from '@/para/transactionReview';

export function useSigningRequest(onStop?: () => void) {
  const { status, error, reopenReview, cancelReview } = useTransactionReview();
  const active = useRef<{ stopped: boolean } | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  const run = async <T>(sign: () => Promise<T>) => {
    if (active.current) {
      return;
    }
    const request = { stopped: false };
    active.current = request;
    setIsSigning(true);
    try {
      return await sign();
    } catch (error) {
      if (!request.stopped) {
        throw error;
      }
      onStop?.();
    } finally {
      await dismissTransactionReview();
      active.current = null;
      setIsSigning(false);
    }
  };

  const stop = () => {
    const request = active.current;
    if (request && cancelReview()) {
      request.stopped = true;
    }
  };

  const review =
    isSigning && status === 'pending'
      ? { hasError: Boolean(error), onReopen: reopenReview, onStop: stop }
      : null;

  return { run, isSigning, review };
}
