import { atom, COSMOS_FEE, COSMOS_FEE_AMOUNT, COSMOS_MEMO } from '@/para/wallets/cosmos/client';
import { address, amount, count, fact, text } from '@/para/wallets/preview';
import type { RawKind, TransactionPreview } from '@/para/wallets/types';

export const DEMO_UATOM = 100_000n;

export function demoTransferPreview(
  messageType: string,
  recipient: string,
  raw: { kind: RawKind; value: string }
): TransactionPreview {
  return {
    facts: [
      fact('message', text(messageType)),
      fact('to', address(recipient)),
      fact('amount', amount(atom(DEMO_UATOM))),
      fact('fee', amount(COSMOS_FEE_AMOUNT)),
      fact('gas', count(BigInt(COSMOS_FEE.gas), 'gas')),
      fact('memo', text(COSMOS_MEMO)),
    ],
    raw,
  };
}
