import { StyleSheet, View } from 'react-native';
import { CHAINS, type WalletChain } from '@/lib/chains';
import { shortAddress } from '@/lib/format';
import { CodeBlock } from '@/ui/components/CodeBlock';
import { Disclosure } from '@/ui/components/Disclosure';
import { Dock } from '@/ui/components/Dock';
import { Screen } from '@/ui/components/Screen';
import { SigningAs } from '@/ui/components/SigningAs';
import { SigningSheet } from '@/ui/components/SigningSheet';
import { SummaryList } from '@/ui/components/SummaryList';
import type { TransactionReviewProps } from '@/ui/components/TransactionReviewActions';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Skeleton } from '@/ui/primitives/Skeleton';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

export type TransactionDetailRow = {
  label: string;
  value: string;
  isCode: boolean;
  fields: { name: string; value: string }[];
};

export type TransactionVariant = 'sign' | 'contract' | 'auth-entry';

export type CosmosSignMode = 'direct' | 'amino';

export type SignTransactionViewProps = {
  chain: WalletChain;
  address: string;
  variant: TransactionVariant;
  signMode: CosmosSignMode | null;
  rows: TransactionDetailRow[] | null;
  rawLabel: string;
  raw: string;
  draftError: string | null;
  isReady: boolean;
  isSigning: boolean;
  review: TransactionReviewProps | null;
  onBack: () => void;
  onChangeSignMode: (mode: CosmosSignMode) => void;
  onSign: () => void;
};

const VARIANT_COPY: Record<
  TransactionVariant,
  { title: string; lede: string; action: string; sheetTitle: string; progressSubtitle: string }
> = {
  sign: {
    title: 'Sign transaction',
    lede: 'Signed on this device. Nothing is broadcast.',
    action: 'Sign transaction',
    sheetTitle: 'Signing transaction',
    progressSubtitle: 'This takes a few seconds. Nothing is broadcast.',
  },
  contract: {
    title: 'Call contract',
    lede: 'Signed on this device and sent to Sepolia.',
    action: 'Sign and send',
    sheetTitle: 'Submitting transaction',
    progressSubtitle: 'Signing with your Para wallet and broadcasting to the network.',
  },
  'auth-entry': {
    title: 'Sign auth entry',
    lede: 'Authorizes one Soroban contract call.',
    action: 'Sign auth entry',
    sheetTitle: 'Signing auth entry',
    progressSubtitle: 'This takes a few seconds. Keep the app open.',
  },
};

function toSummaryRow(row: TransactionDetailRow) {
  if (row.fields.length === 0) {
    return {
      label: row.label,
      value: row.value,
      role: row.isCode ? ('code' as const) : ('body' as const),
    };
  }
  return {
    label: row.label,
    stacked: true,
    value: (
      <View style={styles.fields}>
        {row.fields.map((field) => (
          <View key={field.name} style={styles.fieldRow}>
            <Text role="caption" color="muted">
              {field.name}
            </Text>
            <View style={styles.fieldValue}>
              <Text role="code" align="right" selectable>
                {field.value}
              </Text>
            </View>
          </View>
        ))}
      </View>
    ),
  };
}

export function SignTransactionView({
  chain,
  address,
  variant,
  signMode,
  rows,
  rawLabel,
  raw,
  draftError,
  isReady,
  isSigning,
  review,
  onBack,
  onChangeSignMode,
  onSign,
}: SignTransactionViewProps) {
  const copy = VARIANT_COPY[variant];
  const showSheet = isSigning || review !== null;
  const progress =
    isSigning && !review
      ? {
          title: 'Signing with your Para wallet',
          subtitle: copy.progressSubtitle,
          context: `${shortAddress(address)} · ${CHAINS[chain].network}`,
          steps: [
            { label: 'Transaction prepared', state: 'done' as const },
            { label: 'Signing with your Para wallet', state: 'active' as const },
          ],
        }
      : null;

  return (
    <Screen
      testID="sign-transaction-screen"
      body={{ gap: space.space4 }}
      nav={{ onBack: isSigning ? undefined : onBack }}
      scroll
      dock={
        <Dock>
          <Button
            label={copy.action}
            onPress={onSign}
            size="lg"
            disabled={!isReady || isSigning}
            testID="sign-transaction-button"
          />
          <Button
            label="Cancel"
            onPress={onBack}
            variant="link"
            disabled={isSigning}
            testID="cancel-button"
          />
        </Dock>
      }>
      <View style={styles.intro}>
        <Text role="title" accessibilityRole="header">
          {copy.title}
        </Text>
        <Text color="muted">{copy.lede}</Text>
      </View>
      <SigningAs chain={chain} address={address} />
      {signMode ? (
        <View style={styles.signMode}>
          <Text role="label" color="muted">
            Sign mode
          </Text>
          <SegmentedControl
            accessibilityLabel="Sign mode"
            options={[
              { value: 'direct', label: 'Direct', testID: 'sign-mode-direct' },
              { value: 'amino', label: 'Amino', testID: 'sign-mode-amino' },
            ]}
            value={signMode}
            onChange={onChangeSignMode}
            disabled={isSigning}
          />
        </View>
      ) : null}
      {draftError ? (
        <InlineAlert
          tone="destructive"
          title="Couldn't build the transaction"
          message={draftError}
        />
      ) : null}
      {rows ? (
        <View style={styles.details}>
          <SummaryList accessibilityLabel="Transaction details" rows={rows.map(toSummaryRow)} />
          <Disclosure title={rawLabel} preview={raw} defaultOpen={variant === 'contract'}>
            <CodeBlock value={raw} copyLabel="Copy" />
          </Disclosure>
        </View>
      ) : draftError ? null : (
        <View style={styles.summary} accessibilityLabel="Building the transaction">
          <View style={styles.loading}>
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </View>
        </View>
      )}

      <SigningSheet
        review={review}
        progress={progress}
        visible={showSheet}
        title={copy.sheetTitle}
        progressTitle={copy.sheetTitle}
        reviewTitle="Security review"
        onClose={() => {}}
        busy={isSigning}
        testID="sign-transaction-sheet">
        {null}
      </SigningSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: space.space3,
  },
  signMode: {
    gap: space.space2,
  },
  details: {
    gap: space.space3,
  },
  summary: {
    paddingVertical: space.space1,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  fields: {
    alignSelf: 'stretch',
    gap: space.space2,
    padding: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.space4,
  },
  fieldValue: {
    flex: 1,
  },
  loading: {
    gap: space.space4,
    paddingVertical: space.space4,
  },
});
