import { StyleSheet, View } from 'react-native';
import { shortAddress } from '@/lib/format';
import { SummaryList } from '@/ui/components/SummaryList';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { space } from '@/ui/tokens';

export type DepositSheetProps = {
  visible: boolean;
  amount: string;
  address: string;
  network: string;
  sendLabel: string;
  isSending: boolean;
  error: string | null;
  onSend: () => void;
  onCancel: () => void;
};

export function DepositSheet({
  visible,
  amount,
  address,
  network,
  sendLabel,
  isSending,
  error,
  onSend,
  onCancel,
}: DepositSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      title="Sign off-ramp deposit"
      onClose={onCancel}
      busy={isSending}
      testID="deposit-sheet">
      <SummaryList
        accessibilityLabel="Off-ramp deposit"
        rows={[
          { label: 'Amount', value: amount, role: 'data' },
          { label: 'Provider address', value: shortAddress(address), role: 'code' },
          { label: 'Network', value: network },
        ]}
      />
      {error ? <InlineAlert tone="destructive" title="Deposit not sent" message={error} /> : null}
      <View style={styles.actions}>
        <Button
          label={sendLabel}
          variant="primary"
          size="lg"
          loading={isSending}
          loadingLabel="Signing and sending"
          onPress={onSend}
          testID="deposit-send-button"
        />
        <Button label="Cancel" variant="link" disabled={isSending} onPress={onCancel} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: space.space2,
  },
});
