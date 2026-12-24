import type {
  OnRampPaymentMethod,
  OnRampProviderSupport,
  TWalletType,
} from '@getpara/react-native-wallet';
import type { WalletChain } from '@/lib/chains';

export type RampDirection = 'buy' | 'sell';

export type RampPaymentMethod = OnRampPaymentMethod;

export type CatalogProvider = OnRampProviderSupport['provider'];

export type RampAsset = {
  assetImplementationId: string;
  symbol: string;
  networkName: string;
  walletType: TWalletType;
  chain: WalletChain | null;
  paymentMethods: RampPaymentMethod[];
};

export type RampProviderOption = {
  provider: CatalogProvider;
  paymentMethods: RampPaymentMethod[];
  canSell: boolean;
};
