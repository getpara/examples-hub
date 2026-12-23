import { StyleSheet, View } from 'react-native';
import { CodeBlock } from '@/ui/components/CodeBlock';
import { Disclosure } from '@/ui/components/Disclosure';
import { Dock } from '@/ui/components/Dock';
import { FailureState } from '@/ui/components/FailureState';
import { Screen } from '@/ui/components/Screen';
import { SuccessState } from '@/ui/components/SuccessState';
import { SummaryList } from '@/ui/components/SummaryList';
import { Icon } from '@/ui/icons/Icon';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { LoadingMark } from '@/ui/primitives/LoadingMark';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke } from '@/ui/tokens';

export type ResultOutcomeView = 'signed' | 'submitted' | 'failed' | 'reverted';

export type ResultArtifactView = 'signature' | 'transaction' | 'order';

export type ConfirmationView = {
  status: 'waiting' | 'confirmed' | 'failed';
  error: string | null;
};

export type ResultViewProps = {
  outcome: ResultOutcomeView;
  artifactKind: ResultArtifactView;
  artifact: string;
  shortArtifact: string;
  wallet: string;
  network: string;
  confirmation: ConfirmationView;
  errorMessage: string;
  hasExplorer: boolean;
  canRetry: boolean;
  onClose: () => void;
  onDone: () => void;
  onOpenExplorer: () => void;
  onBackToWallet: () => void;
  onTryAgain: () => void;
};

const ARTIFACT_LABELS: Record<ResultArtifactView, string> = {
  signature: 'Signature',
  transaction: 'Transaction',
  order: 'Order',
};

const DENIED_LEDE =
  'The transaction review was denied before it completed. Nothing was signed and no funds moved.';

const FAILED_LEDE = "The request didn't complete. See the error details below.";

type StepState = 'done' | 'active' | 'failed';

function StepRow({ label, state, first }: { label: string; state: StepState; first?: boolean }) {
  const meta = state === 'done' ? 'DONE' : state === 'active' ? 'NOW' : 'FAILED';
  return (
    <View style={[styles.step, state === 'active' ? styles.stepActive : null]}>
      {first ? null : <View style={styles.stepDivider} />}
      {state === 'active' ? (
        <LoadingMark accessibilityLabel={label} />
      ) : state === 'done' ? (
        <View style={styles.stepDotDone}>
          <Icon name="check" size={12} color="onPrimary" />
        </View>
      ) : (
        <View style={styles.stepDotFailed}>
          <Icon name="warning" size={12} color="onDestructive" />
        </View>
      )}
      <View style={styles.stepLabel}>
        <Text
          role={state === 'active' ? 'label' : 'caption'}
          color={state === 'active' ? 'foreground' : 'muted'}>
          {label}
        </Text>
      </View>
      <Text
        role="monoLabel"
        color={state === 'done' ? 'success' : state === 'active' ? 'foreground' : 'destructive'}>
        {meta}
      </Text>
    </View>
  );
}

function orderConfirmationStep(network: string, confirmation: ConfirmationView) {
  if (confirmation.status === 'confirmed') {
    return { label: `Settled on ${network}`, state: 'done' as const };
  }
  if (confirmation.status === 'failed') {
    return { label: 'Not settled', state: 'failed' as const };
  }
  return { label: 'Waiting for settlement', state: 'active' as const };
}

function confirmationStep(
  network: string,
  confirmation: ConfirmationView,
  artifactKind: ResultArtifactView
) {
  if (artifactKind === 'order') {
    return orderConfirmationStep(network, confirmation);
  }
  if (confirmation.status === 'confirmed') {
    return { label: `Confirmed on ${network}`, state: 'done' as const };
  }
  if (confirmation.status === 'failed') {
    return { label: 'Not confirmed', state: 'failed' as const };
  }
  return { label: 'Waiting for confirmation', state: 'active' as const };
}

function resultHero(
  outcome: ResultOutcomeView,
  artifactKind: ResultArtifactView,
  network: string,
  confirmation: ConfirmationView,
  errorMessage: string
) {
  if (outcome === 'signed') {
    return {
      kind: 'success' as const,
      variant: 'complete' as const,
      status: 'Signed',
      title: 'Signature ready',
      message: `Your Para wallet signed this on ${network}.`,
    };
  }
  if (outcome === 'submitted') {
    if (artifactKind === 'order') {
      return confirmation.status === 'confirmed'
        ? {
            kind: 'success' as const,
            variant: 'complete' as const,
            status: 'Complete',
            title: 'Order complete',
            message: `Settled to your wallet on ${network}.`,
          }
        : {
            kind: 'success' as const,
            variant: 'submitted' as const,
            status: 'Submitted',
            title: 'Order submitted',
            message: `Processing and settling on ${network}.`,
          };
    }
    return {
      kind: 'success' as const,
      variant: 'submitted' as const,
      status: 'Submitted',
      title: 'Transaction submitted',
      message: `Broadcast to ${network} and confirming on chain.`,
    };
  }
  if (outcome === 'reverted') {
    return {
      kind: 'failure' as const,
      tone: 'destructive' as const,
      status: 'Reverted',
      title: 'Transaction reverted',
      message: 'The network rejected the transaction during execution.',
    };
  }
  const denied =
    /transaction review (?:has been |was )?denied|you declined the transaction review/i.test(
      errorMessage
    );
  if (artifactKind === 'transaction' && !denied) {
    return {
      kind: 'failure' as const,
      tone: 'warning' as const,
      status: 'Unconfirmed',
      title: 'Transaction not confirmed',
      message: 'Check your wallet activity before you try again.',
    };
  }
  return {
    kind: 'failure' as const,
    tone: 'destructive' as const,
    status: 'Not signed',
    title: "Signing didn't finish",
    message: denied ? DENIED_LEDE : FAILED_LEDE,
  };
}

