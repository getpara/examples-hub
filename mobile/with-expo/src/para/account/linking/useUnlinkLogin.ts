import { openAuthSessionAsync } from 'expo-web-browser';
import { para } from '@/para/client';
import { APP_SCHEME } from '@/para/config';
import type { LinkOutcome } from '@/para/account/linking/linkError';
import { useLoginChange } from '@/para/account/linking/useLoginChange';

export type UnlinkLogin = {
  unlink: (factorId: string) => Promise<LinkOutcome>;
  isUnlinking: boolean;
  error: string | null;
  clearError: () => void;
};

export function useUnlinkLogin(): UnlinkLogin {
  const { run, isRunning, error, clearError } = useLoginChange();

  return {
    unlink: (factorId) =>
      run(async () => {
        await para.unlinkAuthFactor({
          factorId,
          appScheme: APP_SCHEME,
          onLinkUrl: (url) =>
            openAuthSessionAsync(url, APP_SCHEME, { preferEphemeralSession: true }),
        });
      }),
    isUnlinking: isRunning,
    error,
    clearError,
  };
}
