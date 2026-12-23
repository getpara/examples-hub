import { StyleSheet, View } from 'react-native';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { Screen } from '@/ui/components/Screen';
import { CHAIN_MARKS } from '@/ui/icons/chainMarks';
import { Icon } from '@/ui/icons/Icon';
import { Avatar } from '@/ui/primitives/Avatar';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { PressableRow, rowGroup, type RowGroup } from '@/ui/primitives/PressableRow';
import { Skeleton } from '@/ui/primitives/Skeleton';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke } from '@/ui/tokens';
import { environmentLabel, type EnvironmentKey } from '@/ui/views/environmentLabel';

export type HomeWalletRow = {
  chain: WalletChain;
  status: 'ready' | 'missing' | 'disabled' | 'creating';
  shortAddress: string | null;
};

export type HomeViewProps = {
  initials: string;
  accountLabel: string;
  environment: EnvironmentKey;
  isLoading: boolean;
  isSignedIn: boolean;
  rows: HomeWalletRow[];
  readyCount: number;
  createError: string | null;
  onOpenAccount: () => void;
  onOpenWallet: (chain: WalletChain) => void;
  onCreateWallet: (chain: WalletChain) => void;
  onOpenSmartAccount: () => void;
  onOpenRamps: () => void;
};

const NETWORK_NAMES: Record<WalletChain, string> = {
  evm: 'Sepolia',
  solana: 'Devnet',
  cosmos: 'Testnet',
  stellar: 'Testnet',
  sui: 'Testnet',
};

function WalletRowItem({
  row,
  group,
  onOpen,
  onCreate,
}: {
  row: HomeWalletRow;
  group: RowGroup;
  onOpen: () => void;
  onCreate: () => void;
}) {
  const title = CHAINS[row.chain].label;
  const leading = CHAIN_MARKS[row.chain];
  if (row.status === 'creating') {
    return (
      <PressableRow
        title={title}
        subtitle="Creating wallet"
        leading={leading}
        group={group}
        busy
        testID={`wallet-row-${row.chain}`}
      />
    );
  }
  if (row.status === 'disabled') {
    return (
      <PressableRow
        title={title}
        subtitle="Not enabled for this API key"
        leading={leading}
        group={group}
        muted
        testID={`wallet-row-${row.chain}`}
      />
    );
  }
  if (row.status === 'missing' || !row.shortAddress) {
    return (
      <PressableRow
        title={title}
        subtitle="Not created yet"
        leading={leading}
        trailing="Create"
        trailingIcon="plus"
        trailingTone="emphasis"
        group={group}
        onPress={onCreate}
        testID={`create-wallet-${row.chain}`}
      />
    );
  }
  return (
    <PressableRow
      title={title}
      subtitle={row.shortAddress}
      subtitleStyle="code"
      leading={leading}
      trailing={NETWORK_NAMES[row.chain]}
      trailingIcon="caret-right"
      group={group}
      onPress={onOpen}
      testID={`wallet-row-${row.chain}`}
    />
  );
}

export function HomeView({
  initials,
  accountLabel,
  environment,
  isLoading,
  isSignedIn,
  rows,
  readyCount,
  createError,
  onOpenAccount,
  onOpenWallet,
  onCreateWallet,
  onOpenSmartAccount,
  onOpenRamps,
}: HomeViewProps) {
  return (
    <Screen testID="home-screen" body={{ paddingTop: 0 }} scroll flush>
      <View style={styles.page}>
        <View style={styles.accountBar}>
          <Avatar initials={initials} label={accountLabel} size="sm" />
          <View style={styles.who}>
            <Text role="label" numberOfLines={1}>
              {accountLabel}
            </Text>
            <Text role="caption" color="muted">
              {`Para ${environmentLabel(environment)}`}
            </Text>
          </View>
          <Button
            label="Account and settings"
            onPress={onOpenAccount}
            variant="outline"
            size="icon"
            icon="gear-six"
            testID="account-button"
          />
        </View>

        <View style={styles.intro}>
          <View style={styles.introHead}>
            <Text role="display" accessibilityRole="header">
              Wallets
            </Text>
            <Text role="code" color="muted">
              {`${readyCount} of ${rows.length} ready`}
            </Text>
          </View>
          <Text color="muted">One sign-in, one wallet per chain.</Text>
        </View>

        <View style={styles.group}>
          <GroupHeading label="Embedded wallets" />
          {isLoading ? (
            <View style={styles.skeletons} accessibilityLabel="Loading wallets">
              {rows.map((row) => (
                <Skeleton key={row.chain} />
              ))}
            </View>
          ) : !isSignedIn ? (
            <InlineAlert
              tone="destructive"
              title="Couldn't load your wallets"
              message="The session has no account. Sign in again to load your wallets."
            />
          ) : (
            <View>
              {rows.map((row, index) => (
                <WalletRowItem
                  key={row.chain}
                  row={row}
                  group={rowGroup(index, rows.length)}
                  onOpen={() => onOpenWallet(row.chain)}
                  onCreate={() => onCreateWallet(row.chain)}
                />
              ))}
            </View>
          )}
          {createError ? (
            <View style={styles.alert}>
              <InlineAlert
                tone="destructive"
                title="Couldn't create the wallet"
                message={createError}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.group}>
          <GroupHeading label="Capabilities" />
          <PressableRow
            title="Smart account"
            subtitle="ERC-4337 and EIP-7702, 10 providers"
            leading="cube"
            trailingIcon="caret-right"
            group="first"
            onPress={onOpenSmartAccount}
            testID="smart-account-button"
          />
          <PressableRow
            title="Fund and withdraw"
            subtitle="ACH, Apple Pay, card, and widgets"
            leading="arrows-clockwise"
            trailingIcon="caret-right"
            group="last"
            onPress={onOpenRamps}
            testID="ramps-button"
          />
        </View>

        <View style={styles.note}>
          <Icon name="info" size={size.iconSm} color="muted" />
          <Text role="caption" color="muted">
            Testnets only. Nothing here moves real funds.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  accountBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    minHeight: size.controlMd,
    paddingTop: space.space2,
    paddingHorizontal: space.gutter,
  },
  who: {
    flex: 1,
    gap: 2,
  },
  intro: {
    gap: space.space2,
    paddingTop: space.space6,
    paddingHorizontal: space.gutter,
    paddingBottom: space.space5,
  },
  introHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.space4,
  },
  group: {
    paddingHorizontal: space.gutter,
    paddingBottom: space.space4,
  },
  skeletons: {
    gap: space.space4,
    padding: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  alert: {
    paddingTop: space.space3,
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
    marginTop: 'auto',
    paddingTop: space.space3,
    paddingHorizontal: space.gutter,
  },
});
