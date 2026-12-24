import { toRampAsset } from '@/para/ramps/catalog';
import type { RampAsset, RampDirection } from '@/para/ramps/types';
import { useRampCatalog } from '@/para/ramps/useRampCatalog';
import { useChainWallet, type ChainWallet } from '@/para/wallets/useChainWallet';

export type RampMissingSetup = 'asset' | 'wallet';

export type RampCheckoutSetup = {
  isLoading: boolean;
  asset: RampAsset | null;
  wallet: ChainWallet | null;
  missing: RampMissingSetup | null;
};

export function useRampCheckoutSetup(
  assetImplementationId: string,
  direction: RampDirection
): RampCheckoutSetup {
  const catalog = useRampCatalog();
  const item = catalog.items.find(
    (candidate) => candidate.assetImplementationId === assetImplementationId
  );
  const asset = item ? toRampAsset(item, direction) : null;
  const wallet = useChainWallet(asset?.chain ?? null);
  const missing = catalog.isLoading ? null : !asset ? 'asset' : !wallet ? 'wallet' : null;
  return { isLoading: catalog.isLoading, asset, wallet, missing };
}
