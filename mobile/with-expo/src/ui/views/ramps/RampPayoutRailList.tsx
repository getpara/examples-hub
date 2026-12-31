import { StyleSheet, View } from 'react-native';
import type { BankWithdrawRail, BankWithdrawRailOption } from '@/lib/bankWithdraw';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { PressableRow } from '@/ui/primitives/PressableRow';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';
import { FEDNOW_MAX_PAYOUT_LABEL, PAYOUT_RAIL_COPY } from '@/ui/views/ramps/bankWithdrawCopy';

type RampPayoutRailListProps = {
  options: BankWithdrawRailOption[];
  selectedRail: BankWithdrawRail | null;
  onSelect: (rail: BankWithdrawRail) => void;
};

export function RampPayoutRailList({ options, selectedRail, onSelect }: RampPayoutRailListProps) {
  return (
    <View style={styles.list}>
      <GroupHeading label="Payout method" />
      {options.map((option) => (
        <View key={option.rail} style={styles.option}>
          <PressableRow
            title={PAYOUT_RAIL_COPY[option.rail].label}
            subtitle={PAYOUT_RAIL_COPY[option.rail].arrival}
            selected={option.rail === selectedRail}
            muted={!option.isAvailable}
            trailingIcon={option.rail === selectedRail ? 'check' : undefined}
            onPress={() => onSelect(option.rail)}
            testID={`brale-rail-${option.rail}`}
          />
          {option.unavailableReason === 'AMOUNT_OVER_FEDNOW_LIMIT' ? (
            <Text role="caption" color="muted" testID="brale-fednow-limit-message">
              {`FedNow is available for withdrawals up to ${FEDNOW_MAX_PAYOUT_LABEL}. Choose another payout method below.`}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: space.space2,
  },
  option: {
    gap: space.space1,
  },
});
