import { useAlchemySmartAccount } from '@getpara/react-native-wallet/aa/alchemy';
import { ALCHEMY_API_KEY, ALCHEMY_GAS_POLICY_ID } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountOptions, SmartAccountSession } from '@/para/smart-account/types';
import { evmChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function useAlchemyAccount({ mode }: SmartAccountOptions): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = useAlchemySmartAccount({
    apiKey: ALCHEMY_API_KEY,
    gasPolicyId: ALCHEMY_GAS_POLICY_ID,
    chain: evmChain,
    mode,
    accountVersion: 'v2',
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
