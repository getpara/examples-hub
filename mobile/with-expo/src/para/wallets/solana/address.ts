import { isAddress } from '@solana/kit';

export function isSolanaAddress(value: string): boolean {
  return isAddress(value.trim());
}
