import { openAuthSessionAsync } from 'expo-web-browser';
import type { TOAuthMethod } from '@getpara/react-native-wallet';
import { para } from '@/para/client';
import { APP_SCHEME } from '@/para/config';
import type { LinkOutcome } from '@/para/account/linking/linkError';
import { useLoginChange } from '@/para/account/linking/useLoginChange';

export type LinkLogin = {
  linkEmail: (email: string) => Promise<LinkOutcome>;
  linkPhone: (phone: `+${number}`) => Promise<LinkOutcome>;
  linkOAuth: (provider: TOAuthMethod) => Promise<LinkOutcome>;
  isLinking: boolean;
  error: string | null;
  clearError: () => void;
};

export function useLinkLogin(): LinkLogin {
  const { run, isRunning, error, clearError } = useLoginChange();

  return {
    linkEmail: (email) =>
      run(async () => {
        await para.addAuthFactor({
          method: 'EMAIL',
          email,
          appScheme: APP_SCHEME,
          onLinkUrl: (url) =>
            openAuthSessionAsync(url, APP_SCHEME, { preferEphemeralSession: true }),
        });
      }),
    linkPhone: (phone) =>
      run(async () => {
        await para.addAuthFactor({
          method: 'PHONE',
          phone,
          appScheme: APP_SCHEME,
          onLinkUrl: (url) =>
            openAuthSessionAsync(url, APP_SCHEME, { preferEphemeralSession: true }),
        });
      }),
    linkOAuth: (provider) =>
      run(async () => {
        await para.addOAuthFactor({
          provider,
          appScheme: APP_SCHEME,
          onLinkUrl: (url) =>
            openAuthSessionAsync(url, APP_SCHEME, { preferEphemeralSession: true }),
        });
      }),
    isLinking: isRunning,
    error,
    clearError,
  };
}
