import { usePortoSmartAccount } from '@getpara/react-native-wallet/aa/porto';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountSession } from '@/para/smart-account/types';
import { evmChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function usePortoAccount(): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = usePortoSmartAccount({
    chain: evmChain,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
