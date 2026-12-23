import { StyleSheet, View } from 'react-native';
import { shortAddress } from '@/lib/format';
import { Dock } from '@/ui/components/Dock';
import { FailureState } from '@/ui/components/FailureState';
import { OperationProgress } from '@/ui/components/OperationProgress';
import { RuleDivider } from '@/ui/components/RuleDivider';
import { Screen } from '@/ui/components/Screen';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Text } from '@/ui/primitives/Text';
import { size, space } from '@/ui/tokens';
import {
  chainMark,
  loginTitle,
  oauthProviderLabel,
  providerMark,
} from '@/ui/views/account/loginLabels';

export type LinkedAccountsPanel = 'list' | 'add' | 'error';

export type LinkMode = 'email' | 'phone';

export type LinkOAuthProvider = 'GOOGLE' | 'APPLE' | 'DISCORD' | 'TWITTER' | 'FACEBOOK';

export type LinkedLoginRow = {
  id: string;
  type: string;
  provider: string | null;
  identifier: string;
  chainType: string | null;
  isCurrentSession: boolean;
  canUnlink: boolean;
};

export type LinkedAccountsViewProps = {
  panel: LinkedAccountsPanel;
  logins: LinkedLoginRow[];
  isLoading: boolean;
  loadError: string | null;
  listError: string | null;
  linkError: string | null;
  conflictMessage: string | null;
  mode: LinkMode;
  email: string;
  phone: string;
  isInvalid: boolean;
  isLinking: boolean;
  oauthProviders: LinkOAuthProvider[];
  unlinkTarget: LinkedLoginRow | null;
  isUnlinking: boolean;
  onBack: () => void;
  onReload: () => void;
  onLinkAnother: () => void;
  onModeChange: (mode: LinkMode) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onContinue: () => void;
  onLinkOAuth: (provider: LinkOAuthProvider) => void;
  onUnlink: (login: LinkedLoginRow) => void;
  onConfirmUnlink: () => void;
  onCloseUnlink: () => void;
  onTryAnother: () => void;
  onBackToList: () => void;
};

function loginIcon(login: LinkedLoginRow): IconName {
  if (login.type === 'EMAIL') {
    return 'envelope-simple';
  }
  if (login.type === 'PHONE') {
    return 'device-mobile';
  }
  if (login.type === 'EXTERNAL_WALLET') {
    return chainMark(login.chainType);
  }
  return providerMark(login.provider);
}

function loginDetail(login: LinkedLoginRow): string {
  const value =
    login.type === 'EXTERNAL_WALLET' ? shortAddress(login.identifier) : login.identifier;
  if (login.isCurrentSession) {
    return `${value} · Current session`;
  }
  if (login.type === 'EMAIL') {
    return `${value} · Email`;
  }
  if (login.type === 'PHONE') {
    return `${value} · SMS`;
  }
  if (login.type === 'EXTERNAL_WALLET') {
    return `${value} · ${login.chainType ?? 'Wallet'}`;
  }
  return `${value} · OAuth`;
}

function LoginList({
  logins,
  onUnlink,
}: {
  logins: LinkedLoginRow[];
  onUnlink: (login: LinkedLoginRow) => void;
}) {
  return (
    <View>
      {logins.map((login, index) => (
        <PressableRow
          key={login.id}
          title={loginTitle(login.type, login.provider)}
          subtitle={loginDetail(login)}
          subtitleStyle={login.type === 'EXTERNAL_WALLET' ? 'code' : 'default'}
          leading={loginIcon(login)}
          trailing={login.canUnlink ? 'Unlink' : 'In use'}
          trailingTone={login.canUnlink ? 'destructive' : 'muted'}
          group={rowGroup(index, logins.length)}
          muted={!login.canUnlink}
          onPress={login.canUnlink ? () => onUnlink(login) : undefined}
          testID={login.canUnlink ? `unlink-${login.id}` : `login-${login.id}`}
        />
      ))}
    </View>
  );
}

