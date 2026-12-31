import { Pressable, StyleSheet, View } from 'react-native';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { formatUsd, shortAddress } from '@/lib/format';
import { ChainTile } from '@/ui/components/ChainTile';
import { FailureState } from '@/ui/components/FailureState';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { Icon } from '@/ui/icons/Icon';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke } from '@/ui/tokens';
import { AmountCard } from '@/ui/views/ramps/AmountCard';
import { AssetPickerSheet } from '@/ui/views/ramps/AssetPickerSheet';
import { AuthorizationText } from '@/ui/views/ramps/AuthorizationText';
import { NetworkPickerSheet } from '@/ui/views/ramps/NetworkPickerSheet';
import { NoRoutesNotice } from '@/ui/views/ramps/NoRoutesNotice';
import { ProviderGroup } from '@/ui/views/ramps/ProviderGroup';
import { RampBody } from '@/ui/views/ramps/RampBody';
import {
  cardSubtitle,
  paymentMethodSummary,
  rampProviderLabel,
  rampTestId,
  sellSubtitle,
} from '@/ui/views/ramps/rampCopy';
import type {
  RampAmountProblem,
  RampAssetValue,
  RampDirectionValue,
  RampHubMode,
  RampProviderValue,
  RampRouteRow,
  RampWalletProblem,
  RampWalletValue,
} from '@/ui/views/ramps/types';

const DIRECTION_OPTIONS: { value: RampDirectionValue; label: string; testID: string }[] = [
  { value: 'buy', label: 'Buy', testID: 'direction-buy' },
  { value: 'sell', label: 'Withdraw', testID: 'direction-sell' },
];

export type RampsViewProps = {
  mode: RampHubMode;
  onBack: () => void;
  onHardwareBack?: () => void;
  status: 'loading' | 'error' | 'ready';
  loadError: string | null;
  onReload: () => void;
  direction: RampDirectionValue;
  onDirectionChange: (direction: RampDirectionValue) => void;
  isDirectionEnabled: boolean;
  wallet: RampWalletValue | null;
  walletAddresses: Partial<Record<WalletChain, string>>;
  walletProblem: RampWalletProblem | null;
  amount: string;
  onAmountChange: (amount: string) => void;
  amountUsd: number;
  amountProblem: RampAmountProblem | null;
  asset: RampAssetValue | null;
  assets: RampAssetValue[];
  onSelectAsset: (assetImplementationId: string) => void;
  onSelectNetwork: (networkName: string) => void;
  isPickerVisible: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  isNetworkPickerVisible: boolean;
  onOpenNetworkPicker: () => void;
  onCloseNetworkPicker: () => void;
  routesDisabled: boolean;
  showApplePay: boolean;
  showBank: boolean;
  showProviders: boolean;
  onApplePay: () => void;
  onBank: () => void;
  showBankWithdraw: boolean;
  onBankWithdraw: () => void;
  onProviders: () => void;
  onWithdrawProviders: () => void;
  reusableKycEnabled: boolean;
  cardProviders: RampProviderValue[];
  hostedProviders: RampProviderValue[];
  onCardProvider: (provider: string) => void;
  onHostedProvider: (provider: string) => void;
};

function amountMessage(problem: RampAmountProblem | null): string | null {
  if (!problem) {
    return null;
  }
  return problem.kind === 'empty'
    ? 'Enter an amount above $0.'
    : `Minimum amount is ${formatUsd(problem.minUsd)} for available providers. Raise the amount or switch assets.`;
}

function walletMessage(problem: RampWalletProblem | null, asset: RampAssetValue | null) {
  if (!problem || !asset) {
    return null;
  }
  return problem.kind === 'no-chain'
    ? `This app has no ${asset.walletType} wallet for ${asset.symbol} on ${asset.networkName}.`
    : `Create an ${CHAINS[problem.chain].walletLabel} on Home to use ${asset.symbol} on ${asset.networkName}.`;
}

