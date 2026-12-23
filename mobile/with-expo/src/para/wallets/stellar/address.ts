import { StrKey } from '@stellar/stellar-sdk';

export function isStellarAddress(value: string): boolean {
  return StrKey.isValidEd25519PublicKey(value.trim());
}
