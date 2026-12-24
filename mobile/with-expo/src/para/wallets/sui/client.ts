import '@formatjs/intl-pluralrules/polyfill.js';
import '@formatjs/intl-pluralrules/locale-data/en.js';
import { SuiGrpcClient } from '@mysten/sui/grpc';
import { suiNetwork } from '@/para/networks';

export const suiClient = new SuiGrpcClient({
  network: suiNetwork.grpcNetwork,
  baseUrl: suiNetwork.fullnodeUrl,
});

export const MIST_DECIMALS = 9;

export const SUI_GAS_BUDGET_MIST = 3_000_000n;
