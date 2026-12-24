import { useState } from 'react';
import { useCreateWallet } from '@getpara/react-native-wallet';
import { toParaWalletType } from '@/para/networks';
import type { WalletChain } from '@/lib/chains';
import { errorMessage } from '@/lib/errors';

export type CreateChainWallet = {
  run: (chain: WalletChain) => Promise<void>;
  creatingChain: WalletChain | null;
  error: string | null;
};

export function useCreateChainWallet(): CreateChainWallet {
  const { createWalletAsync } = useCreateWallet();
  const [creatingChain, setCreatingChain] = useState<WalletChain | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (chain: WalletChain) => {
    setCreatingChain(chain);
    setError(null);
    try {
      await createWalletAsync({ type: toParaWalletType(chain) });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setCreatingChain(null);
    }
  };

  return { run, creatingChain, error };
}
