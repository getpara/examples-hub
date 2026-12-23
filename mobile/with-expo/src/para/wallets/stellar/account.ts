import { Account, NotFoundError } from '@stellar/stellar-sdk';
import { stellarClient } from '@/para/wallets/stellar/client';

export async function loadAccountOrNew(address: string): Promise<Account> {
  try {
    const response = await stellarClient.loadAccount(address);
    return new Account(response.accountId(), response.sequenceNumber());
  } catch (error) {
    if (error instanceof NotFoundError) {
      return new Account(address, '0');
    }
    throw error;
  }
}
