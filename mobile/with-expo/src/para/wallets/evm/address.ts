import { isAddress } from 'viem';

export function isEvmAddress(value: string): boolean {
  return isAddress(value.trim());
}
