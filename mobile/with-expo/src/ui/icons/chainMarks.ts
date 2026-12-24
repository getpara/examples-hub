import type { WalletChain } from '@/lib/chains';
import type { IconName } from '@/ui/icons/Icon';

export const CHAIN_MARKS: Record<WalletChain, IconName> = {
  evm: 'ethereum',
  solana: 'solana',
  cosmos: 'cosmos',
  stellar: 'stellar',
  sui: 'sui',
};
