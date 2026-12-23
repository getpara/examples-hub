import { StyleSheet, View } from 'react-native';
import type { WalletChain } from '@/lib/chains';
import { CodeBlock } from '@/ui/components/CodeBlock';
import { Dock } from '@/ui/components/Dock';
import { Screen } from '@/ui/components/Screen';
import { SigningAs } from '@/ui/components/SigningAs';
import { SigningSheet } from '@/ui/components/SigningSheet';
import { SummaryList } from '@/ui/components/SummaryList';
import type { TransactionReviewProps } from '@/ui/components/TransactionReviewActions';
import { Button } from '@/ui/primitives/Button';
import { Text } from '@/ui/primitives/Text';
import { Textarea } from '@/ui/primitives/Textarea';
import { colors, radius, space, stroke } from '@/ui/tokens';

export type TypedDataPreview = { title: string; fields: { name: string; value: string }[] };

export type SignMessageViewProps = {
  chain: WalletChain;
  address: string;
  shortAddress: string;
  network: string;
  message: string;
  typedData: TypedDataPreview | null;
  isReady: boolean;
  isReviewOpen: boolean;
  isSigning: boolean;
  review: TransactionReviewProps | null;
  onBack: () => void;
  onChangeMessage: (message: string) => void;
  onReview: () => void;
  onCloseReview: () => void;
  onSign: () => void;
};

function TypedDataFields({
  fields,
  onCard = false,
}: {
  fields: { name: string; value: string }[];
  onCard?: boolean;
}) {
  return (
    <View style={[styles.typedFields, onCard ? styles.typedFieldsOnCard : null]}>
      {fields.map((field) => (
        <View key={field.name} style={styles.typedField}>
          <View style={styles.typedName}>
            <Text role="caption" color="muted">
              {field.name}
            </Text>
          </View>
          <View style={styles.typedValue}>
            <Text role="code" selectable>
              {field.value}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function SignMessageView({
  chain,
  address,
  shortAddress,
  network,
  message,
  typedData,
  isReady,
  isReviewOpen,
  isSigning,
  review,
  onBack,
  onChangeMessage,
  onReview,
  onCloseReview,
  onSign,
}: SignMessageViewProps) {
  const isTypedData = typedData !== null;
  const canReview = isReady && (isTypedData || message.trim().length > 0);
  const progress =
    isSigning && !review
      ? {
          title: 'Signing with your Para wallet',
          subtitle: 'This takes a few seconds. Keep the app open.',
          context: `${shortAddress} · ${network}`,
          steps: [
            { label: isTypedData ? 'Order verified' : 'Message verified', state: 'done' as const },
            { label: 'Signing with your Para wallet', state: 'active' as const },
          ],
        }
      : null;

  return (
    <Screen
      testID="sign-message-screen"
      nav={{ onBack }}
      scroll
      dock={
        <Dock>
          <Button
            label="Review"
            onPress={onReview}
            size="lg"
            disabled={!canReview}
            testID="review-button"
          />
        </Dock>
      }>
      <Text role="title" accessibilityRole="header">
        {isTypedData ? 'Sign typed data' : 'Sign message'}
      </Text>
      <SigningAs chain={chain} address={address} />
      {typedData ? (
        <View style={styles.typedData}>
          <Text role="caption" color="muted">
            {typedData.title}
          </Text>
          <TypedDataFields fields={typedData.fields} />
        </View>
      ) : (
        <Textarea
          label="Message"
          value={message}
          onChangeText={onChangeMessage}
          hint="Signing proves you own this address. It never moves funds."
          disabled={isSigning}
          testID="message-input"
        />
      )}

      <SigningSheet
        review={review}
        progress={progress}
        visible={isReviewOpen}
        title={isTypedData ? 'Sign typed data' : 'Review signature'}
        progressTitle={isTypedData ? 'Signing order' : 'Signing message'}
        onClose={onCloseReview}
        busy={isSigning}
        testID="sign-review-sheet">
        <SummaryList
          accessibilityLabel="Signature details"
          rows={[
            { label: 'Wallet', value: shortAddress, role: 'code' },
            { label: 'Network', value: network },
            ...(typedData
              ? [
                  {
                    label: typedData.title,
                    stacked: true,
                    value: <TypedDataFields fields={typedData.fields} onCard />,
                  },
                ]
              : [
                  {
                    label: 'Message',
                    stacked: true,
                    value: <CodeBlock value={message} testID="review-message" />,
                  },
                ]),
          ]}
        />
        <View style={styles.sheetActions}>
          <Button
            label={isTypedData ? 'Sign order' : 'Sign message'}
            onPress={onSign}
            size="lg"
            disabled={!isReady}
            testID="sign-message-button"
          />
          <Button
            label="Cancel"
            onPress={onCloseReview}
            variant="link"
            disabled={isSigning}
            testID="cancel-button"
          />
        </View>
      </SigningSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  typedData: {
    gap: space.space2,
  },
  typedFields: {
    gap: space.space2,
    padding: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  typedFieldsOnCard: {
    backgroundColor: colors.background,
  },
  typedField: {
    flexDirection: 'row',
    gap: space.space4,
  },
  typedName: {
    width: space.space16,
  },
  typedValue: {
    flex: 1,
  },
  sheetActions: {
    gap: space.space2,
  },
});
