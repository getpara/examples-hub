import {
  isKycShareProvider,
  useKycStatus as useParaKycStatus,
  type KycStatus,
} from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';

const KYC_POLL_INTERVAL_MS = 3_000;

export type KycStatusRead = {
  status: KycStatus | null;
  canRetry: boolean;
  isFetching: boolean;
  error: string | null;
  canShareWith: (provider: string) => boolean;
  isSharedWith: (provider: string) => boolean;
  refetch: () => Promise<void>;
};

export function useKycStatus(enabled: boolean, pollUntilResolved = false): KycStatusRead {
  const kyc = useParaKycStatus({
    enabled,
    refetchInterval: (query) => {
      const current = query.state.data?.status;
      if (current === 'in_progress' || current === 'on_hold') {
        return KYC_POLL_INTERVAL_MS;
      }
      if (pollUntilResolved && current === 'not_started') {
        return KYC_POLL_INTERVAL_MS;
      }
      return false;
    },
  });

  return {
    status: kyc.data?.status ?? null,
    canRetry: kyc.data?.canRetry ?? false,
    isFetching: kyc.isFetching,
    error: kyc.error ? errorMessage(kyc.error) : null,
    canShareWith: (provider) =>
      isKycShareProvider(provider) &&
      kyc.data?.status === 'approved' &&
      !(kyc.data.sharedProviders ?? []).includes(provider),
    isSharedWith: (provider) =>
      isKycShareProvider(provider) &&
      kyc.data?.status === 'approved' &&
      (kyc.data.sharedProviders ?? []).includes(provider),
    refetch: async () => {
      await kyc.refetch();
    },
  };
}