function ListPanel({
  logins,
  isLoading,
  loadError,
  listError,
  onReload,
  onUnlink,
}: Pick<
  LinkedAccountsViewProps,
  'logins' | 'isLoading' | 'loadError' | 'listError' | 'onReload' | 'onUnlink'
>) {
  return (
    <View style={styles.panel}>
      <View style={styles.heading}>
        <Text role="title" accessibilityRole="header">
          Linked accounts
        </Text>
        <Text role="body" color="muted">
          Add or remove sign-in methods. Your user ID and embedded wallets never change.
        </Text>
      </View>
      {listError ? (
        <InlineAlert tone="destructive" title="That login can't be removed" message={listError} />
      ) : null}
      {isLoading ? (
        <OperationProgress
          variant="sheet"
          title="Loading linked logins"
          subtitle="Fetching the sign-in methods attached to your account."
        />
      ) : null}
      {loadError ? (
        <View style={styles.stack}>
          <FailureState
            variant="security"
            size="compact"
            status="Unavailable"
            title="Logins didn't load"
            message={loadError}
          />
          <Button
            label="Try again"
            variant="secondary"
            onPress={onReload}
            testID="reload-logins-button"
          />
        </View>
      ) : null}
      {!isLoading && !loadError ? <LoginList logins={logins} onUnlink={onUnlink} /> : null}
      <View style={styles.tip}>
        <Icon name="info" size={size.iconSm} color="muted" />
        <View style={styles.tipText}>
          <Text role="caption" color="muted">
            To change your primary email: link the new one, sign out, sign in with the new email,
            then unlink the old one.
          </Text>
        </View>
      </View>
    </View>
  );
}

function AddPanel({
  mode,
  email,
  phone,
  isInvalid,
  isLinking,
  linkError,
  oauthProviders,
  onModeChange,
  onEmailChange,
  onPhoneChange,
  onContinue,
  onLinkOAuth,
}: Pick<
  LinkedAccountsViewProps,
  | 'mode'
  | 'email'
  | 'phone'
  | 'isInvalid'
  | 'isLinking'
  | 'linkError'
  | 'oauthProviders'
  | 'onModeChange'
  | 'onEmailChange'
  | 'onPhoneChange'
  | 'onContinue'
  | 'onLinkOAuth'
>) {
  const methodCount = oauthProviders.length + 1;
  return (
    <View style={styles.addPanel}>
      <Text role="title" accessibilityRole="header">
        Link a login
      </Text>
      <View style={styles.stack}>
        <SegmentedControl
          accessibilityLabel="Login to link"
          value={mode}
          onChange={onModeChange}
          disabled={isLinking}
          options={[
            { value: 'email', label: 'Email', icon: 'envelope-simple', testID: 'link-mode-email' },
            { value: 'phone', label: 'Phone', icon: 'device-mobile', testID: 'link-mode-phone' },
          ]}
        />
        {mode === 'email' ? (
          <Input
            label="Email to link"
            value={email}
            onChangeText={onEmailChange}
            placeholder="you@example.com"
            message={
              isInvalid
                ? 'Enter a full email address, like name@example.com.'
                : 'Para Portal verifies this email in the system browser.'
            }
            invalid={isInvalid}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            disabled={isLinking}
            testID="link-email-input"
          />
        ) : (
          <Input
            label="Phone number to link"
            value={phone}
            onChangeText={onPhoneChange}
            placeholder="(415) 555-0132"
            prefix="US +1"
            message={
              isInvalid
                ? 'Enter a 10-digit US phone number.'
                : 'Para Portal verifies this number in the system browser.'
            }
            invalid={isInvalid}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            disabled={isLinking}
            testID="link-phone-input"
          />
        )}
        {linkError ? (
          <InlineAlert tone="destructive" title="That login wasn't linked" message={linkError} />
        ) : null}
        <Button
          label="Continue to Para Portal"
          size="lg"
          icon="arrow-square-out"
          loading={isLinking}
          loadingLabel="Waiting for Para Portal"
          onPress={onContinue}
          testID="link-continue-button"
        />
      </View>
      <RuleDivider label="or link another provider" />
      <View>
        {oauthProviders.map((provider, index) => (
          <PressableRow
            key={provider}
            title={oauthProviderLabel(provider)}
            leading={providerMark(provider)}
            leadingSize="md"
            trailingIcon="arrow-square-out"
            group={rowGroup(index, methodCount)}
            compact
            muted={isLinking}
            onPress={() => onLinkOAuth(provider)}
            testID={`link-oauth-${provider.toLowerCase()}`}
          />
        ))}
        <PressableRow
          title="External wallet"
          subtitle="WalletConnect, then Para Portal"
          leading="ethereum"
          group={rowGroup(methodCount - 1, methodCount)}
          compact
          muted
          testID="link-external-wallet"
        />
      </View>
    </View>
  );
}

