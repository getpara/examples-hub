import { evmChain } from '@/para/networks';
import { providersForMode, type SmartAccountProviderId } from '@/para/smart-account/providers';
import type { SmartAccountMode } from '@/para/smart-account/types';
import type { SmartAccountProviderRow } from '@/ui/views/smart-account/types';

export function providerRows(
  mode: SmartAccountMode,
  onPick: (id: SmartAccountProviderId) => void
): SmartAccountProviderRow[] {
  return providersForMode(mode).map((provider) => ({
    id: provider.id,
    network: provider.chain.id === evmChain.id ? null : provider.chain.name,
    state: 'idle',
    onPress: () => onPick(provider.id),
  }));
}
