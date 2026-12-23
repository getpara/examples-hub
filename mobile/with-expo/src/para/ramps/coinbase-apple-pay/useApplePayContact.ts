import { useState } from 'react';
import { useAccount } from '@getpara/react-native-wallet';
import { useLinkLogin } from '@/para/account/linking/useLinkLogin';
import { toEmailIdentifier } from '@/para/auth/email';
import { toE164UsPhone } from '@/para/auth/phone';

export type ApplePayContactInput = { email: string; phoneDigits: string };

export type ApplePayContactProblem = 'invalid-email' | 'invalid-phone' | 'link-failed';

export type ApplePayContact = {
  email: string | null;
  phone: string | null;
  canLink: (input: ApplePayContactInput) => boolean;
  run: (input: ApplePayContactInput) => Promise<void>;
  isRunning: boolean;
  problem: ApplePayContactProblem | null;
  error: string | null;
};

export function useApplePayContact(): ApplePayContact {
  const { embedded } = useAccount();
  const linkLogin = useLinkLogin();
  const [linkedEmail, setLinkedEmail] = useState<string | null>(null);
  const [linkedPhone, setLinkedPhone] = useState<string | null>(null);
  const [problem, setProblem] = useState<ApplePayContactProblem | null>(null);
  const email = embedded.email ?? linkedEmail;
  const phone = embedded.phone ?? linkedPhone;

  const canLink = (input: ApplePayContactInput) =>
    (email !== null || toEmailIdentifier(input.email) !== null) &&
    (phone !== null || toE164UsPhone(input.phoneDigits) !== null);

  const run = async (input: ApplePayContactInput) => {
    setProblem(null);
    if (!phone) {
      const e164 = toE164UsPhone(input.phoneDigits);
      if (!e164) {
        setProblem('invalid-phone');
        return;
      }
      if ((await linkLogin.linkPhone(e164)) !== 'done') {
        setProblem('link-failed');
        return;
      }
      setLinkedPhone(e164);
    }
    if (!email) {
      const identifier = toEmailIdentifier(input.email);
      if (!identifier) {
        setProblem('invalid-email');
        return;
      }
      if ((await linkLogin.linkEmail(identifier)) !== 'done') {
        setProblem('link-failed');
        return;
      }
      setLinkedEmail(identifier);
    }
  };

  return {
    email,
    phone,
    canLink,
    run,
    isRunning: linkLogin.isLinking,
    problem,
    error: linkLogin.error,
  };
}
