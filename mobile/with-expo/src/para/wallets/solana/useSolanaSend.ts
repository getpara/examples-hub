import { useParaSolanaSignAndSend } from '@getpara/react-native-wallet/solana';
import { getBase58Decoder } from '@solana/kit';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useSolanaSigner } from '@/para/wallets/solana/useSolanaSigner';
import { buildSolTransfer } from '@/para/wallets/solana/transfer';
import { isSolanaAddress } from '@/para/wallets/solana/address';
import { LAMPORTS_DECIMALS, LAMPORTS_PER_SIGNATURE } from '@/para/wallets/solana/client';
import type { NativeSender } from '@/para/wallets/types';

export function useSolanaSend(wallet: ChainWallet): NativeSender {
  const signer = useSolanaSigner(wallet.walletId);
  const { signAndSendAsync } = useParaSolanaSignAndSend(signer);
  return {
    isReady: signer !== null,
    decimals: LAMPORTS_DECIMALS,
    fee: { units: LAMPORTS_PER_SIGNATURE, decimals: LAMPORTS_DECIMALS, symbol: 'SOL' },
    memo: null,
    isValidRecipient: isSolanaAddress,
    send: async ({ to, amount }) => {
      if (!signer) {
        throw new Error('The Solana signer is not ready yet.');
      }
      const transaction = await buildSolTransfer(signer, to, amount);
      const [signature] = await signAndSendAsync({ transactions: [transaction] });
      return { hash: getBase58Decoder().decode(signature), confirmed: false };
    },
  };
}
