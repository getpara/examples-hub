import { useQuery } from '@tanstack/react-query';
import { BASE_FEE } from '@stellar/stellar-sdk';
import { useParaStellarSignTransaction } from '@getpara/react-native-wallet/stellar';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useStellarSigner } from '@/para/wallets/stellar/useStellarSigner';
import { loadAccountOrNew } from '@/para/wallets/stellar/account';
import { buildStellarTransfer } from '@/para/wallets/stellar/transfer';
import { STROOP_DECIMALS } from '@/para/wallets/stellar/client';
import { DEMO_STROOPS } from '@/para/wallets/stellar/demo';
import { address, amount, count, fact, text } from '@/para/wallets/preview';
import type { TransactionSigner } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useStellarSignTransaction(wallet: ChainWallet): TransactionSigner {
  const signer = useStellarSigner(wallet.walletId);
  const { signTransactionAsync } = useParaStellarSignTransaction(signer);
  const { data: envelope, error } = useQuery({
    queryKey: ['stellar-sign-draft', wallet.address],
    queryFn: async () => {
      const source = await loadAccountOrNew(wallet.address);
      return buildStellarTransfer(source, wallet.address, DEMO_STROOPS, '').toXDR();
    },
    retry: false,
  });
  return {
    isReady: signer !== null && envelope !== undefined,
    preview: envelope
      ? {
          facts: [
            fact('operation', text('Operation.payment')),
            fact('destination', address(wallet.address)),
            fact(
              'amount',
              amount({ units: DEMO_STROOPS, decimals: STROOP_DECIMALS, symbol: 'XLM' })
            ),
            fact('fee', count(BigInt(BASE_FEE), 'stroops')),
          ],
          raw: { kind: 'envelope-xdr', value: envelope },
        }
      : null,
    previewError: error ? errorMessage(error) : null,
    sign: async () => {
      if (!envelope) {
        throw new Error('The demo transaction is not ready yet.');
      }
      const result = await signTransactionAsync(envelope);
      if (result.error) {
        throw new Error(result.error.message);
      }
      return { kind: 'signature', value: result.signedTxXdr, confirmed: true };
    },
  };
}
