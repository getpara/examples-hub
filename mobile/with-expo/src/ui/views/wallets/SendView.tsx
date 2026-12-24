import { StyleSheet, View } from 'react-native';
import { getStringAsync } from 'expo-clipboard';
import type { WalletChain } from '@/lib/chains';
import { Dock } from '@/ui/components/Dock';
import { Screen } from '@/ui/components/Screen';
import { SigningSheet } from '@/ui/components/SigningSheet';
import { SummaryList } from '@/ui/components/SummaryList';
import type { TransactionReviewProps } from '@/ui/components/TransactionReviewActions';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';

export type SendMemoField =
  | { kind: 'input'; maxLength: number }
  | { kind: 'fixed'; value: string }
  | null;

const RECIPIENT_HINTS: Record<WalletChain, string> = {
  evm: 'Enter a full 0x address with 40 hex characters.',
  solana: 'Enter a base58 Solana address.',
  cosmos: 'Enter a full cosmos1 address.',
  stellar: 'Enter a Stellar address that starts with G.',
  sui: 'Enter a full 0x address with 64 hex characters.',
};

const AMOUNT_MESSAGES: Record<WalletChain, string> = {
  evm: 'Review shows the network fee estimate.',
  solana: 'Review shows the network fee estimate.',
  cosmos: 'Review shows the network fee estimate.',
  stellar: 'Keep 1 XLM in the account to stay active.',
  sui: 'Review shows the network fee estimate.',
};

export type SendAmountProblem = 'format' | 'over-balance';

function amountErrorText(
  problem: SendAmountProblem | null,
  symbol: string,
  balance: string | null
): string | null {
  if (problem === 'format') {
    return `Enter an amount in ${symbol}.`;
  }
  if (problem === 'over-balance') {
    return `More than the ${balance ?? 'balance'} available. Leave room for the network fee.`;
  }
  return null;
}

export type SendViewProps = {
  chain: WalletChain;
  symbol: string;
  network: string;
  balance: string | null;
  balanceError: string | null;
  recipient: string;
  amount: string;
  memo: string;
  memoField: SendMemoField;
  recipientInvalid: boolean;
  amountProblem: SendAmountProblem | null;
  canMax: boolean;
  canReview: boolean;
  isReviewOpen: boolean;
  isSending: boolean;
  review: TransactionReviewProps | null;
  fromAddress: string;
  toAddress: string;
  fee: string | null;
  onBack: () => void;
  onChangeRecipient: (value: string) => void;
  onChangeAmount: (value: string) => void;
  onChangeMemo: (value: string) => void;
  onMax: () => void;
  onReview: () => void;
  onCloseReview: () => void;
  onSend: () => void;
};

export function SendView({
  chain,
  symbol,
  network,
  balance,
  balanceError,
  recipient,
  amount,
  memo,
  memoField,
  recipientInvalid,
  amountProblem,
  canMax,
  canReview,
  isReviewOpen,
  isSending,
  review,
  fromAddress,
  toAddress,
  fee,
  onBack,
  onChangeRecipient,
  onChangeAmount,
  onChangeMemo,
  onMax,
  onReview,
  onCloseReview,
  onSend,
}: SendViewProps) {
  const recipientError = recipientInvalid ? RECIPIENT_HINTS[chain] : null;
  const amountError = amountErrorText(amountProblem, symbol, balance);
  const paste = async () => {
    onChangeRecipient((await getStringAsync()).trim());
  };
  const memoRows =
    memoField?.kind === 'fixed'
      ? [{ label: 'Memo', value: memoField.value }]
      : memo
        ? [{ label: 'Memo', value: memo }]
        : [];
  const progress =
    isSending && !review
      ? {
          title: `Sending ${amount} ${symbol}`,
          subtitle: `Signing and broadcasting to ${network}. Keep the app open.`,
          context: `${fromAddress} → ${toAddress}`,
          steps: [
            { label: 'Signed by your Para wallet', state: 'done' as const },
            { label: `Submitting to ${network}`, state: 'active' as const },
            { label: 'Confirming on chain', state: 'next' as const },
          ],
        }
      : null;

  return (
    <Screen
      testID="send-screen"
      nav={{ onBack }}
      scroll
      dock={
        <Dock>
          <Button
            label="Review"
            onPress={onReview}
            size="lg"
            disabled={!canReview}
            testID="review-button"
          />
        </Dock>
      }>
      <View style={styles.intro}>
        <Text role="title" accessibilityRole="header">
          {`Send ${symbol}`}
        </Text>
        {balance ? (
          <Text color="muted">
            <Text role="data">{balance}</Text>
            {` available on ${network}`}
          </Text>
        ) : (
          <Text color="muted">{`Checking the balance on ${network}`}</Text>
        )}
      </View>
      {balanceError ? (
        <InlineAlert tone="destructive" title="Couldn't load the balance" message={balanceError} />
      ) : null}
      <View style={styles.form}>
        <Input
          label="Recipient"
          value={recipient}
          onChangeText={onChangeRecipient}
          invalid={recipientError !== null}
          message={recipientError ?? undefined}
          valueRole="code"
          trailingAction={{ label: 'Paste', onPress: paste, testID: 'paste-button' }}
          disabled={isSending}
          testID="recipient-input"
        />
        <Input
          label="Amount"
          value={amount}
          onChangeText={onChangeAmount}
          placeholder="0.00"
          keyboardType="decimal-pad"
          invalid={amountError !== null}
          message={amountError ?? AMOUNT_MESSAGES[chain]}
          valueRole="code"
          trailing={symbol}
          trailingStyle="unit"
          trailingAction={
            canMax ? { label: 'Max', onPress: onMax, testID: 'max-button' } : undefined
          }
          disabled={isSending}
          testID="amount-input"
        />
        {memoField?.kind === 'input' ? (
          <Input
            label="Memo, optional"
            value={memo}
            onChangeText={(value) => onChangeMemo(value.slice(0, memoField.maxLength))}
            placeholder={`Text up to ${memoField.maxLength} characters`}
            message="Exchanges often need a memo to credit a deposit."
            disabled={isSending}
            testID="memo-input"
          />
        ) : null}
      </View>

      <SigningSheet
        review={review}
        progress={progress}
        visible={isReviewOpen}
        title="Review transfer"
        progressTitle="Sending transfer"
        onClose={onCloseReview}
        busy={isSending}
        testID="send-review-sheet">
        <SummaryList
          accessibilityLabel="Transfer details"
          rows={[
            { label: 'Amount', value: `${amount} ${symbol}`, role: 'data' },
            { label: 'From', value: fromAddress, role: 'code' },
            { label: 'To', value: toAddress, role: 'code' },
            { label: 'Network', value: network },
            { label: 'Estimated fee', value: fee ?? 'Shown by the wallet', role: 'code' },
            ...memoRows,
          ]}
        />
        <View style={styles.sheetActions}>
          <Button
            label={`Send ${amount} ${symbol}`}
            onPress={onSend}
            size="lg"
            testID="send-button"
          />
          <Button
            label="Cancel"
            onPress={onCloseReview}
            variant="link"
            disabled={isSending}
            testID="cancel-button"
          />
        </View>
      </SigningSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: space.space3,
  },
  form: {
    gap: space.space4,
  },
  sheetActions: {
    gap: space.space2,
  },
});
