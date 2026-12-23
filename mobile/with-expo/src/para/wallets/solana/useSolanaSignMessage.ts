import { createSignableMessage, getBase58Decoder } from '@solana/kit';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useSolanaSigner } from '@/para/wallets/solana/useSolanaSigner';
import type { MessageSigner } from '@/para/wallets/types';

export function useSolanaSignMessage(wallet: ChainWallet): MessageSigner {
  const signer = useSolanaSigner(wallet.walletId);
  return {
    isReady: signer !== null,
    typedData: null,
    sign: async (message) => {
      if (!signer) {
        throw new Error('The Solana signer is not ready yet.');
      }
      const [signatures] = await signer.signMessages([createSignableMessage(message)]);
      return getBase58Decoder().decode(signatures[signer.address]);
    },
  };
}
