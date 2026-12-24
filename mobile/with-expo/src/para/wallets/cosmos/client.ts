import type { StdFee } from '@cosmjs/amino';
import { StargateClient } from '@cosmjs/stargate';
import { cosmosNetwork } from '@/para/networks';
import type { TokenAmount } from '@/para/wallets/types';

export const COSMOS_MEMO = 'Para example';

export const COSMOS_FEE: StdFee = {
  amount: [{ denom: cosmosNetwork.denom, amount: '5000' }],
  gas: '200000',
};

export function atom(units: bigint): TokenAmount {
  return { units, decimals: cosmosNetwork.decimals, symbol: 'ATOM' };
}

export const COSMOS_FEE_AMOUNT = atom(5000n);

let connection: Promise<StargateClient> | null = null;

export function getCosmosClient(): Promise<StargateClient> {
  connection ??= StargateClient.connect(cosmosNetwork.rpcUrl);
  return connection;
}
