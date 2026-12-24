import { useQuery } from '@tanstack/react-query';
import { toBase64 } from '@mysten/sui/utils';
import { useParaSuiSignTransaction } from '@getpara/react-native-wallet/sui';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useSuiSigner } from '@/para/wallets/sui/useSuiSigner';
import { buildSuiTransfer } from '@/para/wallets/sui/transfer';
import { MIST_DECIMALS, SUI_GAS_BUDGET_MIST } from '@/para/wallets/sui/client';
import { DEMO_MIST } from '@/para/wallets/sui/demo';
import { address, amount, fact, text } from '@/para/wallets/preview';
import type { TokenAmount, TransactionSigner } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

function sui(units: bigint): TokenAmount {
  return { units, decimals: MIST_DECIMALS, symbol: 'SUI' };
}

export function useSuiSignTransaction(wallet: ChainWallet): TransactionSigner {
  const signer = useSuiSigner(wallet.walletId);
  const { signTransactionAsync } = useParaSuiSignTransaction(signer);
  const { data: bytes, error } = useQuery({
    queryKey: ['sui-sign-draft', wallet.address],
    queryFn: () => buildSuiTransfer(wallet.address, wallet.address, DEMO_MIST),
    retry: false,
  });
  return {
    isReady: signer !== null && bytes !== undefined,
    preview: bytes
      ? {
          facts: [
            fact('command', text('splitCoins · transferObjects')),
            fact('recipient', address(wallet.address)),
            fact('amount', amount(sui(DEMO_MIST))),
            fact('gas-budget', amount(sui(SUI_GAS_BUDGET_MIST))),
          ],
          raw: { kind: 'transaction-bytes-base64', value: toBase64(bytes) },
        }
      : null,
    previewError: error ? errorMessage(error) : null,
    sign: async () => {
      if (!bytes) {
        throw new Error('The demo transaction is not ready yet.');
      }
      const result = await signTransactionAsync(bytes);
      return { kind: 'signature', value: result.signature, confirmed: true };
    },
  };
}
