import { StyleSheet, View } from 'react-native';
import { Dock } from '@/ui/components/Dock';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { Icon } from '@/ui/icons/Icon';
import { Button } from '@/ui/primitives/Button';
import { Text } from '@/ui/primitives/Text';
import { size, space } from '@/ui/tokens';

export type ContinueInBrowserViewProps =
  | { status: 'waiting' | 'cancelled'; onOpenPortal: () => void; onCancel: () => void }
  | { status: 'finishing' }
  | { status: 'preparing-wallets' };

function SessionFooter() {
  return (
    <View style={styles.footer}>
      <Icon name="lock-simple" size={size.iconSm} color="muted" />
      <Text role="caption" color="muted">
        Encrypted session · Secured by Para
      </Text>
    </View>
  );
}

export function ContinueInBrowserView(props: ContinueInBrowserViewProps) {
  if (props.status === 'finishing' || props.status === 'preparing-wallets') {
    const isPreparingWallets = props.status === 'preparing-wallets';
    return (
      <Screen testID="continue-in-browser-screen" nav={{}} dock={<SessionFooter />}>
        <OperationProgress
          variant="screen"
          title={isPreparingWallets ? 'Preparing your wallets' : 'Finishing sign-in'}
          subtitle={
            isPreparingWallets
              ? 'Setting up your embedded wallets across all supported chains.'
              : 'Securing your session and getting your wallets ready.'
          }
          context={isPreparingWallets ? '5 chains' : 'Para Portal · Verified'}
          steps={[
            { label: 'Verified in Para Portal', state: 'done' },
            {
              label: isPreparingWallets ? 'Sign-in confirmed' : 'Confirming your sign-in',
              state: isPreparingWallets ? 'done' : 'active',
            },
            {
              label: 'Preparing your wallets',
              state: isPreparingWallets ? 'active' : 'next',
            },
          ]}
          testID="sign-in-progress"
        />
      </Screen>
    );
  }

  const { status, onOpenPortal, onCancel } = props;
  const isWaiting = status === 'waiting';

  return (
    <Screen
      testID="continue-in-browser-screen"
      nav={{ onBack: onCancel }}
      dock={
        <View style={styles.dockWrap}>
          <SessionFooter />
          <Dock>
            {isWaiting ? (
              <Button
                label="Open Para Portal"
                variant="secondary"
                size="lg"
                icon="arrow-square-out"
                onPress={onOpenPortal}
                testID="open-portal-button"
              />
            ) : (
              <Button
                label="Reopen Para Portal"
                size="lg"
                icon="arrow-square-out"
                onPress={onOpenPortal}
                testID="open-portal-button"
              />
            )}
            <Button
              label="Cancel and go back"
              variant="link"
              onPress={onCancel}
              testID="cancel-sign-in-button"
            />
          </Dock>
        </View>
      }>
      {isWaiting ? (
        <OperationProgress
          variant="screen"
          title="Finish in Para Portal"
          subtitle="Finish signing in with Para Portal in your browser. You return here when it is done."
          context="Waiting for Para Portal"
        />
      ) : (
        <View style={styles.stage}>
          <FailureState
            variant="portal"
            tone="warning"
            status="Paused"
            title="Sign-in isn't finished"
            message="The browser closed before Para Portal finished. Reopen it to pick up where you left off."
            testID="portal-closed-alert"
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    justifyContent: 'center',
  },
  dockWrap: {
    gap: space.space2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.space2,
    paddingHorizontal: space.gutter,
  },
});
