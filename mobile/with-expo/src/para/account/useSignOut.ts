import { useLogout } from '@getpara/react-native-wallet';
import { errorMessage } from '@/lib/errors';

export type SignOut = {
  signOut: () => Promise<boolean>;
  isSigningOut: boolean;
  error: string | null;
};

export function useSignOut(): SignOut {
  const { logoutAsync, isPending, error } = useLogout();

  const signOut = async (): Promise<boolean> => {
    try {
      await logoutAsync();
      return true;
    } catch {
      return false;
    }
  };

  return { signOut, isSigningOut: isPending, error: error ? errorMessage(error) : null };
}
