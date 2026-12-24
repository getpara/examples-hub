import { StyleSheet, View } from 'react-native';
import { Disclosure } from '@/ui/components/Disclosure';
import { Dock } from '@/ui/components/Dock';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space } from '@/ui/tokens';

export type SecureMethod = 'passkey' | 'password' | 'pin';

export type SecureAccountState =
  | { name: 'choose'; methods: SecureMethod[] }
  | { name: 'passkey-pending'; methods: SecureMethod[] }
  | { name: 'passkey-login' }
  | {
      name: 'passkey-failed';
      ceremony: 'create' | 'login';
      code: string | null;
      message: string;
      fallback: 'password' | 'pin' | null;
    };

export type SecureAccountViewProps = {
  state: SecureAccountState;
  onBack: () => void;
  onPasskey: () => void;
  onPortalMethod: (method: 'password' | 'pin') => void;
  onRetryPasskey: () => void;
  onBackToSignIn: () => void;
};

type MethodRow = {
  title: string;
  subtitle: string;
  icon: IconName;
};

const METHOD_ROWS: Record<SecureMethod, MethodRow> = {
  passkey: { title: 'Passkey', subtitle: 'Face ID or Android biometrics', icon: 'para-passkey' },
  password: { title: 'Password', subtitle: 'Opens Para Portal in system browser', icon: 'key' },
  pin: { title: 'PIN', subtitle: 'Opens Para Portal in system browser', icon: 'dots-three' },
};

function MethodList({
  methods,
  isPasskeyPending,
  onPasskey,
  onPortalMethod,
}: {
  methods: SecureMethod[];
  isPasskeyPending: boolean;
  onPasskey: () => void;
  onPortalMethod: (method: 'password' | 'pin') => void;
}) {
  return (
    <View style={styles.inset} accessibilityRole="radiogroup" accessibilityLabel="Security method">
      {methods.map((method, index) => {
        const row = METHOD_ROWS[method];
        const group = rowGroup(index, methods.length);
        if (method === 'passkey') {
          return (
            <PressableRow
              key={method}
              title={row.title}
              subtitle={isPasskeyPending ? 'Waiting for the device prompt' : row.subtitle}
              leading={row.icon}
              trailing="Native"
              trailingTone="emphasis"
              trailingIcon="caret-right"
              group={group}
              busy={isPasskeyPending}
              onPress={onPasskey}
              testID="method-passkey"
            />
          );
        }
        return (
          <PressableRow
            key={method}
            title={row.title}
            subtitle={row.subtitle}
            leading={row.icon}
            trailingIcon="arrow-square-out"
            group={group}
            muted={isPasskeyPending}
            onPress={() => onPortalMethod(method)}
            testID={`method-${method}`}
          />
        );
      })}
    </View>
  );
}

export function SecureAccountView({
  state,
  onBack,
  onPasskey,
  onPortalMethod,
  onRetryPasskey,
  onBackToSignIn,
}: SecureAccountViewProps) {
  if (state.name === 'passkey-login') {
    return (
      <Screen testID="secure-account-screen" nav={{ onBack }}>
        <OperationProgress
          variant="screen"
          title="Welcome back"
          subtitle="Confirm with the passkey on this device to finish signing in."
          context="Waiting for your device"
        />
      </Screen>
    );
  }

  if (state.name === 'passkey-failed') {
    const detailText = state.code ? `${state.code}: ${state.message}` : state.message;
    return (
      <Screen
        testID="secure-account-screen"
        nav={{ onBack }}
        dock={
          <Dock>
            <Button
              label="Try passkey again"
              size="lg"
              icon="fingerprint-simple"
              onPress={onRetryPasskey}
              testID="retry-passkey-button"
            />
            {state.fallback ? (
              <Button
                label="Use password or PIN"
                variant="secondary"
                size="lg"
                onPress={() => {
                  if (state.fallback) {
                    onPortalMethod(state.fallback);
                  }
                }}
                testID="use-password-button"
              />
            ) : null}
            <Button
              label="Back to sign in"
              variant="link"
              onPress={onBackToSignIn}
              testID="back-to-sign-in-button"
            />
          </Dock>
        }>
        <View style={styles.stage}>
          <FailureState
            variant="security"
            status="Passkey cancelled"
            title="Passkey didn't finish"
            message="You closed the prompt, or your device couldn't confirm it. You aren't signed in yet."
            detail={
              detailText ? (
                <Disclosure title="Error details">
                  <Text role="code" color="muted" selectable>
                    {detailText}
                  </Text>
                </Disclosure>
              ) : undefined
            }
            testID="passkey-failed-alert"
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen testID="secure-account-screen" nav={{ onBack }} scroll flush>
      <View style={styles.inset}>
        <View style={styles.heading}>
          <View style={styles.brandTile}>
            <Icon name="para-lock" size={size.iconMd} color="onPrimary" />
          </View>
          <View style={styles.title}>
            <Text role="title" accessibilityRole="header">
              Secure your wallet
            </Text>
          </View>
          <Text role="body" color="muted">
            Choose how you&apos;ll confirm it&apos;s you each time you sign in. You can add another
            method later.
          </Text>
        </View>
      </View>
      <MethodList
        methods={state.methods}
        isPasskeyPending={state.name === 'passkey-pending'}
        onPasskey={onPasskey}
        onPortalMethod={onPortalMethod}
      />
      {state.name === 'passkey-pending' ? (
        <View style={styles.inset}>
          <InlineAlert
            tone="info"
            title="Confirm with your device"
            message="Your phone asks for Face ID, Touch ID, or Android biometrics to create a passkey for this app."
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    justifyContent: 'center',
  },
  inset: {
    paddingHorizontal: space.gutter,
  },
  heading: {
    gap: space.space3,
  },
  title: {
    marginTop: space.space2,
  },
  brandTile: {
    width: size.controlMd,
    height: size.controlMd,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.accent,
  },
});
