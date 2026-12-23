import { useCDPSmartAccount } from '@getpara/react-native-wallet/aa/cdp';
import { baseChain } from '@/para/networks';
import { CDP_RPC_TOKEN } from '@/para/smart-account/config';
import { toSmartAccountSession } from '@/para/smart-account/session';
import type { SmartAccountSession } from '@/para/smart-account/types';
import { useChainWallet } from '@/para/wallets/useChainWallet';

export function useCdpAccount(): SmartAccountSession {
  const wallet = useChainWallet('evm');
  const query = useCDPSmartAccount({
    rpcToken: CDP_RPC_TOKEN,
    chain: baseChain,
    walletId: wallet?.walletId,
    enabled: wallet !== null,
  });
  return toSmartAccountSession(query, wallet !== null);
}
