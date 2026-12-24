import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSigningRequest } from '@/para/wallets/useSigningRequest';
import {
  amountToInput,
  exceedsSpendable,
  formatAmount,
  parseAmount,
  spendable,
} from '@/para/wallets/amount';
import type { BalanceReader, EvmLibrary, NativeSender } from '@/para/wallets/types';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { shortAddress } from '@/lib/format';
import { resultHref } from '@/lib/result';
import { failedResult, submittedResult, type FlowContext } from '@/screens/resultParams';
import { sendPath } from '@/screens/wallets/walletRoutes';
import { SendView } from '@/ui/views/wallets/SendView';

export type SendProps = {
  chain: WalletChain;
  library: EvmLibrary;
  wallet: ChainWallet;
};

type SendFlowProps = SendProps & {
  sender: NativeSender;
  balance: BalanceReader;
};

export function SendFlow({ chain, library, wallet, sender, balance }: SendFlowProps) {
  const router = useRouter();
  const [recipient, setRecipient] = useState('');
  const [amountText, setAmountText] = useState('');
  const [memo, setMemo] = useState('');
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const { run, isSigning, review } = useSigningRequest(() => setIsReviewOpen(false));
  const info = CHAINS[chain];
  const available = balance.balance;
  const units = amountText ? parseAmount(amountText, sender.decimals) : null;
  const isRecipientValid = sender.isValidRecipient(recipient);
  const isOverBalance =
    available !== null && units !== null && exceedsSpendable(available, sender.fee, units);
  const shortWallet = shortAddress(wallet.address);
  const context: FlowContext = {
    chain,
    wallet: shortWallet,
    network: CHAINS[chain].network,
    retryPath: sendPath(chain, library),
  };

  const send = async () => {
    if (units === null) {
      return;
    }
    try {
      const sent = await run(() => sender.send({ to: recipient.trim(), amount: units, memo }));
      if (sent === undefined) {
        return;
      }
      router.replace(resultHref(submittedResult(context, sent.hash, sent.confirmed)));
    } catch (error) {
      router.replace(resultHref(failedResult(context, error, 'transaction')));
    }
  };

  return (
    <SendView
      chain={chain}
      symbol={info.symbol}
      network={info.network}
      balance={available ? formatAmount(available) : null}
      balanceError={balance.error}
      recipient={recipient}
      amount={amountText}
      memo={memo}
      memoField={sender.memo}
      recipientInvalid={recipient !== '' && !isRecipientValid}
      amountProblem={
        amountText && units === null ? 'format' : isOverBalance ? 'over-balance' : null
      }
      canMax={available !== null && sender.fee !== null}
      canReview={
        sender.isReady && isRecipientValid && units !== null && units > 0n && !isOverBalance
      }
      isReviewOpen={isReviewOpen}
      isSending={isSigning}
      review={review}
      fromAddress={shortWallet}
      toAddress={isRecipientValid ? shortAddress(recipient.trim()) : recipient}
      fee={sender.fee ? formatAmount(sender.fee) : null}
      onBack={() => router.back()}
      onChangeRecipient={setRecipient}
      onChangeAmount={setAmountText}
      onChangeMemo={setMemo}
      onMax={() => {
        if (available && sender.fee) {
          setAmountText(amountToInput(spendable(available, sender.fee)));
        }
      }}
      onReview={() => setIsReviewOpen(true)}
      onCloseReview={() => setIsReviewOpen(false)}
      onSend={send}
    />
  );
}
