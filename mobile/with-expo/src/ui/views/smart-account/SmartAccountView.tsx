import { View } from 'react-native';
import { Screen } from '@/ui/components/Screen';
import { SigningSheet } from '@/ui/components/SigningSheet';
import { space } from '@/ui/tokens';
import { BatchReviewSheet } from '@/ui/views/smart-account/BatchReviewSheet';
import { SmartAccountSetup } from '@/ui/views/smart-account/SmartAccountSetup';
import { SmartAccountSummary } from '@/ui/views/smart-account/SmartAccountSummary';
import type { SmartAccountViewProps } from '@/ui/views/smart-account/types';
import { smartAccountProviderLabel } from '@/ui/views/smart-account/providerLabels';

export function SmartAccountView({
  onBack,
  accountType,
  onAccountTypeChange,
  providers,
  failure,
  ready,
}: SmartAccountViewProps) {
  const providerLabel = ready ? smartAccountProviderLabel(ready.account.provider) : '';
  const modeLabel = ready?.account.accountType === '7702' ? 'EIP-7702' : 'ERC-4337';
  const isSendingOne = ready?.sending === 'one';
  const transferProgress =
    ready && isSendingOne && !ready.review
      ? {
          title: 'Submitting transaction',
          subtitle: `Signing and sending through ${providerLabel}.`,
          context: `${modeLabel} · ${ready.account.network}`,
          steps: [
            { label: 'Signed by owner wallet', state: 'done' as const },
            { label: `Bundling through ${providerLabel}`, state: 'active' as const },
            { label: `Confirming on ${ready.account.network}`, state: 'next' as const },
          ],
        }
      : null;

  return (
    <Screen
      testID="smart-account-screen"
      body={{ gap: space.space5 }}
      nav={{
        onBack: ready?.sending ? undefined : onBack,
        title: ready ? 'Smart account' : undefined,
      }}
      scroll
      flush>
      <View>
        {ready ? (
          <SmartAccountSummary
            account={ready.account}
            sending={ready.sending}
            onSendOne={ready.onSendOne}
            onOpenBatch={ready.batch.onOpen}
          />
        ) : (
          <SmartAccountSetup
            accountType={accountType}
            onAccountTypeChange={onAccountTypeChange}
            providers={providers}
            failure={failure}
          />
        )}
      </View>
      {ready ? (
        <>
          <BatchReviewSheet
            batch={ready.batch}
            review={ready.sending === 'batch' ? ready.review : null}
            isSending={ready.sending === 'batch'}
            providerLabel={providerLabel}
            modeLabel={modeLabel}
            network={ready.account.network}
          />
          <SigningSheet
            review={isSendingOne ? ready.review : null}
            progress={transferProgress}
            visible={isSendingOne}
            title="Submitting transaction"
            progressTitle="Submitting transaction"
            reviewTitle="Security review"
            onClose={() => {}}
            busy={isSendingOne}
            testID="transfer-review-sheet">
            {null}
          </SigningSheet>
        </>
      ) : null}
    </Screen>
  );
}