export function ResultView({
  outcome,
  artifactKind,
  artifact,
  shortArtifact,
  wallet,
  network,
  confirmation,
  errorMessage,
  hasExplorer,
  canRetry,
  onClose,
  onDone,
  onOpenExplorer,
  onBackToWallet,
  onTryAgain,
}: ResultViewProps) {
  const isFailed = outcome === 'failed' || outcome === 'reverted';
  const hero = resultHero(outcome, artifactKind, network, confirmation, errorMessage);
  const step = confirmationStep(network, confirmation, artifactKind);
  const rows = [
    { label: 'Wallet', value: wallet, role: 'code' as const },
    { label: 'Network', value: network },
    ...(outcome === 'submitted'
      ? [{ label: ARTIFACT_LABELS[artifactKind], value: shortArtifact, role: 'code' as const }]
      : []),
  ];

  return (
    <Screen
      testID="result-screen"
      body={{ gap: space.space5, paddingBottom: 0 }}
      nav={{ right: { icon: 'x', label: 'Close', onPress: onClose, testID: 'close-button' } }}
      scroll
      dock={
        <Dock>
          {isFailed ? (
            <>
              {canRetry ? (
                <Button
                  label="Try again"
                  onPress={onTryAgain}
                  size="lg"
                  testID="try-again-button"
                />
              ) : null}
              <Button
                label="Back to wallet"
                onPress={onBackToWallet}
                variant="link"
                testID="back-to-wallet-button"
              />
            </>
          ) : (
            <>
              <Button label="Done" onPress={onDone} size="lg" testID="done-button" />
              {outcome === 'submitted' && hasExplorer ? (
                <Button
                  label="View on block explorer"
                  onPress={onOpenExplorer}
                  variant="secondary"
                  size="lg"
                  icon="arrow-square-out"
                  testID="explorer-link-button"
                />
              ) : null}
              {outcome === 'signed' ? (
                <Button
                  label="Back to wallet"
                  onPress={onBackToWallet}
                  variant="link"
                  testID="back-to-wallet-button"
                />
              ) : null}
            </>
          )}
        </Dock>
      }>
      <View style={styles.body}>
        {hero.kind === 'success' ? (
          <SuccessState
            variant={hero.variant}
            size="compact"
            status={hero.status}
            title={hero.title}
            message={hero.message}
          />
        ) : (
          <FailureState
            variant="transaction"
            size="compact"
            tone={hero.tone}
            status={hero.status}
            title={hero.title}
            message={hero.message}
            detail={
              errorMessage ? (
                <Disclosure title="Error details" defaultOpen>
                  <Text role="code" color="muted" selectable>
                    {errorMessage}
                  </Text>
                </Disclosure>
              ) : undefined
            }
          />
        )}
        {outcome === 'signed' ? (
          <CodeBlock
            variant="panel"
            title={ARTIFACT_LABELS[artifactKind]}
            value={artifact}
            copyLabel="Copy"
            testID="result-artifact"
          />
        ) : null}
        {outcome === 'submitted' ? (
          <View style={styles.steps} testID="result-artifact" accessibilityLabel={artifact}>
            {artifactKind === 'order' ? (
              <>
                <StepRow label="Order created" state="done" first />
                <StepRow label="Returned from provider checkout" state="done" />
                <StepRow label={step.label} state={step.state} />
              </>
            ) : (
              <>
                <StepRow label="Signed by your Para wallet" state="done" first />
                <StepRow label={`Submitted to ${network}`} state="done" />
                <StepRow label={step.label} state={step.state} />
              </>
            )}
          </View>
        ) : null}
        {confirmation.error ? (
          <InlineAlert
            tone="destructive"
            title="Couldn't confirm the transaction"
            message={confirmation.error}
          />
        ) : null}
        <SummaryList accessibilityLabel="Result details" rows={rows} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: space.space5,
  },
  steps: {
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
  },
  stepActive: {
    backgroundColor: colors.background,
  },
  stepDivider: {
    position: 'absolute',
    top: 0,
    right: space.space4,
    left: space.space4,
    height: stroke.width,
    backgroundColor: colors.border,
  },
  stepDotDone: {
    width: size.iconMd,
    height: size.iconMd,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.success,
  },
  stepDotFailed: {
    width: size.iconMd,
    height: size.iconMd,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.destructive,
  },
  stepLabel: {
    flex: 1,
  },
});
