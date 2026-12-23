import { useQuery } from '@tanstack/react-query';
import { useParaStellarSignAuthEntry } from '@getpara/react-native-wallet/stellar';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useStellarSigner } from '@/para/wallets/stellar/useStellarSigner';
import { buildTransferAuthPreimage, nativeAssetContractId } from '@/para/wallets/stellar/authEntry';
import { STROOP_DECIMALS } from '@/para/wallets/stellar/client';
import { DEMO_AUTH_STROOPS } from '@/para/wallets/stellar/demo';
import { address, amount, count, fact, text } from '@/para/wallets/preview';
import type { TransactionSigner } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

export function useStellarSignAuthEntry(wallet: ChainWallet): TransactionSigner {
  const signer = useStellarSigner(wallet.walletId);
  const { signAuthEntryAsync } = useParaStellarSignAuthEntry(signer);
  const { data: entry, error } = useQuery({
    queryKey: ['stellar-auth-entry-draft', wallet.address],
    queryFn: () => buildTransferAuthPreimage(wallet.address),
    retry: false,
  });
  return {
    isReady: signer !== null && entry !== undefined,
    preview: entry
      ? {
          facts: [
            fact('contract', address(nativeAssetContractId)),
            fact('function', text('transfer')),
            {
              key: 'arguments',
              value: null,
              fields: [
                { name: 'from', value: address(wallet.address) },
                { name: 'to', value: address(wallet.address) },
                {
                  name: 'amount',
                  value: amount({
                    units: DEMO_AUTH_STROOPS,
                    decimals: STROOP_DECIMALS,
                    symbol: 'XLM',
                  }),
                },
              ],
            },
            fact('valid-until-ledger', count(BigInt(entry.validUntilLedger), '')),
          ],
          raw: { kind: 'auth-entry-xdr', value: entry.preimageXdr },
        }
      : null,
    previewError: error ? errorMessage(error) : null,
    sign: async () => {
      if (!entry) {
        throw new Error('The demo authorization entry is not ready yet.');
      }
      const result = await signAuthEntryAsync(entry.preimageXdr);
      if (result.error) {
        throw new Error(result.error.message);
      }
      return { kind: 'signature', value: result.signedAuthEntry, confirmed: true };
    },
  };
}
