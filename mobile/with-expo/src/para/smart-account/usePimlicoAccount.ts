import { usePimlicoSmartAccount } from '@getpara/react-native-wallet/aa/pimlico';
import { PIMLICO_API_KEY } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountOptions, SmartAccountSession } from '@/para/smart-account/types';
import { evmChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function usePimlicoAccount({ mode }: SmartAccountOptions): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = usePimlicoSmartAccount({
    apiKey: PIMLICO_API_KEY,
    chain: evmChain,
    mode,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
