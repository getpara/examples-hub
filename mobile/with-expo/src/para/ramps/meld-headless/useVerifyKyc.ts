import { useState } from 'react';
import { openBrowserAsync } from 'expo-web-browser';
import { isKycShareProvider, useCreateKycLink } from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';
import { para } from '@/para/client';

export type VerifyKyc = {
  startVerification: () => Promise<boolean>;
  openConsentDetails: (provider: string) => Promise<void>;
  isOpening: boolean;
  error: string | null;
};

export function useVerifyKyc(): VerifyKyc {
  const { createKycLinkAsync, isPending } = useCreateKycLink();
  const [isOpeningBrowser, setIsOpeningBrowser] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return {
    startVerification: async () => {
      setError(null);
      setIsOpeningBrowser(true);
      try {
        const link = await createKycLinkAsync();
        await openBrowserAsync(link.url);
        return true;
      } catch (err) {
        setError(errorMessage(err));
        return false;
      } finally {
        setIsOpeningBrowser(false);
      }
    },
    openConsentDetails: async (provider) => {
      if (!isKycShareProvider(provider)) {
        return;
      }
      setError(null);
      try {
        await openBrowserAsync(para.getKycShareConsentDetailsUrl({ provider }));
      } catch (err) {
        setError(errorMessage(err));
      }
    },
    isOpening: isPending || isOpeningBrowser,
    error,
  };
}
