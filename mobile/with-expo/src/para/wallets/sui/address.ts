import { isValidSuiAddress } from '@mysten/sui/utils';

export function isSuiAddress(value: string): boolean {
  return isValidSuiAddress(value.trim());
}
