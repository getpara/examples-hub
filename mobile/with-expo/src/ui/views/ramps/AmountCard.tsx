import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { CHAIN_MARKS } from '@/ui/icons/chainMarks';
import { Icon } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, inputTypography, radius, size, space, stroke } from '@/ui/tokens';
import type { RampAssetValue } from '@/ui/views/ramps/types';

function toAmountText(input: string): string {
  const [whole = '', ...rest] = input.replace(/[^0-9.]/g, '').split('.');
  return rest.length === 0 ? whole : `${whole}.${rest.join('').slice(0, 2)}`;
}

type AmountCardProps = {
  amount: string;
  onAmountChange: (amount: string) => void;
  asset: RampAssetValue | null;
  onOpenAssetPicker: () => void;
  invalid: boolean;
};

export function AmountCard({
  amount,
  onAmountChange,
  asset,
  onOpenAssetPicker,
  invalid,
}: AmountCardProps) {
  const assetLabel = asset ? asset.symbol : 'Select asset';
  const accessibilityLabel = asset
    ? `Asset: ${asset.symbol} on ${asset.networkName}. Change asset`
    : 'Select asset';

  return (
    <View style={[styles.card, invalid ? styles.invalid : null]}>
      <View style={styles.amountRow}>
        <View style={styles.amount}>
          <Text role="display">$</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={(input) => onAmountChange(toAmountText(input))}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.muted}
            selectionColor={colors.accent}
            cursorColor={colors.accent}
            accessibilityLabel="Amount in USD"
            testID="amount-input"
          />
        </View>
        <View style={styles.unit}>
          <Text role="monoLabel" color="muted">
            USD
          </Text>
        </View>
      </View>
      <View style={styles.ruled}>
        <View style={styles.estimate}>
          <Text role="code" color="muted" numberOfLines={1}>
            Quote at checkout
          </Text>
        </View>
        <Pressable
          onPress={onOpenAssetPicker}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          testID="asset-chip"
          style={({ pressed }) => [styles.chip, pressed ? styles.pressed : null]}>
          {asset?.chain ? <Icon name={CHAIN_MARKS[asset.chain]} size={size.iconSm} /> : null}
          <Text role="label">{assetLabel}</Text>
          <Icon name="caret-down" size={size.iconSm} color="muted" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: space.space4,
    gap: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.borderStrong,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  invalid: {
    borderColor: colors.destructive,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.space3,
  },
  amount: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  unit: {
    paddingBottom: space.space1,
  },
  input: {
    ...inputTypography('display'),
    flex: 1,
    padding: 0,
    color: colors.foreground,
  },
  ruled: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.space3,
    paddingTop: space.space3,
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
  },
  estimate: {
    flex: 1,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
    minHeight: size.controlSm,
    paddingHorizontal: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.borderStrong,
    borderRadius: radius.full,
    backgroundColor: colors.background,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
});
