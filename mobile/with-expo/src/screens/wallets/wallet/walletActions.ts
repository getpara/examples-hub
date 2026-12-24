import type { WalletChain } from '@/lib/chains';
import type { EvmLibrary, WalletAction } from '@/para/wallets/types';

export function walletActions(chain: WalletChain, library: EvmLibrary): WalletAction[] {
  switch (chain) {
    case 'evm':
      if (library === 'ethers') {
        return ['sign-message', 'sign-typed-data', 'send', 'call-contract'];
      }
      return ['sign-message', 'sign-typed-data', 'sign-transaction', 'send', 'call-contract'];
    case 'solana':
      return ['sign-message', 'sign-transaction', 'send'];
    case 'cosmos':
      return ['sign-transaction', 'sign-amino', 'send'];
    case 'stellar':
      return ['sign-transaction', 'sign-auth-entry', 'send'];
    case 'sui':
      return ['sign-message', 'sign-transaction', 'send'];
  }
}
