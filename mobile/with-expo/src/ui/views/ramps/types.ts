import type { WalletChain } from '@/lib/chains';

export type RampDirectionValue = 'buy' | 'sell';

export type RampHubMode = 'settings' | 'providers' | 'providers-sell';

export type RampProviderValue = { provider: string; paymentMethods: string[] };

export type RampRouteRow = {
  id: string;
  title: string;
  subtitle: string;
  testID: string;
  onPress: () => void;
};

export type RampAssetValue = {
  assetImplementationId: string;
  symbol: string;
  networkName: string;
  walletType: string;
  chain: WalletChain | null;
  paymentMethods: string[];
};

export type RampAmountProblem = { kind: 'empty' } | { kind: 'too-low'; minUsd: number };

export type RampWalletProblem = { kind: 'no-chain' } | { kind: 'no-wallet'; chain: WalletChain };

export type RampWalletValue = { chain: WalletChain; address: string };
