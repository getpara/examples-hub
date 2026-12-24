import {
  Asset,
  BASE_FEE,
  Memo,
  Operation,
  TransactionBuilder,
  type Account,
} from '@stellar/stellar-sdk';
import { formatUnits } from 'viem';
import { stellarNetwork } from '@/para/networks';
import { STROOP_DECIMALS } from '@/para/wallets/stellar/client';

const TIMEOUT_SECONDS = 180;

export function buildStellarTransfer(
  source: Account,
  destination: string,
  stroops: bigint,
  memo: string
) {
  const builder = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: stellarNetwork.networkPassphrase,
  }).addOperation(
    Operation.payment({
      destination: destination.trim(),
      asset: Asset.native(),
      amount: formatUnits(stroops, STROOP_DECIMALS),
    })
  );
  if (memo) {
    builder.addMemo(Memo.text(memo));
  }
  return builder.setTimeout(TIMEOUT_SECONDS).build();
}
