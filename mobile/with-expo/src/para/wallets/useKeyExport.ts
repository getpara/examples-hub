import { useState } from 'react';
import { useExportPrivateKey } from '@getpara/react-native-wallet';
import { openBrowserAsync } from 'expo-web-browser';
import { errorMessage } from '@/lib/errors';

export type KeyExport = {
  isRunning: boolean;
  error: string | null;
  run: (walletId: string) => Promise<boolean>;
};

export function useKeyExport(): KeyExport {
  const { exportPrivateKeyAsync } = useExportPrivateKey();
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (walletId: string) => {
    setIsRunning(true);
    setError(null);
    try {
      const result = await exportPrivateKeyAsync({ walletId });
      await openBrowserAsync(result.url);
      return true;
    } catch (caught) {
      setError(errorMessage(caught));
      return false;
    } finally {
      setIsRunning(false);
    }
  };

  return { isRunning, error, run };
}
