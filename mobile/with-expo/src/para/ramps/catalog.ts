import {
  isBraleProvider,
  OnRampPurchaseType,
  type OnRampAssetImplementation,
  type OnRampProviderSupport,
  type TWalletType,
} from '@getpara/react-native-wallet';
import { WALLET_CHAINS, type WalletChain } from '@/lib/chains';
import { toParaWalletType } from '@/para/networks';
import type { RampAsset, RampDirection, RampPaymentMethod } from '@/para/ramps/types';

const BRALE_MAX_WITHDRAWAL_USD = 50000;

export function purchaseTypeOf(direction: RampDirection): OnRampPurchaseType {
  return direction === 'sell' ? OnRampPurchaseType.SELL : OnRampPurchaseType.BUY;
}

export function backsDirection(support: OnRampProviderSupport, direction: RampDirection): boolean {
  return direction === 'sell' ? support.isSell : support.isBuy;
}

export function withBraleWithdrawalLimits(
  item: OnRampAssetImplementation,
  direction: RampDirection
): OnRampAssetImplementation {
  if (direction !== 'sell') {
    return item;
  }
  return {
    ...item,
    providers: item.providers.map((support) =>
      isBraleProvider(support)
        ? {
            ...support,
            minAmount: support.minAmount ?? 0.01,
            maxAmount: BRALE_MAX_WITHDRAWAL_USD,
          }
        : support
    ),
  };
}

export function isBraleBankSell(support: OnRampProviderSupport): boolean {
  return isBraleProvider(support) && support.isSell && support.paymentMethods.includes('BANK');
}

function chainOfWalletType(walletType: TWalletType): WalletChain | null {
  return WALLET_CHAINS.find((chain) => toParaWalletType(chain) === walletType) ?? null;
}

export function toRampAsset(item: OnRampAssetImplementation, direction: RampDirection): RampAsset {
  const paymentMethods = new Set<RampPaymentMethod>();
  for (const support of item.providers) {
    if (backsDirection(support, direction)) {
      support.paymentMethods.forEach((method) => paymentMethods.add(method));
    }
  }
  return {
    assetImplementationId: item.assetImplementationId,
    symbol: item.symbol,
    networkName: item.networkName,
    walletType: item.walletType,
    chain: chainOfWalletType(item.walletType),
    paymentMethods: [...paymentMethods],
  };
}
