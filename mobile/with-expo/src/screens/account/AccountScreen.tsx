import { useState } from 'react';
import { useNavigation, useRouter } from 'expo-router';
import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { PARA_ENVIRONMENT_KEY } from '@/para/config';
import { useAccountIdentity } from '@/para/account/useAccountIdentity';
import { useLinkedLogins } from '@/para/account/linking/useLinkedLogins';
import { useSignOut } from '@/para/account/useSignOut';
import { PARA_SDK_PACKAGE, paraSdkVersion } from '@/para/account/sdkVersion';
import { useSignInFlow } from '@/para/auth/SignInFlowProvider';
import { AccountView } from '@/ui/views/account/AccountView';
import { formatPhone } from '@/lib/format';

export function AccountScreen() {
  const router = useRouter();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const identity = useAccountIdentity();
  const linkedLogins = useLinkedLogins();
  const { signOut, isSigningOut, error } = useSignOut();
  const { reset } = useSignInFlow();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);

  const logOut = async () => {
    const signedOut = await signOut();
    if (!signedOut) {
      return;
    }
    reset();
    setIsLogoutOpen(false);
    navigation.reset({ index: 0, routes: [{ name: 'index' }] });
  };

  return (
    <AccountView
      identifier={identity.email ?? (identity.phone ? formatPhone(identity.phone) : null)}
      loginMethod={identity.loginMethod}
      hasPasskey={identity.hasPasskey}
      linkedLogins={linkedLogins.logins.map((login) => ({
        type: login.type,
        provider: login.provider ?? null,
      }))}
      isLoadingLinkedLogins={linkedLogins.isLoading}
      environment={PARA_ENVIRONMENT_KEY}
      sdkVersion={`${PARA_SDK_PACKAGE} ${paraSdkVersion}`}
      isLogoutOpen={isLogoutOpen}
      isSigningOut={isSigningOut}
      logoutError={error}
      onBack={() => router.back()}
      onLinkedAccounts={() => router.push('/account/linked')}
      onTwoFactor={() => router.push('/account/two-factor')}
      onLogout={() => setIsLogoutOpen(true)}
      onConfirmLogout={() => {
        void logOut();
      }}
      onCloseLogout={() => setIsLogoutOpen(false)}
    />
  );
}
