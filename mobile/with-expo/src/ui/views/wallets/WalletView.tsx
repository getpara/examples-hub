import { StyleSheet, View } from 'react-native';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { Screen } from '@/ui/components/Screen';
import { WalletPanel } from '@/ui/components/WalletPanel';
import { CHAIN_MARKS } from '@/ui/icons/chainMarks';
import type { IconName } from '@/ui/icons/Icon';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { RowLayout } from '@/ui/primitives/RowLayout';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

export type WalletActionId =
  | 'sign-message'
  | 'sign-typed-data'
  | 'sign-transaction'
  | 'send'
  | 'call-contract'
  | 'sign-amino'
  | 'sign-auth-entry';

export type SigningLibrary = 'viem' | 'ethers';

export type WalletViewProps = {
  chain: WalletChain;
  address: string | null;
  shortAddress: string | null;
  balance: string | null;
  isBalanceLoading: boolean;
  library: SigningLibrary;
  actions: WalletActionId[];
  balanceError: string | null;
  isExportOpen: boolean;
  isExporting: boolean;
  exportError: string | null;
  onBack: () => void;
  onLibraryChange: (library: SigningLibrary) => void;
  onAction: (action: WalletActionId) => void;
  onCopyAddress: () => void;
  onOpenExplorer: () => void;
  onOpenExport: () => void;
  onCloseExport: () => void;
  onConfirmExport: () => void;
};

const ACTION_ROWS: Record<WalletActionId, { title: string; icon: IconName }> = {
  'sign-message': { title: 'Sign message', icon: 'pen-nib' },
  'sign-typed-data': { title: 'Sign typed data', icon: 'code' },
  'sign-transaction': { title: 'Sign transaction', icon: 'file-text' },
  send: { title: 'Send', icon: 'paper-plane-tilt' },
  'call-contract': { title: 'Call a contract', icon: 'cube' },
  'sign-amino': { title: 'Sign with Amino', icon: 'code' },
  'sign-auth-entry': { title: 'Sign auth entry', icon: 'seal-check' },
};

export function WalletView({
  chain,
  address,
  shortAddress,
  balance,
  isBalanceLoading,
  library,
  actions,
  balanceError,
  isExportOpen,
  isExporting,
  exportError,
  onBack,
  onLibraryChange,
  onAction,
  onCopyAddress,
  onOpenExplorer,
  onOpenExport,
  onCloseExport,
  onConfirmExport,
}: WalletViewProps) {
  const info = CHAINS[chain];
  const isReady = address !== null;

  return (
    <Screen
      testID="wallet-screen"
      body={{ paddingTop: 0 }}
      nav={{ title: info.label, onBack }}
      scroll
      flush>
      <View>
        <View style={styles.wallet}>
          <WalletPanel
            mark={CHAIN_MARKS[chain]}
            title={info.walletLabel}
            network={info.network}
            address={address}
            balance={balance}
            isLoading={!isReady}
            isBalanceLoading={isBalanceLoading}
            onCopy={isReady ? onCopyAddress : undefined}
            onExplorer={isReady ? onOpenExplorer : undefined}
          />
          {balanceError ? (
            <InlineAlert
              tone="destructive"
              title="Couldn't load the balance"
              message={balanceError}
            />
          ) : null}
          {chain === 'evm' ? (
            <View style={styles.library}>
              <Text role="label" color="muted">
                Signing library
              </Text>
              <SegmentedControl
                accessibilityLabel="Signing library"
                options={[
                  { value: 'viem', label: 'viem', testID: 'library-viem' },
                  { value: 'ethers', label: 'ethers', testID: 'library-ethers' },
                ]}
                value={library}
                onChange={onLibraryChange}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <GroupHeading label="Try it" />
          <View>
            {actions.map((action, index) => {
              const row = ACTION_ROWS[action];
              return (
                <PressableRow
                  key={action}
                  title={action === 'send' ? `${row.title} ${info.symbol}` : row.title}
                  leading={row.icon}
                  trailingIcon="caret-right"
                  group={rowGroup(index, actions.length)}
                  onPress={isReady ? () => onAction(action) : undefined}
                  testID={`action-${action}`}
                />
              );
            })}
          </View>
        </View>

        <View style={[styles.section, styles.security]}>
          <GroupHeading label="Security" />
          <PressableRow
            title="Export private key"
            subtitle="Opens Para Portal"
            leading="key"
            trailingIcon="arrow-square-out"
            onPress={isReady ? onOpenExport : undefined}
            testID="export-key-button"
          />
        </View>
      </View>

      <BottomSheet
        visible={isExportOpen}
        title="Export private key"
        onClose={onCloseExport}
        busy={isExporting}
        testID="export-sheet">
        <View style={styles.target}>
          <RowLayout label={info.walletLabel} value={shortAddress ?? ''} valueRole="code" />
        </View>
        <InlineAlert
          tone="warning"
          title="This key gives full control"
          message="Para shows the key in a secure browser. Your app never reads the raw key. Other wallets stay unchanged."
        />
        {exportError ? (
          <InlineAlert tone="destructive" title="Couldn't open Para Portal" message={exportError} />
        ) : null}
        <View style={styles.sheetActions}>
          <Button
            label="Open Para Portal"
            onPress={onConfirmExport}
            size="lg"
            icon="arrow-square-out"
            loading={isExporting}
            loadingLabel="Opening Para Portal"
            testID="export-confirm-button"
          />
          <Button label="Cancel" onPress={onCloseExport} variant="link" disabled={isExporting} />
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wallet: {
    gap: space.space5,
    paddingTop: space.space2,
    paddingHorizontal: space.gutter,
  },
  library: {
    gap: space.space2,
  },
  section: {
    paddingTop: space.space8,
    paddingHorizontal: space.gutter,
  },
  security: {
    paddingTop: space.space6,
  },
  target: {
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  sheetActions: {
    gap: space.space2,
  },
});
