import { useState } from 'react';
import {
  KYC_SHARE_CONSENT_VERSION,
  getKycShareConsentText,
  isKycShareProvider,
  useShareKyc as useParaShareKyc,
} from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';

export type ShareKycOutcome = 'shared' | 'email_required' | 'failed';

export type ShareKycProblem = 'email_required' | 'failed';

export type ShareKyc = {
  run: (provider: string, email?: string) => Promise<ShareKycOutcome>;
  consentText: (provider: string) => string | null;
  needsEmail: boolean;
  isRunning: boolean;
  problem: ShareKycProblem | null;
  error: string | null;
};

export function useShareKyc(): ShareKyc {
  const { shareKycAsync, isPending } = useParaShareKyc();
  const [needsEmail, setNeedsEmail] = useState(false);
  const [problem, setProblem] = useState<ShareKycProblem | null>(null);
  const [error, setError] = useState<string | null>(null);

  return {
    run: async (provider, email) => {
      if (!isKycShareProvider(provider)) {
        setProblem('failed');
        return 'failed';
      }
      setProblem(null);
      setError(null);
      const trimmedEmail = email?.trim();
      try {
        const result = await shareKycAsync({
          provider,
          consentVersion: KYC_SHARE_CONSENT_VERSION,
          consentSurface: 'PARTNER_UI',
          ...(trimmedEmail ? { email: trimmedEmail } : {}),
        });
        if (result.status === 'shared') {
          setNeedsEmail(false);
          return 'shared';
        }
        if (result.status === 'email_required') {
          setNeedsEmail(true);
          setProblem('email_required');
          return 'email_required';
        }
        setProblem('failed');
        return 'failed';
      } catch (err) {
        setError(errorMessage(err));
        return 'failed';
      }
    },
    consentText: (provider) =>
      isKycShareProvider(provider) ? getKycShareConsentText({ provider }) : null,
    needsEmail,
    isRunning: isPending,
    problem,
    error,
  };
}
