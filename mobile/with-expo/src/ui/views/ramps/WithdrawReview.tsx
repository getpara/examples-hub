import { StyleSheet, View } from 'react-native';
import type { BankWithdrawRail, BankWithdrawRailOption } from '@/lib/bankWithdraw';
import { SummaryList } from '@/ui/components/SummaryList';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';
import { AuthorizationText } from '@/ui/views/ramps/AuthorizationText';
import { PAYOUT_RAIL_COPY } from '@/ui/views/ramps/bankWithdrawCopy';
import { RampIntro } from '@/ui/views/ramps/RampIntro';
import { RampPayoutRailList } from '@/ui/views/ramps/RampPayoutRailList';

export type WithdrawReviewProps = {
  symbol: string;
  networkName: string;
  walletLabel: string;
  amountUsd: string;
  sendLabel: string;
  bankLabel: string;
  payoutRail: BankWithdrawRail | null;
  authorizationText: string | null;
  testMode: boolean;
  errorMessage: string | null;
  isDepositSent: boolean;
  isDepositReverted: boolean;
  needsNewOrder: boolean;
  payoutFailureReason: string | null;
  isChangingPayout: boolean;
  isConfirmDisabled: boolean;
  canChangePayoutRail: boolean;
  needsNewPayout: boolean;
  isChoosingRail: boolean;
  isSavingRail: boolean;
  isLinking: boolean;
  changeOptions: BankWithdrawRailOption[];
  pendingRail: BankWithdrawRail | null;
  pendingBankLabel: string | null;
  onConfirm: () => void;
  onStartNewOrder: () => void;
  onStartRailChange: () => void;
  onSelectChangeRail: (rail: BankWithdrawRail) => void;
  onUseDifferentBank: () => void;
  onReconnectOrderBank: (() => void) | null;
  onConfirmRailChange: () => void;
  onCancelRailChange: () => void;
  onClose: () => void;
};

export function WithdrawReview(props: WithdrawReviewProps) {
  const { payoutRail, pendingRail, walletLabel, networkName } = props;

  const rows = [
    { label: 'You send', value: props.sendLabel },
    ...(walletLabel
      ? [{ label: 'From', value: networkName ? `${walletLabel} on ${networkName}` : walletLabel }]
      : []),
    { label: 'To', value: props.bankLabel },
    ...(payoutRail
      ? [
          { label: 'Payout method', value: PAYOUT_RAIL_COPY[payoutRail].label },
          { label: 'Arrives', value: PAYOUT_RAIL_COPY[payoutRail].arrival },
        ]
      : []),
    { label: 'You receive', value: `$${props.amountUsd}`, role: 'data' as const },
  ];

  const renderRailChange = () => {
    if (pendingRail) {
      const target = props.pendingBankLabel
        ? `${PAYOUT_RAIL_COPY[pendingRail].label} to ${props.pendingBankLabel}`
        : PAYOUT_RAIL_COPY[pendingRail].label;
      return (
        <View style={styles.group}>
          <Text role="body" align="center" testID="rail-change-confirmation-text">
            {`Change the payout method to ${target}? Arrives: ${PAYOUT_RAIL_COPY[pendingRail].arrival}.`}
          </Text>
          <Button
            label="Confirm change"
            size="lg"
            loading={props.isSavingRail}
            onPress={props.onConfirmRailChange}
            testID="confirm-rail-change-button"
          />
          <Button
            label="Keep current method"
            variant="ghost"
            disabled={props.isSavingRail}
            onPress={props.onCancelRailChange}
            testID="cancel-rail-change-button"
          />
        </View>
      );
    }
    if (props.isChoosingRail || props.needsNewPayout) {
      return (
        <View style={styles.group}>
          {props.changeOptions.length > 0 ? (
            <RampPayoutRailList
              options={props.changeOptions}
              selectedRail={props.needsNewPayout ? null : payoutRail}
              onSelect={props.onSelectChangeRail}
            />
          ) : null}
          {props.onReconnectOrderBank ? (
            <Button
              label="Reconnect bank"
              variant="secondary"
              loading={props.isLinking}
              disabled={props.isLinking || props.isSavingRail}
              onPress={props.onReconnectOrderBank}
              testID="reconnect-order-bank-button"
            />
          ) : null}
          <Button
            label="Use a different bank"
            variant="ghost"
            disabled={props.isLinking || props.isSavingRail}
            onPress={props.onUseDifferentBank}
            testID="use-different-bank-button"
          />
        </View>
      );
    }
    return (
      <Button
        label="Change payout method"
        variant="ghost"
        onPress={props.onStartRailChange}
        testID="change-payout-method-button"
      />
    );
  };

  return (
    <View style={styles.step}>
      <RampIntro title={`Withdraw ${props.symbol}`} lede="Check the details before you confirm." />
      <SummaryList accessibilityLabel="Withdrawal review" rows={rows} />
      {props.testMode ? (
        <InlineAlert
          tone="warning"
          title="Test mode"
          message="No money will reach your bank."
          testID="withdraw-test-mode-alert"
        />
      ) : null}
      {props.isDepositSent ? (
        <InlineAlert
          tone="warning"
          title="Crypto sent"
          message="Your crypto was sent. Confirm again to finish. It won't be sent twice."
          testID="withdraw-deposit-sent-alert"
        />
      ) : null}
      {props.isDepositReverted ? (
        <InlineAlert
          tone="warning"
          title="Deposit reverted"
          message={
            props.needsNewOrder
              ? 'Your previous deposit reverted on-chain. Start a new withdrawal to send it again.'
              : 'Your previous deposit reverted on-chain, so nothing was withdrawn. Confirming sends a new transaction.'
          }
          testID="withdraw-deposit-reverted-alert"
        />
      ) : null}
      {props.payoutFailureReason ? (
        <InlineAlert
          tone="destructive"
          title="Payout failed"
          message={`${props.payoutFailureReason} Choose a different payout method or bank to finish.`}
          testID="withdraw-payout-failure-alert"
        />
      ) : null}
      {props.errorMessage ? (
        <InlineAlert
          tone="destructive"
          title="Something went wrong"
          message={props.errorMessage}
          testID="withdraw-error-alert"
        />
      ) : null}
      <View style={styles.actions}>
        {props.needsNewOrder ? (
          <Button
            label="Start a new withdrawal"
            variant="primary"
            size="lg"
            disabled={props.isSavingRail || props.isLinking}
            onPress={props.onStartNewOrder}
            testID="withdraw-restart-button"
          />
        ) : props.isChangingPayout ? (
          props.canChangePayoutRail ? (
            renderRailChange()
          ) : null
        ) : (
          <>
            <Button
              label={`Withdraw $${props.amountUsd}`}
              variant="primary"
              size="lg"
              disabled={props.isConfirmDisabled}
              onPress={props.onConfirm}
              testID="withdraw-confirm-button"
            />
            {props.canChangePayoutRail ? renderRailChange() : null}
            {props.authorizationText ? (
              <AuthorizationText
                text={props.authorizationText}
                testID="withdraw-authorization-text"
              />
            ) : null}
          </>
        )}
        {props.isDepositSent && !props.isSavingRail ? (
          <Button
            label="Close"
            variant="link"
            disabled={props.isLinking || props.isSavingRail}
            onPress={props.onClose}
            testID="withdraw-close-button"
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: {
    flexGrow: 1,
    gap: space.space4,
  },
  group: {
    gap: space.space2,
  },
  actions: {
    marginTop: 'auto',
    gap: space.space3,
  },
});
