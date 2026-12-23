import { AuthMethod, useAccount } from '@getpara/react-native-wallet';

export type AccountIdentity = {
  isLoading: boolean;
  email: string | null;
  phone: string | null;
  loginMethod: string | null;
  hasPasskey: boolean;
};

export function useAccountIdentity(): AccountIdentity {
  const { isLoading, embedded } = useAccount();
  return {
    isLoading,
    email: embedded.email ?? null,
    phone: embedded.phone ?? null,
    loginMethod: embedded.loginMethod ?? null,
    hasPasskey: embedded.authMethods?.has(AuthMethod.PASSKEY) ?? false,
  };
}
