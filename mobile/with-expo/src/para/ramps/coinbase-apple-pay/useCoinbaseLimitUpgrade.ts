import { useState } from 'react';
import { openBrowserAsync } from 'expo-web-browser';
import { errorMessage } from '@/lib/errors';
import { para } from '@/para/client';

export type CoinbaseLimitUpgrade = {
  run: () => Promise<void>;
  isRunning: boolean;
  error: string | null;
};

export function useCoinbaseLimitUpgrade(phone: string | null): CoinbaseLimitUpgrade {
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    if (!phone) {
      return;
    }
    setIsRunning(true);
    setError(null);
    try {
      const { upgradeUrl } = await para.createCoinbaseOnrampLimitUpgrade({ phoneNumber: phone });
      if (!upgradeUrl) {
        throw new Error('Coinbase returned no limit upgrade link.');
      }
      await openBrowserAsync(upgradeUrl);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setIsRunning(false);
    }
  };

  return { run, isRunning, error };
}
