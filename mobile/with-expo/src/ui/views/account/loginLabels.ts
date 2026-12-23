import type { IconName } from '@/ui/icons/Icon';

const PROVIDER_LABELS: Record<string, string> = {
  GOOGLE: 'Google',
  APPLE: 'Apple',
  DISCORD: 'Discord',
  TWITTER: 'X',
  FACEBOOK: 'Facebook',
  FARCASTER: 'Farcaster',
  TELEGRAM: 'Telegram',
};

const PROVIDER_MARKS: Record<string, IconName> = {
  GOOGLE: 'google',
  APPLE: 'apple',
  DISCORD: 'discord',
  TWITTER: 'x-logo',
  FACEBOOK: 'facebook',
};

const CHAIN_MARKS: Record<string, IconName> = {
  EVM: 'ethereum',
  SOLANA: 'solana',
  COSMOS: 'cosmos',
  STELLAR: 'stellar',
  SUI: 'sui',
};

export function oauthProviderLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider;
}

export function providerMark(provider: string | null): IconName {
  return (provider ? PROVIDER_MARKS[provider] : undefined) ?? 'user-circle';
}

export function chainMark(chainType: string | null): IconName {
  return (chainType ? CHAIN_MARKS[chainType] : undefined) ?? 'ethereum';
}

export function loginTitle(type: string, provider: string | null): string {
  if (type === 'EMAIL') {
    return 'Email';
  }
  if (type === 'PHONE') {
    return 'Phone';
  }
  if (type === 'EXTERNAL_WALLET') {
    return 'External wallet';
  }
  if (type === 'OAUTH' && provider) {
    return oauthProviderLabel(provider);
  }
  return type;
}

export function loginSummaryWord(type: string, provider: string | null): string {
  if (type === 'EMAIL') {
    return 'email';
  }
  if (type === 'PHONE') {
    return 'phone';
  }
  if (type === 'EXTERNAL_WALLET') {
    return 'wallet';
  }
  return loginTitle(type, provider);
}

export function signInMethodLabel(loginMethod: string): string {
  if (loginMethod === 'EMAIL') {
    return 'email';
  }
  if (loginMethod === 'PHONE') {
    return 'phone';
  }
  if (loginMethod === 'EXTERNAL_WALLET') {
    return 'a wallet';
  }
  if (loginMethod === 'PASSKEY') {
    return 'a passkey';
  }
  return oauthProviderLabel(loginMethod);
}
