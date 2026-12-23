import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';
import { groupAddress } from '@/lib/format';
import { CodeBlock } from '@/ui/components/CodeBlock';
import { Dock } from '@/ui/components/Dock';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { Screen } from '@/ui/components/Screen';
import { SuccessState } from '@/ui/components/SuccessState';
import { SummaryList } from '@/ui/components/SummaryList';
import { Icon } from '@/ui/icons/Icon';
import { Badge } from '@/ui/primitives/Badge';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { OtpInput } from '@/ui/primitives/OtpInput';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, shadow, size, space, stroke } from '@/ui/tokens';

export type TwoFactorStep = 'overview' | 'setup-key' | 'verify' | 'enabled';

export type TwoFactorSetup = { uri: string; setupKey: string; backupCodes: string[] };

export type TwoFactorViewProps = {
  step: TwoFactorStep;
  isLoginTwoFactorOff: boolean;
  hasPasskey: boolean;
  isEnrolled: boolean;
  setup: TwoFactorSetup | null;
  isStartingSetup: boolean;
  code: string;
  isCodeRejected: boolean;
  isVerifying: boolean;
  error: string | null;
  onBack: () => void;
  onStartSetup: () => void;
  onContinueToVerify: () => void;
  onSkip: () => void;
  onCodeChange: (value: string) => void;
  onCodeComplete: (code: string) => void;
  onDone: () => void;
};

const QR_SIZE = 160;
const COPIED_RESET_MS = 1500;

const POINTS = [
  'A passkey that protects your wallet on this device is your second factor. It uses Face ID, Touch ID, or Android biometrics.',
  'Password and PIN accounts set up an authenticator app.',
  'Para Portal runs the second-factor check at sign-in automatically.',
];

const ENABLED_FACTS = [
  { label: 'Method', value: 'Authenticator app' },
  { label: 'Asked at', value: 'Sign-in via Para Portal' },
  { label: 'Passkeys', value: 'Satisfy login 2FA' },
];

function Heading({ title, lede }: { title: string; lede: string }) {
  return (
    <View style={styles.heading}>
      <Text role="title" accessibilityRole="header">
        {title}
      </Text>
      <Text role="body" color="muted">
        {lede}
      </Text>
    </View>
  );
}

