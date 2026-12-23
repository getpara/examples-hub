import { smartAccountErrorCode } from '@/para/smart-account/errors';
import type { SmartAccount, SmartAccountSession } from '@/para/smart-account/types';

type SmartAccountQuery = {
  smartAccount: SmartAccount | null | undefined;
  error: Error | null;
  isError: boolean;
  isFetching: boolean;
  isSuccess: boolean;
  refetch: () => void;
};

export function toSmartAccountSession(
  query: SmartAccountQuery,
  hasWallet: boolean
): SmartAccountSession {
  const retry = () => {
    query.refetch();
  };
  if (query.smartAccount) {
    return { status: 'ready', account: query.smartAccount, errorCode: null, retry };
  }
  if (!hasWallet) {
    return { status: 'no-wallet', account: null, errorCode: null, retry };
  }
  if (query.isFetching) {
    return { status: 'preparing', account: null, errorCode: null, retry };
  }
  if (query.isError) {
    return {
      status: 'error',
      account: null,
      errorCode: smartAccountErrorCode(query.error),
      retry,
    };
  }
  if (query.isSuccess) {
    return { status: 'no-account', account: null, errorCode: null, retry };
  }
  return { status: 'preparing', account: null, errorCode: null, retry };
}
