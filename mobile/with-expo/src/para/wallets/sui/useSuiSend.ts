import { useParaSuiSignTransaction } from '@getpara/react-native-wallet/sui';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useSuiSigner } from '@/para/wallets/sui/useSuiSigner';
import { buildSuiTransfer } from '@/para/wallets/sui/transfer';
import { MIST_DECIMALS, SUI_GAS_BUDGET_MIST, suiClient } from '@/para/wallets/sui/client';
import { isSuiAddress } from '@/para/wallets/sui/address';
import type { NativeSender } from '@/para/wallets/types';

export function useSuiSend(wallet: ChainWallet): NativeSender {
  const signer = useSuiSigner(wallet.walletId);
  const { signTransactionAsync } = useParaSuiSignTransaction(signer);
  return {
    isReady: signer !== null,
    decimals: MIST_DECIMALS,
    fee: { units: SUI_GAS_BUDGET_MIST, decimals: MIST_DECIMALS, symbol: 'SUI' },
    memo: null,
    isValidRecipient: isSuiAddress,
    send: async ({ to, amount }) => {
      const bytes = await buildSuiTransfer(wallet.address, to, amount);
      const { signature } = await signTransactionAsync(bytes);
      const result = await suiClient.core.executeTransaction({
        transaction: bytes,
        signatures: [signature],
      });
      if (result.$kind === 'FailedTransaction') {
        throw new Error(`Transaction ${result.FailedTransaction.digest} failed.`);
      }
      return { hash: result.Transaction.digest, confirmed: false };
    },
  };
}
