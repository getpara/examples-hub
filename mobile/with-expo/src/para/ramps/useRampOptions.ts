import { Platform } from 'react-native';
import {
  deriveOnRampOptions,
  findBankTransferImpl,
  getProviderMinAmount,
  isMeldRoutedProvider,
  providerAmountInRange,
  useOnRampConfig,
  type OnRampAssetImplementation,
  type OnRampPaymentMethod,
  type OnRampProviderSupport,
} from '@getpara/react-native-wallet';
import { WALLET_CHAINS } from '@/lib/chains';
import { errorMessage } from '@/lib/errors';
import { toParaWalletType } from '@/para/networks';
import {
  backsDirection,
  isBraleBankSell,
  purchaseTypeOf,
  toRampAsset,
  withBraleWithdrawalLimits,
} from '@/para/ramps/catalog';
import { toOnRampProvider } from '@/para/ramps/providers';
import { useRampCatalog } from '@/para/ramps/useRampCatalog';
import type {
  CatalogProvider,
  RampAsset,
  RampDirection,
  RampProviderOption,
} from '@/para/ramps/types';

const APP_WALLET_TYPES = WALLET_CHAINS.map(toParaWalletType);

const FALLBACK_AMOUNT_USD = 25;

const ALL_PAYMENT_FLOWS: Record<OnRampPaymentMethod, boolean> = {
  APPLE_PAY: true,
  CARD: true,
  BANK: true,
  WIDGET: true,
};

type RampOptionsParams = {
  direction: RampDirection;
  amountUsd: number | null;
  assetId: string | null;
};

export type RampOptions = {
  status: 'loading' | 'error' | 'ready';
  error: string | null;
  reload: () => void;
  isDirectionEnabled: boolean;
  amountUsd: number;
  reusableKycEnabled: boolean;
  assets: RampAsset[];
  asset: RampAsset | null;
  bankAsset: RampAsset | null;
  bankWithdrawAsset: RampAsset | null;
  bankWithdrawInRange: boolean;
  offersApplePay: boolean;
  offersProviders: boolean;
  cardProviders: RampProviderOption[];
  widgetProviders: RampProviderOption[];
  minAmountUsd: number | null;
  isAmountTooLow: boolean;
};

function toProviderOptions(
  item: OnRampAssetImplementation,
  providers: CatalogProvider[]
): RampProviderOption[] {
  return item.providers
    .filter((support) => providers.includes(support.provider))
    .map((support) => ({
      provider: support.provider,
      paymentMethods: support.paymentMethods,
      canSell: support.isSell,
    }));
}

function isHeadlessCardProvider(provider: CatalogProvider): boolean {
  return toOnRampProvider(provider) !== null && isMeldRoutedProvider(provider);
}

function minimumAmount(support: OnRampProviderSupport, direction: RampDirection): number | null {
  if (support.minAmount !== undefined) {
    return support.minAmount;
  }
  const provider = toOnRampProvider(support.provider);
  return provider ? getProviderMinAmount(provider, purchaseTypeOf(direction)) : null;
}

export function useRampOptions({
  direction,
  amountUsd: requestedAmountUsd,
  assetId,
}: RampOptionsParams): RampOptions {
  const config = useOnRampConfig({ walletTypes: APP_WALLET_TYPES });
  const catalog = useRampCatalog();
  const amountUsd =
    requestedAmountUsd ?? config.data?.defaultBuyAmount?.value ?? FALLBACK_AMOUNT_USD;

  const { items } = catalog;
  const defaultAssetId = config.data?.defaultOnRampAssetImplementation?.assetImplementationId;
  const item =
    items.find((candidate) => candidate.assetImplementationId === assetId) ??
    items.find((candidate) => candidate.assetImplementationId === defaultAssetId) ??
    items[0] ??
    null;

  const normalizedItem = item ? withBraleWithdrawalLimits(item, direction) : null;

  const purchaseType = purchaseTypeOf(direction);
  const offered = deriveOnRampOptions(
    normalizedItem ?? undefined,
    undefined,
    purchaseType,
    ALL_PAYMENT_FLOWS
  );
  const inRange = deriveOnRampOptions(
    normalizedItem ?? undefined,
    amountUsd,
    purchaseType,
    ALL_PAYMENT_FLOWS
  );

  const bankItem =
    item && direction === 'buy' && offered.bank.length > 0
      ? findBankTransferImpl([item], { type: item.walletType, isExternal: false })
      : undefined;

  const backing = normalizedItem
    ? normalizedItem.providers.filter((support) => backsDirection(support, direction))
    : [];
  const minimums = backing
    .map((support) => minimumAmount(support, direction))
    .filter((minimum): minimum is number => minimum !== null);
  const minAmountUsd = minimums.length > 0 ? Math.min(...minimums) : null;
  const servesAmount = backing.some((support) =>
    providerAmountInRange(amountUsd, support, purchaseType)
  );

  const bankSells =
    direction === 'sell' ? (normalizedItem?.providers.filter(isBraleBankSell) ?? []) : [];
  const sellAsset =
    normalizedItem && bankSells.length > 0 ? toRampAsset(normalizedItem, 'sell') : null;

  const configData = config.data;
  const loadError = config.error ?? catalog.error;

  return {
    status: config.isLoading || catalog.isLoading ? 'loading' : loadError ? 'error' : 'ready',
    error: loadError ? errorMessage(loadError) : null,
    reload: () => {
      void config.refetch();
      catalog.refetch();
    },
    isDirectionEnabled:
      direction === 'sell'
        ? (configData?.isWithdrawEnabled ?? false)
        : (configData?.isBuyEnabled ?? false),
    amountUsd,
    reusableKycEnabled: configData?.reusableKycEnabled ?? false,
    assets: items.map((candidate) => toRampAsset(candidate, direction)),
    asset: item ? toRampAsset(item, direction) : null,
    bankAsset: bankItem ? toRampAsset(bankItem, 'buy') : null,
    bankWithdrawAsset: sellAsset?.chain ? sellAsset : null,
    bankWithdrawInRange: bankSells.some((support) =>
      providerAmountInRange(amountUsd, support, purchaseType)
    ),
    offersApplePay:
      Platform.OS === 'ios' &&
      (configData?.inlineApplePayProviders ?? []).some((provider) => provider === 'CDP') &&
      offered.applePay.includes('CDP'),
    offersProviders:
      offered.card.some(isHeadlessCardProvider) ||
      offered.widget.some((provider) => toOnRampProvider(provider) !== null),
    cardProviders: item ? toProviderOptions(item, inRange.card.filter(isHeadlessCardProvider)) : [],
    widgetProviders: item
      ? toProviderOptions(
          item,
          inRange.widget.filter((provider) => toOnRampProvider(provider) !== null)
        )
      : [],
    minAmountUsd,
    isAmountTooLow:
      backing.length > 0 && !servesAmount && minAmountUsd !== null && amountUsd < minAmountUsd,
  };
}
