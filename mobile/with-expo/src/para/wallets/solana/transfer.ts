import {
  address,
  appendTransactionMessageInstruction,
  compileTransaction,
  createTransactionMessage,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
} from '@solana/kit';
import type { ParaSolanaSigner } from '@getpara/solana-signers-v2-integration';
import { getTransferSolInstruction } from '@solana-program/system';
import { solanaClient } from '@/para/wallets/solana/client';

export async function buildSolTransfer(
  signer: ParaSolanaSigner,
  recipient: string,
  lamports: bigint
) {
  const { value: latestBlockhash } = await solanaClient.getLatestBlockhash().send();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (draft) => setTransactionMessageFeePayerSigner(signer, draft),
    (draft) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, draft),
    (draft) =>
      appendTransactionMessageInstruction(
        getTransferSolInstruction({
          source: signer,
          destination: address(recipient.trim()),
          amount: lamports,
        }),
        draft
      )
  );
  return compileTransaction(message);
}
