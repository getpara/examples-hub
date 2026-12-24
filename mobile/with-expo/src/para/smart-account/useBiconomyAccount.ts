import { useBiconomySmartAccount } from '@getpara/react-native-wallet/aa/biconomy';
import { BICONOMY_API_KEY } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountOptions, SmartAccountSession } from '@/para/smart-account/types';
import { baseChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function useBiconomyAccount({ mode }: SmartAccountOptions): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = useBiconomySmartAccount({
    apiKey: BICONOMY_API_KEY,
    chain: baseChain,
    mode,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
