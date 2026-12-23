import { TransactionBuilder } from '@stellar/stellar-sdk';
import { useParaStellarSignTransaction } from '@getpara/react-native-wallet/stellar';
import { stellarNetwork } from '@/para/networks';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useStellarSigner } from '@/para/wallets/stellar/useStellarSigner';
import { stellarClient, STROOP_DECIMALS } from '@/para/wallets/stellar/client';
import { buildStellarTransfer } from '@/para/wallets/stellar/transfer';
import { isStellarAddress } from '@/para/wallets/stellar/address';
import type { NativeSender } from '@/para/wallets/types';

const BASE_FEE_STROOPS = 100n;

const MEMO_TEXT_MAX_BYTES = 28;

export function useStellarSend(wallet: ChainWallet): NativeSender {
  const signer = useStellarSigner(wallet.walletId);
  const { signTransactionAsync } = useParaStellarSignTransaction(signer);
  return {
    isReady: signer !== null,
    decimals: STROOP_DECIMALS,
    fee: { units: BASE_FEE_STROOPS, decimals: STROOP_DECIMALS, symbol: 'XLM' },
    memo: { kind: 'input', maxLength: MEMO_TEXT_MAX_BYTES },
    isValidRecipient: isStellarAddress,
    send: async ({ to, amount, memo }) => {
      const source = await stellarClient.loadAccount(wallet.address);
      const payment = buildStellarTransfer(source, to, amount, memo.trim());
      const signed = await signTransactionAsync(payment.toXDR());
      if (signed.error) {
        throw new Error(signed.error.message);
      }
      const response = await stellarClient.submitTransaction(
        TransactionBuilder.fromXDR(signed.signedTxXdr, stellarNetwork.networkPassphrase)
      );
      return { hash: response.hash, confirmed: true };
    },
  };
}
