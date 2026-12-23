import { StyleSheet, View } from 'react-native';
import { FailureState } from '@/ui/components/FailureState';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { Button } from '@/ui/primitives/Button';
import { rowGroup } from '@/ui/primitives/PressableRow';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';
import { ProviderRow } from '@/ui/views/smart-account/ProviderRow';
import type {
  AccountType,
  SmartAccountFailure,
  SmartAccountProviderRow,
} from '@/ui/views/smart-account/types';
import { smartAccountProviderLabel } from '@/ui/views/smart-account/providerLabels';

type SmartAccountSetupProps = {
  accountType: AccountType;
  onAccountTypeChange: (accountType: AccountType) => void;
  providers: SmartAccountProviderRow[];
  failure: SmartAccountFailure | null;
};

const ACCOUNT_TYPE_OPTIONS: { value: AccountType; label: string; testID: string }[] = [
  { value: '4337', label: 'ERC-4337', testID: 'mode-4337' },
  { value: '7702', label: 'EIP-7702', testID: 'mode-7702' },
];

const ACCOUNT_TYPE_NOTES: Record<AccountType, string> = {
  '4337': 'New smart account address. Gas through a bundler.',
  '7702': 'Keeps your EVM address. Gelato and Porto run in this mode only.',
};

const FAILURE_REASONS: Record<Exclude<SmartAccountFailure['reason'], 'error'>, string> = {
  'no-wallet': 'This account has no EVM wallet. Create one on Home first.',
  'no-account': 'The provider returned no smart account for this wallet.',
};

function failureMessage(failure: SmartAccountFailure): string {
  const message =
    failure.reason === 'error' ? (failure.message ?? '') : FAILURE_REASONS[failure.reason];
  if (failure.reason === 'no-wallet' || failure.envNames.length === 0) {
    return message;
  }
  return `${message} Check ${failure.envNames.join(' and ')}, then try again.`;
}

export function SmartAccountSetup({
  accountType,
  onAccountTypeChange,
  providers,
  failure,
}: SmartAccountSetupProps) {
  return (
    <>
      <View style={styles.block}>
        <View style={styles.heading}>
          <Text role="title" accessibilityRole="header">
            Smart account
          </Text>
          <Text color="muted">
            Your EVM wallet signs for a smart account, so one tap can run several calls. Pick the
            provider your app uses.
          </Text>
        </View>
        <View style={styles.accountType}>
          <Text role="label" color="muted">
            Account type
          </Text>
          <SegmentedControl
            accessibilityLabel="Account type"
            options={ACCOUNT_TYPE_OPTIONS}
            value={accountType}
            onChange={onAccountTypeChange}
          />
          <Text role="caption" color="muted">
            {ACCOUNT_TYPE_NOTES[accountType]}
          </Text>
        </View>
        {failure ? (
          <View style={styles.failure}>
            <FailureState
              variant="transaction"
              size="compact"
              status="Setup failed"
              title={`${smartAccountProviderLabel(failure.provider)} couldn't prepare the account`}
              message={failureMessage(failure)}
            />
            <Button
              label="Try again"
              onPress={failure.onRetry}
              variant="primary"
              size="lg"
              icon="arrows-clockwise"
              testID="try-again-button"
            />
          </View>
        ) : null}
      </View>
      <View style={styles.group}>
        <GroupHeading label="Providers" />
        {providers.map((row, index) => (
          <ProviderRow key={row.id} row={row} group={rowGroup(index, providers.length)} />
        ))}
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
  heading: {
    gap: space.space3,
  },
  accountType: {
    gap: space.space2,
  },
  failure: {
    gap: space.space3,
    padding: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  group: {
    paddingHorizontal: space.gutter,
    paddingBottom: space.space2,
  },
});
