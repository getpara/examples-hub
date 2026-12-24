import { para } from '@/para/client';

const SIGN_IN_OAUTH_METHODS = ['GOOGLE', 'APPLE', 'DISCORD', 'TWITTER', 'FACEBOOK'] as const;

export type SignInOAuthMethod = (typeof SIGN_IN_OAUTH_METHODS)[number];

export function getEnabledOAuthMethods(): SignInOAuthMethod[] {
  const allowlist = para.config.authConfig?.oAuthMethods;
  if (!allowlist) {
    return [...SIGN_IN_OAUTH_METHODS];
  }
  return SIGN_IN_OAUTH_METHODS.filter((method) => allowlist.includes(method));
}
