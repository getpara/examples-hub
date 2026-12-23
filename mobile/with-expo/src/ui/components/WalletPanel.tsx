import { Pressable, StyleSheet, Text as NativeText, View } from 'react-native';
import { groupAddress } from '@/lib/format';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Skeleton } from '@/ui/primitives/Skeleton';
import { Text } from '@/ui/primitives/Text';
import { fontFamilies } from '@/ui/fonts';
import { colors, radius, size, space, stroke, typography } from '@/ui/tokens';

type WalletPanelProps = {
  mark: IconName;
  title: string;
  network: string;
  address: string | null;
  balance: string | null;
  isLoading?: boolean;
  isBalanceLoading?: boolean;
  onCopy?: () => void;
  onExplorer?: () => void;
};

type PanelActionProps = {
  label: string;
  icon: IconName;
  onPress?: () => void;
  testID: string;
};

function PanelAction({ label, icon, onPress, testID }: PanelActionProps) {
  const color = onPress ? 'foreground' : 'muted';
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      style={styles.action}>
      {({ pressed }) => (
        <>
          {pressed ? <View style={[StyleSheet.absoluteFill, styles.pressed]} /> : null}
          <Icon name={icon} size={size.iconSm} color={color} />
          <Text role="label" color={color} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function WalletPanel({
  mark,
  title,
  network,
  address,
  balance,
  isLoading = false,
  isBalanceLoading = false,
  onCopy,
  onExplorer,
}: WalletPanelProps) {
  const groups = address ? groupAddress(address) : [];
  const lastIndex = groups.length - 1;
  const isAddressLoading = isLoading || !address;
  const showBalance = balance !== null || isBalanceLoading;

  return (
    <View style={styles.panel} accessibilityLabel={`${title}, ${network}`}>
      <View style={styles.head}>
        <View style={styles.tile}>
          <Icon name={mark} size={size.iconSm} color="onPrimary" />
        </View>
        <View style={styles.headText}>
          <Text role="label">{title}</Text>
          <Text role="caption" color="muted">
            {network}
          </Text>
        </View>
      </View>
      <View style={styles.address}>
        {isAddressLoading ? (
          <Skeleton />
        ) : (
          <NativeText style={styles.addressText} selectable accessibilityLabel={address}>
            {groups.map((group, index) => (
              <NativeText
                key={`${index}-${group}`}
                style={index === 0 || index === lastIndex ? styles.groupStrong : null}>
                {index > 0 ? ' ' : ''}
                {group}
              </NativeText>
            ))}
          </NativeText>
        )}
      </View>
      {showBalance ? (
        <View style={styles.balance}>
          <Text role="caption" color="muted">
            Balance
          </Text>
          {isBalanceLoading || balance === null ? (
            <View style={styles.balanceSkeleton}>
              <Skeleton />
            </View>
          ) : (
            <Text role="data">{balance}</Text>
          )}
        </View>
      ) : null}
      <View style={styles.actions}>
        <PanelAction
          label="Copy address"
          icon="copy"
          onPress={isAddressLoading ? undefined : onCopy}
          testID="copy-address-button"
        />
        <PanelAction
          label="Explorer"
          icon="arrow-square-out"
          onPress={isAddressLoading ? undefined : onExplorer}
          testID="explorer-button"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingTop: space.space4,
    paddingHorizontal: space.space4,
  },
  tile: {
    width: size.mark,
    height: size.mark,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  headText: {
    flex: 1,
    gap: 2,
  },
  address: {
    paddingTop: space.space6,
    paddingHorizontal: space.space4,
    paddingBottom: space.space5,
  },
  addressText: {
    ...typography.dataDisplay,
    color: colors.muted,
  },
  groupStrong: {
    fontFamily: fontFamilies.monoMedium,
    color: colors.foreground,
  },
  balance: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.space4,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
  },
  balanceSkeleton: {
    width: size.controlLg * 2,
  },
  actions: {
    flexDirection: 'row',
    gap: stroke.width,
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
    backgroundColor: colors.border,
  },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.space2,
    minHeight: size.controlLg,
    backgroundColor: colors.surface,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
});
