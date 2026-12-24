import { StyleSheet, View } from 'react-native';
import { shortAddress } from '@/lib/format';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { SummaryList } from '@/ui/components/SummaryList';
import { WalletPanel } from '@/ui/components/WalletPanel';
import { PressableRow } from '@/ui/primitives/PressableRow';
import { space, type TypeRole } from '@/ui/tokens';
import type { SmartAccountDetails, SmartAccountSending } from '@/ui/views/smart-account/types';
import { smartAccountProviderLabel } from '@/ui/views/smart-account/providerLabels';

type SmartAccountSummaryProps = {
  account: SmartAccountDetails;
  sending: SmartAccountSending;
  onSendOne: () => void;
  onOpenBatch: () => void;
};

type Fact = { label: string; value: string; role?: TypeRole };

function accountFacts(account: SmartAccountDetails): Fact[] {
  if (account.accountType === '4337') {
    return [
      { label: 'Type', value: 'ERC-4337, separate address' },
      { label: 'Owner', value: shortAddress(account.ownerAddress), role: 'code' },
    ];
  }
  const delegation: Fact = account.delegatedTo
    ? { label: 'Delegated to', value: shortAddress(account.delegatedTo), role: 'code' }
    : { label: 'Delegated to', value: `Managed by ${smartAccountProviderLabel(account.provider)}` };
  return [{ label: 'Type', value: 'EIP-7702, same address' }, delegation];
}

export function SmartAccountSummary({
  account,
  sending,
  onSendOne,
  onOpenBatch,
}: SmartAccountSummaryProps) {
  const isIdle = sending === null;
  return (
    <>
      <View style={styles.block}>
        <WalletPanel
          mark="cube"
          title="Smart account"
          network={`${smartAccountProviderLabel(account.provider)} · ${account.network}`}
          address={account.address}
          balance={account.balance}
          isBalanceLoading={account.isBalanceLoading}
          onCopy={account.onCopyAddress}
          onExplorer={account.onOpenExplorer}
        />
        <SummaryList accessibilityLabel="Smart account details" rows={accountFacts(account)} />
      </View>
      <View style={styles.group}>
        <GroupHeading label="Try it" />
        <PressableRow
          title="Send transaction"
          leading="paper-plane-tilt"
          trailingIcon="caret-right"
          group="first"
          onPress={isIdle ? onSendOne : undefined}
          testID="action-send-transaction"
        />
        <PressableRow
          title="Send batch"
          leading="stack"
          trailingIcon="caret-right"
          group="last"
          onPress={isIdle ? onOpenBatch : undefined}
          testID="action-send-batch"
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: space.space5,
    paddingHorizontal: space.gutter,
    paddingBottom: space.space6,
  },
  group: {
    paddingHorizontal: space.gutter,
    paddingBottom: space.space2,
  },
});
