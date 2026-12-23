import { useState } from 'react';
import { useRouter } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { useSignInFlow } from '@/para/auth/SignInFlowProvider';
import { getEnabledOAuthMethods, type SignInOAuthMethod } from '@/para/auth/enabledOAuthMethods';
import { toEmailIdentifier } from '@/para/auth/email';
import { toE164UsPhone } from '@/para/auth/phone';
import { useSignInRoute } from '@/screens/auth/useSignInRoute';
import { SignInView, type IdentifierMode, type SignInProvider } from '@/ui/views/auth/SignInView';

const TERMS_URL = 'https://www.getpara.com/terms-of-service';

const PRIVACY_URL = 'https://www.getpara.com/privacy-policy';

const PROVIDER_IDS: Record<SignInOAuthMethod, SignInProvider> = {
  GOOGLE: 'google',
  APPLE: 'apple',
  DISCORD: 'discord',
  TWITTER: 'twitter',
  FACEBOOK: 'facebook',
};

export function SignInScreen() {
  const router = useRouter();
  const flow = useSignInFlow();
  const oauthMethods = getEnabledOAuthMethods();
  useSignInRoute('/sign-in');
  const [mode, setMode] = useState<IdentifierMode>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);
  const [isMoreOptionsOpen, setIsMoreOptionsOpen] = useState(false);

  const submit = () => {
    if (mode === 'email') {
      const address = toEmailIdentifier(email);
      if (!address) {
        setIsInvalid(true);
        return;
      }
      flow.startEmail(address);
    } else {
      const e164 = toE164UsPhone(phone);
      if (!e164) {
        setIsInvalid(true);
        return;
      }
      flow.startPhone(e164);
    }
    router.push('/continue');
  };

  const signInWith = (provider: SignInProvider) => {
    const method = oauthMethods.find((candidate) => PROVIDER_IDS[candidate] === provider);
    if (!method) {
      return;
    }
    setIsMoreOptionsOpen(false);
    flow.startOAuth(method);
    router.push('/continue');
  };

  return (
    <SignInView
      mode={mode}
      email={email}
      phone={phone}
      isInvalid={isInvalid}
      isSubmitting={flow.phase.name === 'portal'}
      errorMessage={flow.phase.name === 'failed' ? flow.phase.message : null}
      providers={oauthMethods.map((method) => PROVIDER_IDS[method])}
      isMoreOptionsOpen={isMoreOptionsOpen}
      onBack={() => router.back()}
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
      onSubmit={submit}
      onProvider={signInWith}
      onOpenMoreOptions={() => setIsMoreOptionsOpen(true)}
      onCloseMoreOptions={() => setIsMoreOptionsOpen(false)}
      onOpenTerms={() => void openBrowserAsync(TERMS_URL)}
      onOpenPrivacy={() => void openBrowserAsync(PRIVACY_URL)}
    />
  );
}
