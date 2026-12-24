import { useQuery } from '@tanstack/react-query';
import type { AuthFactorView } from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';
import { para } from '@/para/client';

export const LINKED_LOGINS_QUERY_KEY = ['para', 'auth-factors'] as const;

export type LinkedLogin = AuthFactorView<string>;

const LOGIN_FACTOR_TYPES = new Set<LinkedLogin['type']>([
  'EMAIL',
  'PHONE',
  'OAUTH',
  'EXTERNAL_WALLET',
]);

export type LinkedLogins = {
  logins: LinkedLogin[];
  isLoading: boolean;
  error: string | null;
  reload: () => void;
};

export function useLinkedLogins(): LinkedLogins {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: LINKED_LOGINS_QUERY_KEY,
    queryFn: () => para.getAuthFactors(),
  });
  return {
    logins: (data ?? []).filter((factor) => LOGIN_FACTOR_TYPES.has(factor.type)),
    isLoading: isPending,
    error: error ? errorMessage(error) : null,
    reload: () => {
      void refetch();
    },
  };
}