function Overview({
  hasPasskey,
  isEnrolled,
  isLoginTwoFactorOff,
}: Pick<TwoFactorViewProps, 'hasPasskey' | 'isEnrolled' | 'isLoginTwoFactorOff'>) {
  return (
    <>
      <Heading
        title="Two-factor authentication"
        lede="A second factor protects sign-in after the first step."
      />
      {isLoginTwoFactorOff ? (
        <InlineAlert
          tone="info"
          title="Login 2FA is off for this project"
          message="Turn on Login 2FA in the Developer Portal to set up an authenticator app."
        />
      ) : null}
      <View style={styles.status}>
        <View style={styles.statusHead}>
          <View style={styles.tile}>
            <Icon name="device-mobile" size={size.iconSm} />
          </View>
          <View style={styles.statusText}>
            <Text role="label">Authenticator app</Text>
            <Text role="caption" color="muted">
              {hasPasskey ? 'Passkey covers 2FA now' : 'Adds a 6-digit code at sign-in'}
            </Text>
          </View>
          <Badge
            label={isEnrolled ? 'Enrolled' : 'Not enrolled'}
            variant={isEnrolled ? 'success' : 'outline'}
            testID="enrollment-badge"
          />
        </View>
        <View style={styles.points}>
          {POINTS.map((point) => (
            <View key={point} style={styles.point}>
              <View style={styles.bullet} />
              <View style={styles.pointText}>
                <Text role="caption" color="muted">
                  {point}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </>
  );
}

function SetupKey({ setup }: { setup: TwoFactorSetup }) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) {
      return;
    }
    const timer = setTimeout(() => setIsCopied(false), COPIED_RESET_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copySetupKey = () => {
    void Clipboard.setStringAsync(setup.setupKey).then(() => setIsCopied(true));
  };

  return (
    <>
      <Heading
        title="Add to your authenticator"
        lede="Scan the QR code, or enter the setup key by hand."
      />
      <View style={styles.qrWrap}>
        <View
          style={styles.qrCard}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Authenticator setup QR code">
          <QRCode
            value={setup.uri}
            size={QR_SIZE}
            color={colors.foreground}
            backgroundColor={colors.background}
          />
        </View>
      </View>
      <View style={styles.keyRow}>
        <View style={styles.keyText}>
          <Text role="caption" color="muted">
            Setup key
          </Text>
          <Text role="data" selectable>
            {groupAddress(setup.setupKey).join(' ')}
          </Text>
        </View>
        <Button
          label={isCopied ? 'Copied' : 'Copy setup key'}
          variant="ghost"
          size="icon"
          icon={isCopied ? 'check' : 'copy'}
          onPress={copySetupKey}
          testID="copy-setup-key-button"
        />
      </View>
    </>
  );
}

function VerifyCode({
  code,
  isCodeRejected,
  isVerifying,
  onCodeChange,
  onCodeComplete,
}: Pick<
  TwoFactorViewProps,
  'code' | 'isCodeRejected' | 'isVerifying' | 'onCodeChange' | 'onCodeComplete'
>) {
  if (isVerifying) {
    return (
      <OperationProgress
        variant="screen"
        title="Checking your code"
        subtitle="Confirming your authenticator app with Para to enable 2FA."
        context="Authenticator app (TOTP)"
      />
    );
  }

  return (
    <>
      <Heading
        title="Confirm your authenticator"
        lede="Para checks one code before it turns on 2FA."
      />
      <View style={styles.stack}>
        <OtpInput
          value={code}
          onChangeText={onCodeChange}
          onComplete={onCodeComplete}
          invalid={isCodeRejected}
          testID="otp-input"
        />
        {isCodeRejected ? (
          <View style={styles.line} accessibilityRole="alert">
            <Icon name="warning" size={size.iconSm} color="destructive" />
            <View style={styles.lineText}>
              <Text role="caption" color="destructive">
                That code didn&apos;t match. Check your authenticator app and try again.
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.line}>
            <Text role="caption" color="muted">
              Enter the 6-digit code from your authenticator app.
            </Text>
          </View>
        )}
      </View>
    </>
  );
}

function Enabled({ backupCodes }: { backupCodes: string[] }) {
  return (
    <>
      <SuccessState
        variant="complete"
        size="compact"
        status="Enabled"
        title="2FA is on"
        message="Your authenticator app is now your second factor at sign-in."
      />
      {backupCodes.length > 0 ? (
        <CodeBlock
          title="Backup codes"
          value={backupCodes.join('\n')}
          copyLabel="Copy backup codes"
          testID="backup-codes"
        />
      ) : null}
      <SummaryList accessibilityLabel="Two-factor summary" rows={ENABLED_FACTS} />
    </>
  );
}

function StepDock({
  step,
  isLoginTwoFactorOff,
  isStartingSetup,
  onStartSetup,
  onContinueToVerify,
  onSkip,
  onDone,
}: Pick<
  TwoFactorViewProps,
  | 'step'
  | 'isLoginTwoFactorOff'
  | 'isStartingSetup'
  | 'onStartSetup'
  | 'onContinueToVerify'
  | 'onSkip'
  | 'onDone'
>) {
  if (step === 'overview') {
    return (
      <Dock>
        <Button
          label="Set up authenticator app"
          size="lg"
          loading={isStartingSetup}
          loadingLabel="Preparing setup key"
          disabled={isLoginTwoFactorOff}
          onPress={onStartSetup}
          testID="setup-authenticator-button"
        />
      </Dock>
    );
  }
  if (step === 'setup-key') {
    return (
      <Dock>
        <Button
          label="Continue to verify"
          size="lg"
          onPress={onContinueToVerify}
          testID="continue-to-verify-button"
        />
        <Button label="Skip" variant="link" onPress={onSkip} testID="skip-button" />
      </Dock>
    );
  }
  if (step === 'enabled') {
    return (
      <Dock>
        <Button label="Done" size="lg" onPress={onDone} testID="done-button" />
      </Dock>
    );
  }
  return null;
}

export function TwoFactorView(props: TwoFactorViewProps) {
  const { step, setup, error, isVerifying, onBack } = props;
  const isVerifyStep = step === 'verify';
  const isVerifyingScreen = isVerifyStep && isVerifying;

  return (
    <Screen
      testID="two-factor-screen"
      nav={{ title: 'Two-factor auth', onBack }}
      scroll={!isVerifyingScreen}
      dock={isVerifyStep ? undefined : <StepDock {...props} />}>
      <View style={[styles.body, isVerifyingScreen ? styles.fill : null]}>
        {step === 'overview' ? <Overview {...props} /> : null}
        {step === 'setup-key' && setup ? <SetupKey setup={setup} /> : null}
        {isVerifyStep ? <VerifyCode {...props} /> : null}
        {step === 'enabled' ? <Enabled backupCodes={setup?.backupCodes ?? []} /> : null}
        {error ? (
          <InlineAlert
            tone="destructive"
            title="Two-factor setup didn't finish"
            message={error}
            testID="two-factor-error"
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: space.space5,
  },
  fill: {
    flex: 1,
  },
  heading: {
    gap: space.space3,
  },
  stack: {
    gap: space.space4,
  },
  status: {
    gap: space.space4,
    padding: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  statusHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
  },
  tile: {
    width: size.mark,
    height: size.mark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  statusText: {
    flex: 1,
    gap: space.space1,
  },
  points: {
    gap: space.space2,
    paddingTop: space.space4,
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
  },
  point: {
    flexDirection: 'row',
    gap: space.space2,
  },
  bullet: {
    width: space.space1,
    height: space.space1,
    marginTop: space.space2,
    borderRadius: radius.full,
    backgroundColor: colors.foreground,
  },
  pointText: {
    flex: 1,
  },
  qrWrap: {
    alignItems: 'center',
  },
  qrCard: {
    padding: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    boxShadow: shadow.sm,
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space3,
    paddingLeft: space.space4,
    paddingRight: space.space2,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  keyText: {
    flex: 1,
    gap: space.space1,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    minHeight: size.controlMd,
  },
  lineText: {
    flex: 1,
  },
});
