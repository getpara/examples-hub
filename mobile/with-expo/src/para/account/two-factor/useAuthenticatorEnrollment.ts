import { useState } from 'react';
import { useEnrollMfa, useVerifyMfa } from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';

export type AuthenticatorSetup = {
  uri: string;
  setupKey: string;
  backupCodes: string[];
};

export type CodeCheck = 'accepted' | 'rejected';

export type AuthenticatorEnrollment = {
  setup: AuthenticatorSetup | null;
  startSetup: () => Promise<boolean>;
  isStartingSetup: boolean;
  verifyCode: (code: string) => Promise<CodeCheck | null>;
  isVerifying: boolean;
  isEnrolled: boolean;
  error: string | null;
};

export function useAuthenticatorEnrollment(): AuthenticatorEnrollment {
  const { enrollMfaAsync, isPending: isStartingSetup } = useEnrollMfa();
  const { verifyMfaAsync, isPending: isVerifying } = useVerifyMfa();
  const [setup, setSetup] = useState<AuthenticatorSetup | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startSetup = async (): Promise<boolean> => {
    setError(null);
    try {
      const enrollment = await enrollMfaAsync({ method: 'totp' });
      if (enrollment.method !== 'totp') {
        setError(`Unexpected enrollment method: ${enrollment.method}`);
        return false;
      }
      const setupKey = new URL(enrollment.uri).searchParams.get('secret') ?? '';
      setSetup({ uri: enrollment.uri, setupKey, backupCodes: enrollment.backupCodes });
      return true;
    } catch (caught) {
      setError(errorMessage(caught));
      return false;
    }
  };

  const verifyCode = async (code: string): Promise<CodeCheck | null> => {
    setError(null);
    try {
      const result = await verifyMfaAsync({ method: 'totp', code });
      if (!result.ok) {
        return 'rejected';
      }
      setIsEnrolled(true);
      return 'accepted';
    } catch (caught) {
      setError(errorMessage(caught));
      return null;
    }
  };

  return { setup, startSetup, isStartingSetup, verifyCode, isVerifying, isEnrolled, error };
}
