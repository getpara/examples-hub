import { useThirdwebSmartAccount } from '@getpara/react-native-wallet/aa/thirdweb';
import { THIRDWEB_CLIENT_ID } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountOptions, SmartAccountSession } from '@/para/smart-account/types';
import { evmChain } from '@/para/networks';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function useThirdwebAccount({ mode }: SmartAccountOptions): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = useThirdwebSmartAccount({
    clientId: THIRDWEB_CLIENT_ID,
    chain: evmChain,
    mode,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
