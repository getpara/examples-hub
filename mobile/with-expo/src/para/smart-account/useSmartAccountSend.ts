import { useMemo } from 'react';
import type { TransactionReceipt } from 'viem';
import { DEMO_SEND_CALL, demoBatchCalls, type DemoCall } from '@/para/smart-account/demoCalls';
import type { SmartAccount } from '@/para/smart-account/types';

export type SmartAccountSendResult = {
  transactionHash: string;
  reverted: boolean;
};

function toSendResult(receipt: TransactionReceipt): SmartAccountSendResult {
  return {
    transactionHash: receipt.transactionHash,
    reverted: receipt.status === 'reverted',
  };
}

function requireAccount(account: SmartAccount | null): SmartAccount {
  if (!account) {
    throw new Error('The smart account is not ready yet.');
  }
  return account;
}

export function useSmartAccountSend(account: SmartAccount | null) {
  const batchCalls: DemoCall[] = useMemo(
    () => (account ? demoBatchCalls(account.chain, account.signer.address) : []),
    [account]
  );

  const sendOne = async (): Promise<SmartAccountSendResult> => {
    const ready = requireAccount(account);
    return toSendResult(await ready.sendTransaction(DEMO_SEND_CALL));
  };

  const sendBatch = async (): Promise<SmartAccountSendResult> => {
    const ready = requireAccount(account);
    const receipt = await ready.sendBatchTransaction(batchCalls.map((demo) => demo.call));
    return toSendResult(receipt);
  };

  return { sendOne, sendBatch, batchCalls };
}
