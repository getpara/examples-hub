import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { WalletChain } from '@/lib/chains';
import { shortAddress } from '@/lib/format';
import { CHAIN_MARKS } from '@/ui/icons/chainMarks';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { Text } from '@/ui/primitives/Text';
import { rampTestId } from '@/ui/views/ramps/rampCopy';
import type { RampAssetValue } from '@/ui/views/ramps/types';

type NetworkOption = {
  networkName: string;
  chain: WalletChain | null;
  assetCount: number;
};

type NetworkPickerSheetProps = {
  visible: boolean;
  assets: RampAssetValue[];
  selectedNetwork: string | null;
  walletAddresses: Partial<Record<WalletChain, string>>;
  onSelect: (networkName: string) => void;
  onClose: () => void;
};

function groupNetworks(assets: RampAssetValue[]): NetworkOption[] {
  const byName = new Map<string, NetworkOption>();
  for (const asset of assets) {
    const existing = byName.get(asset.networkName);
    if (existing) {
      existing.assetCount += 1;
    } else {
      byName.set(asset.networkName, {
        networkName: asset.networkName,
        chain: asset.chain,
        assetCount: 1,
      });
    }
  }
  return Array.from(byName.values());
}

function networkSubtitle(
  option: NetworkOption,
  walletAddresses: Partial<Record<WalletChain, string>>
): string {
  const countLabel = `${option.assetCount} ${option.assetCount === 1 ? 'asset' : 'assets'}`;
  const address = option.chain ? walletAddresses[option.chain] : undefined;
  return address ? `${shortAddress(address)} · ${countLabel}` : countLabel;
}

export function NetworkPickerSheet({
  visible,
  assets,
  selectedNetwork,
  walletAddresses,
  onSelect,
  onClose,
}: NetworkPickerSheetProps) {
  const { height } = useWindowDimensions();
  const networks = groupNetworks(assets);

  return (
    <BottomSheet
      visible={visible}
      title="Select network"
      onClose={onClose}
      testID="network-picker-sheet">
      <Text role="body" color="muted">
        Choose the chain wallet for this order, then pick an asset on that network.
      </Text>
      <View style={styles.rows}>
        <ScrollView style={{ maxHeight: height / 2 }} keyboardShouldPersistTaps="handled">
          {networks.map((option, index) => {
            const selected = option.networkName === selectedNetwork;
            return (
              <PressableRow
                key={option.networkName}
                title={option.networkName}
                subtitle={networkSubtitle(option, walletAddresses)}
                subtitleStyle="code"
                leading={option.chain ? CHAIN_MARKS[option.chain] : undefined}
                trailing={selected ? 'Selected' : undefined}
                trailingIcon={selected ? undefined : 'caret-right'}
                group={rowGroup(index, networks.length)}
                compact
                onPress={() => onSelect(option.networkName)}
                testID={rampTestId('network', option.networkName)}
              />
            );
          })}
        </ScrollView>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  rows: {
    flexShrink: 1,
  },
});