function ErrorPanel({ conflictMessage }: { conflictMessage: string | null }) {
  return (
    <View style={styles.center}>
      <FailureState
        variant="security"
        tone="warning"
        status="Already linked"
        title="That login can't be linked"
        message={
          conflictMessage
            ? `That login already belongs to another account. ${conflictMessage}`
            : 'That login already belongs to another account. Sign in with it separately, or link a different login.'
        }
        testID="link-conflict-alert"
      />
    </View>
  );
}

function PanelDock({
  panel,
  onLinkAnother,
  onTryAnother,
  onBackToList,
}: Pick<LinkedAccountsViewProps, 'panel' | 'onLinkAnother' | 'onTryAnother' | 'onBackToList'>) {
  if (panel === 'list') {
    return (
      <Dock>
        <Button
          label="Link another login"
          size="lg"
          icon="plus"
          onPress={onLinkAnother}
          testID="link-login-button"
        />
      </Dock>
    );
  }
  if (panel === 'error') {
    return (
      <Dock>
        <Button
          label="Try another login"
          size="lg"
          onPress={onTryAnother}
          testID="try-another-button"
        />
        <Button
          label="Back to linked accounts"
          variant="link"
          onPress={onBackToList}
          testID="back-to-list-button"
        />
      </Dock>
    );
  }
  return null;
}

export function LinkedAccountsView(props: LinkedAccountsViewProps) {
  const { panel, unlinkTarget, isUnlinking, onBack, onConfirmUnlink, onCloseUnlink } = props;
  const targetName = unlinkTarget ? loginTitle(unlinkTarget.type, unlinkTarget.provider) : '';

  return (
    <Screen
      testID="linked-accounts-screen"
      nav={{ title: 'Linked accounts', onBack }}
      scroll={panel !== 'error'}
      dock={
        panel === 'add' ? undefined : (
          <PanelDock
            panel={panel}
            onLinkAnother={props.onLinkAnother}
            onTryAnother={props.onTryAnother}
            onBackToList={props.onBackToList}
          />
        )
      }>
      {panel === 'list' ? <ListPanel {...props} /> : null}
      {panel === 'add' ? <AddPanel {...props} /> : null}
      {panel === 'error' ? <ErrorPanel conflictMessage={props.conflictMessage} /> : null}
      <BottomSheet
        visible={unlinkTarget !== null}
        title={`Remove ${targetName} login?`}
        onClose={onCloseUnlink}
        busy={isUnlinking}
        testID="unlink-sheet">
        <Text role="body" color="muted">
          {`You re-confirm your identity in Para Portal. Your wallets stay intact, and you can no longer sign in with ${targetName}.`}
        </Text>
        <View style={styles.sheetDock}>
          <Button
            label="Confirm in Para Portal"
            variant="destructive"
            size="lg"
            icon="arrow-square-out"
            loading={isUnlinking}
            onPress={onConfirmUnlink}
            testID="unlink-confirm-button"
          />
          <Button
            label="Cancel"
            variant="link"
            disabled={isUnlinking}
            onPress={onCloseUnlink}
            testID="unlink-cancel-button"
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: space.space5,
  },
  addPanel: {
    gap: space.space4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
  },
  heading: {
    gap: space.space3,
    alignItems: 'flex-start',
  },
  stack: {
    gap: space.space4,
  },
  tip: {
    flexDirection: 'row',
    gap: space.space2,
  },
  tipText: {
    flex: 1,
  },
  sheetDock: {
    gap: space.space2,
  },
});
