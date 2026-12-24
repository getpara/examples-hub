import { useState } from 'react';
import { useRouter } from 'expo-router';
import { toEmailIdentifier } from '@/para/auth/email';
import { toE164UsPhone } from '@/para/auth/phone';
import { getEnabledOAuthMethods } from '@/para/auth/enabledOAuthMethods';
import { useLinkedLogins, type LinkedLogin } from '@/para/account/linking/useLinkedLogins';
import { useLinkLogin } from '@/para/account/linking/useLinkLogin';
import { useUnlinkLogin } from '@/para/account/linking/useUnlinkLogin';
import type { LinkOutcome } from '@/para/account/linking/linkError';
import {
  LinkedAccountsView,
  type LinkedAccountsPanel,
  type LinkedLoginRow,
  type LinkMode,
} from '@/ui/views/account/LinkedAccountsView';

function toRow(login: LinkedLogin): LinkedLoginRow {
  return {
    id: login.id,
    type: login.type,
    provider: login.provider ?? null,
    identifier: login.displayName ?? login.identifier,
    chainType: login.chainType ?? null,
    isCurrentSession: login.isCurrentSessionFactor,
    canUnlink: login.isUnlinkable,
  };
}

export function LinkedAccountsScreen() {
  const router = useRouter();
  const linkedLogins = useLinkedLogins();
  const linkLogin = useLinkLogin();
  const unlinkLogin = useUnlinkLogin();
  const oauthMethods = getEnabledOAuthMethods();
  const [panel, setPanel] = useState<LinkedAccountsPanel>('list');
  const [mode, setMode] = useState<LinkMode>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);
  const [unlinkTarget, setUnlinkTarget] = useState<LinkedLoginRow | null>(null);

  const showOutcome = (outcome: LinkOutcome) => {
    if (outcome === 'done') {
      setPanel('list');
      setEmail('');
      setPhone('');
    } else if (outcome === 'FACTOR_CONFLICT') {
      setPanel('error');
    }
  };

  const linkIdentifier = async () => {
    if (mode === 'email') {
      const address = toEmailIdentifier(email);
      if (!address) {
        setIsInvalid(true);
        return;
      }
      showOutcome(await linkLogin.linkEmail(address));
      return;
    }
    const e164 = toE164UsPhone(phone);
    if (!e164) {
      setIsInvalid(true);
      return;
    }
    showOutcome(await linkLogin.linkPhone(e164));
  };

  const confirmUnlink = async () => {
    if (!unlinkTarget) {
      return;
    }
    await unlinkLogin.unlink(unlinkTarget.id);
    setUnlinkTarget(null);
  };

  const openPanel = (next: LinkedAccountsPanel) => {
    linkLogin.clearError();
    unlinkLogin.clearError();
    setIsInvalid(false);
    setPanel(next);
  };

  return (
    <LinkedAccountsView
      panel={panel}
      logins={linkedLogins.logins.map(toRow)}
      isLoading={linkedLogins.isLoading}
      loadError={linkedLogins.error}
      listError={unlinkLogin.error}
      linkError={panel === 'add' ? linkLogin.error : null}
      conflictMessage={linkLogin.error}
      mode={mode}
      email={email}
      phone={phone}
      isInvalid={isInvalid}
      isLinking={linkLogin.isLinking}
      oauthProviders={oauthMethods}
      unlinkTarget={unlinkTarget}
      isUnlinking={unlinkLogin.isUnlinking}
      onBack={() => (panel === 'list' ? router.back() : openPanel('list'))}
      onReload={linkedLogins.reload}
      onLinkAnother={() => openPanel('add')}
      onModeChange={(next) => {
        setMode(next);
        setIsInvalid(false);
      }}
      onEmailChange={(value) => {
        setEmail(value);
        setIsInvalid(false);
      }}
      onPhoneChange={(value) => {
        setPhone(value);
        setIsInvalid(false);
      }}
      onContinue={() => {
        void linkIdentifier();
      }}
      onLinkOAuth={(provider) => {
        void linkLogin.linkOAuth(provider).then(showOutcome);
      }}
      onUnlink={setUnlinkTarget}
      onConfirmUnlink={() => {
        void confirmUnlink();
      }}
      onCloseUnlink={() => setUnlinkTarget(null)}
      onTryAnother={() => openPanel('add')}
      onBackToList={() => openPanel('list')}
    />
  );
}
