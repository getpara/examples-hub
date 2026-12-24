import { StyleSheet, View } from 'react-native';
import { initials } from '@/lib/format';
import { Dock } from '@/ui/components/Dock';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { Screen } from '@/ui/components/Screen';
import { SummaryList } from '@/ui/components/SummaryList';
import { Avatar } from '@/ui/primitives/Avatar';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { PressableRow } from '@/ui/primitives/PressableRow';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';
import { loginSummaryWord, signInMethodLabel } from '@/ui/views/account/loginLabels';
import { environmentLabel, type EnvironmentKey } from '@/ui/views/environmentLabel';

export type AccountLinkedLogin = { type: string; provider: string | null };

export type AccountViewProps = {
  identifier: string | null;
  loginMethod: string | null;
  hasPasskey: boolean;
  linkedLogins: AccountLinkedLogin[];
  isLoadingLinkedLogins: boolean;
  environment: EnvironmentKey;
  sdkVersion: string;
  isLogoutOpen: boolean;
  isSigningOut: boolean;
  logoutError: string | null;
  onBack: () => void;
  onLinkedAccounts: () => void;
  onTwoFactor: () => void;
  onLogout: () => void;
  onConfirmLogout: () => void;
  onCloseLogout: () => void;
};

function identityMeta(loginMethod: string | null, hasPasskey: boolean): string {
  const parts: string[] = [];
  if (loginMethod) {
    parts.push(`Signed in with ${signInMethodLabel(loginMethod)}`);
  }
  if (hasPasskey) {
    parts.push('Passkey on this device');
  }
  return parts.join(' · ');
}

function linkedSummary(logins: AccountLinkedLogin[], isLoading: boolean): string {
  if (isLoading) {
    return 'Loading logins';
  }
  const words = Array.from(
    new Set(logins.map((login) => loginSummaryWord(login.type, login.provider)))
  );
  if (words.length === 0) {
    return 'No linked logins';
  }
  const summary = words.join(', ');
  return summary.charAt(0).toUpperCase() + summary.slice(1);
}

export function AccountView({
  identifier,
  loginMethod,
  hasPasskey,
  linkedLogins,
  isLoadingLinkedLogins,
  environment,
  sdkVersion,
  isLogoutOpen,
  isSigningOut,
  logoutError,
  onBack,
  onLinkedAccounts,
  onTwoFactor,
  onLogout,
  onConfirmLogout,
  onCloseLogout,
}: AccountViewProps) {
  const displayName = identifier ?? 'Para account';
  const meta = identityMeta(loginMethod, hasPasskey);

  return (
    <Screen
      testID="account-screen"
      nav={{ title: 'Account', onBack }}
      scroll
      flush
      dock={
        <Dock>
          <Button
            label="Log out"
            variant="outline"
            danger
            size="lg"
            icon="sign-out"
            onPress={onLogout}
            testID="logout-button"
          />
        </Dock>
      }>
      <View>
        <View style={styles.identity}>
          <Avatar initials={initials(displayName)} label={displayName} size="lg" />
          <View style={styles.who}>
            <Text role="heading" numberOfLines={1}>
              {displayName}
            </Text>
            {meta ? (
              <Text role="caption" color="muted">
                {meta}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.group}>
          <PressableRow
            title="Linked accounts"
            subtitle={linkedSummary(linkedLogins, isLoadingLinkedLogins)}
            leading="user-circle"
            trailingIcon="caret-right"
            onPress={onLinkedAccounts}
            testID="linked-accounts-row"
          />
        </View>

        <View style={styles.group}>
          <GroupHeading label="Security" />
          <PressableRow
            title="Passkey"
            subtitle="Face ID or Android biometrics"
            leading="para-passkey"
            trailing={hasPasskey ? 'Added' : 'Not added'}
            group="first"
            testID="passkey-row"
          />
          <PressableRow
            title="Two-factor authentication"
            subtitle="Authenticator app · Login 2FA"
            leading="lock-simple"
            trailingIcon="caret-right"
            group="last"
            onPress={onTwoFactor}
            testID="two-factor-row"
          />
        </View>

        <View style={styles.group}>
          <GroupHeading label="Developer" />
          <SummaryList
            accessibilityLabel="Developer details"
            rows={[
              { label: 'Environment', value: `${environmentLabel(environment)} · testnets only` },
              { label: 'SDK', value: sdkVersion, role: 'code' },
            ]}
          />
        </View>
      </View>

      <BottomSheet
        visible={isLogoutOpen}
        title="Log out of Para Example?"
        onClose={onCloseLogout}
        busy={isSigningOut}
        testID="logout-sheet">
        <Text role="body" color="muted">
          {identifier
            ? `Your wallets stay safe with Para. Sign in again with ${identifier} to get back to them.`
            : 'Your wallets stay safe with Para. Sign in again to get back to them.'}
        </Text>
        {logoutError ? (
          <InlineAlert tone="destructive" title="Log out didn't finish" message={logoutError} />
        ) : null}
        <View style={styles.sheetDock}>
          <Button
            label="Log out"
            variant="destructive"
            size="lg"
            loading={isSigningOut}
            onPress={onConfirmLogout}
            testID="logout-confirm-button"
          />
          <Button
            label="Stay signed in"
            variant="link"
            disabled={isSigningOut}
            onPress={onCloseLogout}
            testID="stay-signed-in-button"
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space4,
    paddingHorizontal: space.gutter,
    paddingBottom: space.space5,
  },
  who: {
    flex: 1,
    gap: space.space1,
  },
  group: {
    paddingHorizontal: space.gutter,
    paddingBottom: space.space4,
  },
  sheetDock: {
    gap: space.space2,
  },
});
