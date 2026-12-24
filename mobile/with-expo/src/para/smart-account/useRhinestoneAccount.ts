import { useRhinestoneSmartAccount } from '@getpara/react-native-wallet/aa/rhinestone';
import { PIMLICO_API_KEY, RHINESTONE_API_KEY } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountSession } from '@/para/smart-account/types';
import { evmChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function useRhinestoneAccount(): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = useRhinestoneSmartAccount({
    rhinestoneApiKey: RHINESTONE_API_KEY,
    pimlicoApiKey: PIMLICO_API_KEY,
    chain: evmChain,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
