import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { CHAIN_MARKS } from '@/ui/icons/chainMarks';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { Input } from '@/ui/primitives/Input';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';
import { paymentMethodSummary, rampTestId } from '@/ui/views/ramps/rampCopy';
import type { RampAssetValue } from '@/ui/views/ramps/types';

type AssetPickerSheetProps = {
  visible: boolean;
  assets: RampAssetValue[];
  selectedId: string | null;
  selectedNetwork: string | null;
  onSelect: (assetImplementationId: string) => void;
  onClose: () => void;
};

function uniqueNetworks(assets: RampAssetValue[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const asset of assets) {
    if (!seen.has(asset.networkName)) {
      seen.add(asset.networkName);
      names.push(asset.networkName);
    }
  }
  return names;
}

function matchesSearch(asset: RampAssetValue, search: string): boolean {
  return (
    asset.symbol.toLowerCase().includes(search) || asset.networkName.toLowerCase().includes(search)
  );
}

export function AssetPickerSheet({
  visible,
  assets,
  selectedId,
  selectedNetwork,
  onSelect,
  onClose,
}: AssetPickerSheetProps) {
  const { height } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [networkOverride, setNetworkOverride] = useState<string | null>(null);

  const networks = uniqueNetworks(assets);
  const activeNetwork =
    networkOverride && networks.includes(networkOverride)
      ? networkOverride
      : selectedNetwork && networks.includes(selectedNetwork)
        ? selectedNetwork
        : (networks[0] ?? null);

  const search = query.trim().toLowerCase();
  const visibleAssets =
    search !== ''
      ? assets.filter((asset) => matchesSearch(asset, search))
      : activeNetwork
        ? assets.filter((asset) => asset.networkName === activeNetwork)
        : assets;

  const handleClose = () => {
    setQuery('');
    setNetworkOverride(null);
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      title="Select asset"
      onClose={handleClose}
      testID="asset-picker-sheet">
      {networks.length > 1 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pills}
          accessibilityLabel="Filter by network">
          {networks.map((network) => {
            const isActive = network === activeNetwork && search === '';
            return (
              <Pressable
                key={network}
                onPress={() => {
                  setQuery('');
                  setNetworkOverride(network);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                testID={rampTestId('asset-network-pill', network)}
                style={({ pressed }) => [
                  styles.pill,
                  isActive ? styles.pillActive : null,
                  pressed && !isActive ? styles.pillPressed : null,
                ]}>
                <Text
                  role={isActive ? 'label' : 'caption'}
                  color={isActive ? 'onPrimary' : 'muted'}>
                  {network}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
      <Input
        label={activeNetwork ? `Search ${activeNetwork} assets` : 'Search assets'}
        value={query}
        onChangeText={setQuery}
        placeholder="USDC, ETH, SOL, XLM"
        autoCapitalize="characters"
        testID="asset-search-input"
      />
      {visibleAssets.length === 0 ? (
        <Text role="caption" color="muted">
          No catalog asset matches this search.
        </Text>
      ) : (
        <View style={styles.rows}>
          <ScrollView style={{ maxHeight: height / 2 }} keyboardShouldPersistTaps="handled">
            {visibleAssets.map((asset, index) => {
              const selected = asset.assetImplementationId === selectedId;
              const methods = paymentMethodSummary(asset.paymentMethods);
              const subtitle =
                search !== ''
                  ? [asset.networkName, methods].filter(Boolean).join(' · ')
                  : methods || asset.networkName;
              return (
                <PressableRow
                  key={asset.assetImplementationId}
                  title={asset.symbol}
                  subtitle={subtitle}
                  leading={asset.chain ? CHAIN_MARKS[asset.chain] : undefined}
                  trailing={selected ? 'Selected' : undefined}
                  trailingIcon={selected ? undefined : 'caret-right'}
                  group={rowGroup(index, visibleAssets.length)}
                  compact
                  onPress={() => {
                    setQuery('');
                    setNetworkOverride(null);
                    onSelect(asset.assetImplementationId);
                  }}
                  testID={rampTestId('asset', asset.symbol, asset.networkName)}
                />
              );
            })}
          </ScrollView>
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  pills: {
    flexDirection: 'row',
    gap: space.space2,
  },
  pill: {
    paddingVertical: space.space2,
    paddingHorizontal: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  pillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  pillPressed: {
    backgroundColor: colors.pressedOnLight,
  },
  rows: {
    flexShrink: 1,
  },
});
