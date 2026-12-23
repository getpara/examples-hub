import type { TWalletType } from '@getpara/react-native-wallet';
import { baseSepolia, sepolia } from 'viem/chains';
import type { WalletChain } from '@/lib/chains';

export const evmChain = sepolia;

export const baseChain = baseSepolia;

export const sepoliaWethAddress = '0xfFf9976782d46CC05630D1f6eBAb18b2324d6B14';

export const solanaNetwork = {
  rpcUrl: 'https://api.devnet.solana.com',
} as const;

export const cosmosNetwork = {
  chainId: 'provider',
  rpcUrl: 'https://rpc.provider-sentry-01.ics-testnet.polypore.xyz',
  prefix: 'cosmos',
  denom: 'uatom',
  decimals: 6,
  gasPrice: '0.025uatom',
} as const;

export const stellarNetwork = {
  horizonUrl: 'https://horizon-testnet.stellar.org',
  networkPassphrase: 'Test SDF Network ; September 2015',
} as const;

export const suiNetwork = {
  network: 'SUI_TESTNET',
  grpcNetwork: 'testnet',
  fullnodeUrl: 'https://fullnode.testnet.sui.io:443',
} as const;

const PARA_WALLET_TYPES: Record<WalletChain, TWalletType> = {
  evm: 'EVM',
  solana: 'SOLANA',
  cosmos: 'COSMOS',
  stellar: 'STELLAR',
  sui: 'SUI',
};

export function toParaWalletType(chain: WalletChain): TWalletType {
  return PARA_WALLET_TYPES[chain];
}
