import { StyleSheet, View } from 'react-native';
import type {
  BankWithdrawBankOption,
  BankWithdrawRail,
  BankWithdrawRailOption,
  BankWithdrawReconnectOption,
  BankWithdrawResumeItem,
} from '@/lib/bankWithdraw';
import { formatUsd } from '@/lib/format';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { PressableRow } from '@/ui/primitives/PressableRow';
import { space } from '@/ui/tokens';
import { PAYOUT_RAIL_COPY } from '@/ui/views/ramps/bankWithdrawCopy';
import { RampIntro } from '@/ui/views/ramps/RampIntro';
import { RampPayoutRailList } from '@/ui/views/ramps/RampPayoutRailList';

export type WithdrawBanksProps = {
  amountUsd: string;
  symbol: string;
  testMode: boolean;
  isDepositSent: boolean;
  resumableOrders: BankWithdrawResumeItem[];
  banks: BankWithdrawBankOption[];
  reconnectBanks: BankWithdrawReconnectOption[];
  selectedBankId: string | null;
  railOptions: BankWithdrawRailOption[];
  selectedRail: BankWithdrawRail | null;
  isLinking: boolean;
  showsFedNowRetry: boolean;
  bankError: string | null;
  onResume: (orderId: string) => void;
  onSelectBank: (bankId: string) => void;
  onReconnect: (bankId: string) => void;
  onSelectRail: (rail: BankWithdrawRail) => void;
  onReview: () => void;
  onRetryWithoutFedNow: () => void;
  onLinkWithPlaid: () => void;
  onEnterDetails: () => void;
};

const ACCOUNT_TYPE_LABELS: Record<string, string> = {
  checking: 'Checking',
  savings: 'Savings',
};

function bankSubtitle({ accountType, supportsFedNow }: BankWithdrawBankOption) {
  return [
    accountType ? (ACCOUNT_TYPE_LABELS[accountType] ?? accountType) : null,
    supportsFedNow ? PAYOUT_RAIL_COPY.fednow_credit.label : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function WithdrawBanks(props: WithdrawBanksProps) {
  const amount = props.amountUsd ? `${formatUsd(Number(props.amountUsd))} ` : '';

  return (
    <View style={styles.step}>
      <RampIntro
        title={`Withdraw ${amount}${props.symbol}`}
        lede="Choose the bank account that receives this withdrawal."
      />
      {props.testMode ? (
        <InlineAlert
          tone="warning"
          title="Test mode"
          message="No money will reach your bank."
          testID="withdraw-test-mode-alert"
        />
      ) : null}
      {props.resumableOrders.length > 0 && !props.isDepositSent ? (
        <View style={styles.group}>
          <GroupHeading label="Resume unfinished withdrawal" />
          {props.resumableOrders.map((order, index) => (
            <PressableRow
              key={order.orderId}
              title={`$${order.amountUsd} to ${order.bankLabel}`}
              subtitle={order.statusLabel}
              trailingIcon="caret-right"
              onPress={() => props.onResume(order.orderId)}
              testID={`brale-resume-order-${index}`}
            />
          ))}
        </View>
      ) : null}
      {props.banks.length > 0 || props.reconnectBanks.length > 0 ? (
        <View style={styles.group}>
          {props.banks.map((bank, index) => (
            <PressableRow
              key={bank.id}
              title={bank.label}
              subtitle={bankSubtitle(bank)}
              selected={bank.id === props.selectedBankId}
              trailingIcon={bank.id === props.selectedBankId ? 'check' : undefined}
              onPress={() => props.onSelectBank(bank.id)}
              testID={`brale-bank-${index}`}
            />
          ))}
          {props.reconnectBanks.map((bank, index) => (
            <View key={bank.id} style={styles.group}>
              <PressableRow title={bank.label} subtitle="Needs to be reconnected" />
              <Button
                label="Reconnect bank"
                variant="secondary"
                size="sm"
                disabled={props.isLinking}
                onPress={() => props.onReconnect(bank.id)}
                testID={`brale-reconnect-bank-${index}`}
              />
            </View>
          ))}
        </View>
      ) : null}
      {props.showsFedNowRetry ? (
        <View style={styles.group}>
          <InlineAlert
            tone="warning"
            testID="brale-fednow-refused-alert"
            title="FedNow unavailable"
            message="This bank doesn't support instant FedNow payouts."
          />
          <Button
            label="Continue with standard ACH"
            variant="secondary"
            onPress={props.onRetryWithoutFedNow}
            testID="brale-retry-without-fednow-button"
          />
        </View>
      ) : props.bankError ? (
        <InlineAlert
          tone="destructive"
          title="Could not add bank"
          message={props.bankError}
          testID="brale-bank-error-alert"
        />
      ) : null}
      {props.selectedBankId ? (
        <>
          <RampPayoutRailList
            options={props.railOptions}
            selectedRail={props.selectedRail}
            onSelect={props.onSelectRail}
          />
          <Button
            label="Review withdrawal"
            variant="primary"
            size="lg"
            disabled={!props.selectedRail || props.isLinking}
            onPress={props.onReview}
            testID="brale-review-withdrawal-button"
          />
        </>
      ) : null}
      <View style={styles.actions}>
        <Button
          label="Link bank via Plaid"
          variant="secondary"
          size="lg"
          disabled={props.isLinking}
          loading={props.isLinking}
          onPress={props.onLinkWithPlaid}
          testID="brale-link-plaid-button"
        />
        <Button
          label="Enter bank details"
          variant="outline"
          size="lg"
          disabled={props.isLinking}
          onPress={props.onEnterDetails}
          testID="brale-enter-bank-details-button"
        />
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
    gap: space.space2,
  },
});
