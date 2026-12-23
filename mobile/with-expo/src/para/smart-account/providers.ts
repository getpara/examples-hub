import type { Chain } from 'viem';
import { baseChain, evmChain } from '@/para/networks';
import type { SmartAccountMode } from '@/para/smart-account/types';

const SMART_ACCOUNT_MODES = ['4337', '7702'] as const satisfies readonly SmartAccountMode[];

const SMART_ACCOUNT_PROVIDER_IDS = [
  'alchemy',
  'biconomy',
  'cdp',
  'gelato',
  'pimlico',
  'porto',
  'rhinestone',
  'safe',
  'thirdweb',
  'zerodev',
] as const;

export type SmartAccountProviderId = (typeof SMART_ACCOUNT_PROVIDER_IDS)[number];

export type SmartAccountProviderInfo = {
  id: SmartAccountProviderId;
  modes: readonly SmartAccountMode[];
  chain: Chain;
  envNames: readonly string[];
};

const SMART_ACCOUNT_PROVIDERS: readonly SmartAccountProviderInfo[] = [
  {
    id: 'alchemy',
    modes: ['4337', '7702'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_ALCHEMY_API_KEY', 'EXPO_PUBLIC_ALCHEMY_GAS_POLICY_ID'],
  },
  {
    id: 'biconomy',
    modes: ['4337', '7702'],
    chain: baseChain,
    envNames: ['EXPO_PUBLIC_BICONOMY_API_KEY'],
  },
  {
    id: 'cdp',
    modes: ['4337'],
    chain: baseChain,
    envNames: ['EXPO_PUBLIC_CDP_RPC_TOKEN'],
  },
  {
    id: 'gelato',
    modes: ['7702'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_GELATO_API_KEY'],
  },
  {
    id: 'pimlico',
    modes: ['4337', '7702'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_PIMLICO_API_KEY'],
  },
  {
    id: 'porto',
    modes: ['7702'],
    chain: evmChain,
    envNames: [],
  },
  {
    id: 'rhinestone',
    modes: ['4337'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_RHINESTONE_API_KEY', 'EXPO_PUBLIC_PIMLICO_API_KEY'],
  },
  {
    id: 'safe',
    modes: ['4337'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_PIMLICO_API_KEY'],
  },
  {
    id: 'thirdweb',
    modes: ['4337', '7702'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_THIRDWEB_CLIENT_ID'],
  },
  {
    id: 'zerodev',
    modes: ['4337', '7702'],
    chain: evmChain,
    envNames: ['EXPO_PUBLIC_ZERODEV_PROJECT_ID'],
  },
];

export function isSmartAccountMode(value: string): value is SmartAccountMode {
  return SMART_ACCOUNT_MODES.some((mode) => mode === value);
}

export function isSmartAccountProviderId(value: string): value is SmartAccountProviderId {
  return SMART_ACCOUNT_PROVIDER_IDS.some((id) => id === value);
}

export function providersForMode(mode: SmartAccountMode): SmartAccountProviderInfo[] {
  return SMART_ACCOUNT_PROVIDERS.filter((provider) => provider.modes.includes(mode));
}

export function findProvider(id: SmartAccountProviderId): SmartAccountProviderInfo {
  const provider = SMART_ACCOUNT_PROVIDERS.find((candidate) => candidate.id === id);
  if (!provider) {
    throw new Error(`Unknown smart account provider: ${id}`);
  }
  return provider;
}
