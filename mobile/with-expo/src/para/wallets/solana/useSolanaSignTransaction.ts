import { useQuery } from '@tanstack/react-query';
import { getBase58Decoder, getBase64Decoder } from '@solana/kit';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useSolanaSigner } from '@/para/wallets/solana/useSolanaSigner';
import { buildSolTransfer } from '@/para/wallets/solana/transfer';
import { LAMPORTS_DECIMALS } from '@/para/wallets/solana/client';
import { DEMO_LAMPORTS } from '@/para/wallets/solana/demo';
import { address, amount, fact, text } from '@/para/wallets/preview';
import type { TransactionPreview, TransactionSigner } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useSolanaSignTransaction(wallet: ChainWallet): TransactionSigner {
  const signer = useSolanaSigner(wallet.walletId);
  const { data: transaction, error } = useQuery({
    queryKey: ['solana-sign-draft', wallet.walletId],
    queryFn: () => {
      if (!signer) {
        throw new Error('The Solana signer is not ready yet.');
      }
      return buildSolTransfer(signer, wallet.address, DEMO_LAMPORTS);
    },
    enabled: signer !== null,
    retry: false,
  });

  const preview: TransactionPreview | null = transaction
    ? {
        facts: [
          fact('instruction', text('getTransferSolInstruction')),
          fact('to', address(wallet.address)),
          fact(
            'amount',
            amount({ units: DEMO_LAMPORTS, decimals: LAMPORTS_DECIMALS, symbol: 'SOL' })
          ),
          fact('fee-payer', address(wallet.address)),
        ],
        raw: {
          kind: 'message-base64',
          value: getBase64Decoder().decode(transaction.messageBytes),
        },
      }
    : null;

  return {
    isReady: signer !== null && transaction !== undefined,
    preview,
    previewError: error ? errorMessage(error) : null,
    sign: async () => {
      if (!signer || !transaction) {
        throw new Error('The demo transaction is not ready yet.');
      }
      const [signatures] = await signer.signTransactions([transaction]);
      return {
        kind: 'signature',
        value: getBase58Decoder().decode(signatures[signer.address]),
        confirmed: true,
      };
    },
  };
}
