import { useGelatoSmartAccount } from '@getpara/react-native-wallet/aa/gelato';
import { GELATO_API_KEY } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountSession } from '@/para/smart-account/types';
import { evmChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function useGelatoAccount(): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = useGelatoSmartAccount({
    apiKey: GELATO_API_KEY,
    chain: evmChain,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
