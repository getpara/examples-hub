import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAccountIdentity } from '@/para/account/useAccountIdentity';
import { getTwoFactorPosture } from '@/para/account/two-factor/twoFactorPosture';
import { useAuthenticatorEnrollment } from '@/para/account/two-factor/useAuthenticatorEnrollment';
import { TwoFactorView, type TwoFactorStep } from '@/ui/views/account/TwoFactorView';

export function TwoFactorScreen() {
  const router = useRouter();
  const { hasPasskey } = useAccountIdentity();
  const posture = getTwoFactorPosture();
  const enrollment = useAuthenticatorEnrollment();
  const [step, setStep] = useState<TwoFactorStep>('overview');
  const [code, setCode] = useState('');
  const [isCodeRejected, setIsCodeRejected] = useState(false);

  const startSetup = async () => {
    if (await enrollment.startSetup()) {
      setStep('setup-key');
    }
  };

  const checkCode = async (submitted: string) => {
    if (enrollment.isVerifying) {
      return;
    }
    const check = await enrollment.verifyCode(submitted);
    if (check === 'accepted') {
      setStep('enabled');
    } else if (check === 'rejected') {
      setIsCodeRejected(true);
    }
  };

  return (
    <TwoFactorView
      step={step}
      isLoginTwoFactorOff={posture === 'disabled'}
      hasPasskey={hasPasskey}
      isEnrolled={enrollment.isEnrolled}
      setup={enrollment.setup}
      isStartingSetup={enrollment.isStartingSetup}
      code={code}
      isCodeRejected={isCodeRejected}
      isVerifying={enrollment.isVerifying}
      error={enrollment.error}
      onBack={() => (step === 'verify' ? setStep('setup-key') : router.back())}
      onStartSetup={() => {
        void startSetup();
      }}
      onContinueToVerify={() => setStep('verify')}
      onSkip={() => router.back()}
      onCodeChange={(value) => {
        setCode(value);
        setIsCodeRejected(false);
      }}
      onCodeComplete={(submitted) => {
        void checkCode(submitted);
      }}
      onDone={() => router.back()}
    />
  );
}
