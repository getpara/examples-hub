import { Transaction } from '@mysten/sui/transactions';
import { SUI_GAS_BUDGET_MIST, suiClient } from '@/para/wallets/sui/client';

export function buildSuiTransfer(sender: string, recipient: string, mist: bigint) {
  const transaction = new Transaction();
  transaction.setSender(sender);
  transaction.setGasBudget(SUI_GAS_BUDGET_MIST);
  const [coin] = transaction.splitCoins(transaction.gas, [mist]);
  transaction.transferObjects([coin], recipient.trim());
  return transaction.build({ client: suiClient });
}