export function RampsView(props: RampsViewProps) {
  const { mode, onBack, onHardwareBack, direction, asset } = props;
  const amountError = amountMessage(props.amountProblem);
  const walletNotice = walletMessage(props.walletProblem, asset);
  const bankRows: RampRouteRow[] = props.showBank
    ? [
        {
          id: 'BRALE',
          title: 'Bank transfer (Brale ACH)',
          subtitle: 'Native review and Plaid Link',
          testID: rampTestId('ramp-provider', 'BRALE'),
          onPress: props.onBank,
        },
      ]
    : [];
  const bankSellRows: RampRouteRow[] = props.showBankWithdraw
    ? [
        {
          id: 'BRALE',
          title: 'Withdraw to bank (Brale)',
          subtitle: 'Instant FedNow, ACH, or wire',
          testID: rampTestId('ramp-provider', 'BRALE'),
          onPress: props.onBankWithdraw,
        },
      ]
    : [];
  const cardRows: RampRouteRow[] = props.cardProviders.map((option) => ({
    id: option.provider,
    title: rampProviderLabel(option.provider),
    subtitle: cardSubtitle(option, props.reusableKycEnabled),
    testID: rampTestId('ramp-provider', option.provider, 'headless'),
    onPress: () => props.onCardProvider(option.provider),
  }));
  const hostedRows: RampRouteRow[] = props.hostedProviders.map((option) => ({
    id: option.provider,
    title: rampProviderLabel(option.provider),
    subtitle: paymentMethodSummary(option.paymentMethods) || 'Hosted checkout',
    testID: rampTestId('ramp-provider', option.provider),
    onPress: () => props.onHostedProvider(option.provider),
  }));
  const sellRows: RampRouteRow[] = props.hostedProviders.map((option) => ({
    id: option.provider,
    title: rampProviderLabel(option.provider),
    subtitle: sellSubtitle(option),
    testID: rampTestId('ramp-provider', option.provider),
    onPress: () => props.onHostedProvider(option.provider),
  }));

  if (mode === 'providers') {
    const hasRows = bankRows.length + cardRows.length + hostedRows.length > 0;
    return (
      <Screen
        testID="ramps-screen"
        nav={{ title: 'Fund and withdraw', onBack }}
        onHardwareBack={onHardwareBack}
        scroll
        flush>
        <View style={styles.groups}>
          <ProviderGroup heading="Bank" rows={bankRows} />
          <ProviderGroup heading="Inline card" rows={cardRows} />
          <ProviderGroup heading="Hosted widgets" rows={hostedRows} />
          {hasRows ? null : <NoRoutesNotice />}
        </View>
      </Screen>
    );
  }

  if (mode === 'providers-sell') {
    return (
      <Screen
        testID="ramps-screen"
        nav={{ title: 'Fund and withdraw', onBack }}
        onHardwareBack={onHardwareBack}
        scroll
        flush>
        <View style={styles.groups}>
          <ProviderGroup heading="Bank" rows={bankSellRows} />
          {sellRows.length > 0 ? (
            <View style={styles.group}>
              <GroupHeading
                label={
                  asset ? `Withdraw ${formatUsd(props.amountUsd)} in ${asset.symbol}` : 'Withdraw'
                }
              />
              {sellRows.map((row, index) => (
                <PressableRow
                  key={row.id}
                  title={row.title}
                  subtitle={row.subtitle}
                  trailingIcon="caret-right"
                  group={rowGroup(index, sellRows.length)}
                  compact
                  plain
                  onPress={row.onPress}
                  testID={row.testID}
                />
              ))}
            </View>
          ) : null}
          {bankSellRows.length + sellRows.length === 0 ? (
            <NoRoutesNotice />
          ) : (
            <View style={styles.inset}>
              <Text role="caption" color="muted">
                {asset
                  ? `Only providers that support withdrawals for ${asset.symbol} on ${asset.networkName} appear here.`
                  : ''}
              </Text>
            </View>
          )}
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      testID="ramps-screen"
      nav={{ title: 'Fund and withdraw', onBack }}
      scroll={props.status === 'ready'}>
      <RampBody fill>
        <SegmentedControl
          accessibilityLabel="Buy or withdraw"
          options={DIRECTION_OPTIONS}
          value={direction}
          onChange={props.onDirectionChange}
        />
        {props.status === 'loading' ? (
          <OperationProgress
            variant="screen"
            title="Loading ramp catalog"
            subtitle="Checking available providers and networks for your wallets."
          />
        ) : null}
        {props.status === 'error' ? (
          <View style={styles.stage}>
            <View style={styles.center}>
              <FailureState
                variant="payment"
                status="Unavailable"
                title="Couldn't load the ramp catalog"
                message={props.loadError ?? 'Check your connection and try again.'}
              />
            </View>
            <Button
              label="Try again"
              variant="primary"
              size="lg"
              icon="arrows-clockwise"
              onPress={props.onReload}
              testID="try-again-button"
            />
          </View>
        ) : null}
        {props.status === 'ready' ? (
          <>
            {asset ? (
              <Pressable
                onPress={props.onOpenNetworkPicker}
                accessibilityRole="button"
                accessibilityLabel={`Network: ${asset.networkName}. Change network`}
                testID="network-row"
                style={({ pressed }) => [
                  styles.networkRow,
                  pressed ? styles.networkRowPressed : null,
                ]}>
                {asset.chain ? <ChainTile chain={asset.chain} /> : null}
                <View style={styles.networkMeta}>
                  <Text role="caption" color="muted">
                    Network
                  </Text>
                  <Text role="label" numberOfLines={1}>
                    {asset.networkName}
                  </Text>
                </View>
                <View style={styles.networkEnd}>
                  <Text role="code" color="muted" numberOfLines={1}>
                    {props.wallet ? shortAddress(props.wallet.address) : 'No wallet'}
                  </Text>
                  <Icon name="caret-down" size={size.iconSm} color="muted" />
                </View>
              </Pressable>
            ) : null}
            {walletNotice ? (
              <InlineAlert tone="warning" title="No wallet for this asset" message={walletNotice} />
            ) : null}
            <View style={styles.amount}>
              <AmountCard
                amount={props.amount}
                onAmountChange={props.onAmountChange}
                asset={asset}
                onOpenAssetPicker={props.onOpenPicker}
                invalid={amountError !== null}
              />
              {amountError ? (
                <Text role="caption" color="destructive">
                  {amountError}
                </Text>
              ) : null}
            </View>
            {props.isDirectionEnabled ? null : (
              <InlineAlert
                tone="info"
                title="Not enabled"
                message={`The ramp config for this API key turns ${direction === 'buy' ? 'buying' : 'withdrawals'} off.`}
              />
            )}
            {direction === 'buy' ? (
              <View style={styles.actions}>
                {props.showApplePay ? (
                  <Button
                    label="Buy with Apple Pay (iOS)"
                    variant="primary"
                    size="lg"
                    disabled={props.routesDisabled}
                    onPress={props.onApplePay}
                    testID="apple-pay-button"
                  />
                ) : null}
                {props.showBank ? (
                  <Button
                    label="Pay by bank (ACH)"
                    variant="secondary"
                    size="lg"
                    disabled={props.routesDisabled}
                    onPress={props.onBank}
                    testID="bank-button"
                  />
                ) : null}
                {props.showProviders ? (
                  <Button
                    label="Card and hosted providers"
                    variant="outline"
                    size="lg"
                    icon="caret-right"
                    iconPosition="end"
                    disabled={props.routesDisabled}
                    onPress={props.onProviders}
                    testID="providers-button"
                  />
                ) : null}
              </View>
            ) : (
              <View style={styles.actions}>
                <AuthorizationText
                  text={
                    props.showBankWithdraw
                      ? 'Withdraw directly to a U.S. bank with Brale, or choose a hosted provider in Para Portal.'
                      : 'Confirm the sale in Para Portal, then sign the crypto deposit in this app.'
                  }
                />
                {props.showBankWithdraw ? (
                  <Button
                    label="Withdraw to bank (Brale)"
                    variant="primary"
                    size="lg"
                    disabled={props.routesDisabled}
                    onPress={props.onBankWithdraw}
                    testID="bank-withdraw-button"
                  />
                ) : null}
                <Button
                  label="Choose withdraw provider"
                  variant={props.showBankWithdraw ? 'outline' : 'primary'}
                  size="lg"
                  disabled={props.routesDisabled}
                  onPress={props.onWithdrawProviders}
                  testID="withdraw-providers-button"
                />
              </View>
            )}
          </>
        ) : null}
      </RampBody>
      <NetworkPickerSheet
        visible={props.isNetworkPickerVisible}
        assets={props.assets}
        selectedNetwork={asset?.networkName ?? null}
        walletAddresses={props.walletAddresses}
        onSelect={props.onSelectNetwork}
        onClose={props.onCloseNetworkPicker}
      />
      <AssetPickerSheet
        visible={props.isPickerVisible}
        assets={props.assets}
        selectedId={asset?.assetImplementationId ?? null}
        selectedNetwork={asset?.networkName ?? null}
        onSelect={props.onSelectAsset}
        onClose={props.onClosePicker}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  groups: {
    gap: space.space4,
  },
  group: {
    paddingHorizontal: space.gutter,
  },
  inset: {
    paddingHorizontal: space.gutter,
  },
  stage: {
    flex: 1,
    gap: space.space5,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  networkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  networkRowPressed: {
    backgroundColor: colors.pressedOnLight,
  },
  networkMeta: {
    flex: 1,
    minWidth: 0,
    gap: space.space1,
  },
  networkEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
  },
  amount: {
    gap: space.space2,
  },
  actions: {
    marginTop: 'auto',
    gap: space.space2,
  },
});
