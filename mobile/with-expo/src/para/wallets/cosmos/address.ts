import { cosmosNetwork } from '@/para/networks';

const BECH32_ADDRESS = new RegExp(`^${cosmosNetwork.prefix}1[02-9ac-hj-np-z]{38}$`);

export function isCosmosAddress(value: string): boolean {
  return BECH32_ADDRESS.test(value.trim());
}
