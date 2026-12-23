import { useRouter } from 'expo-router';
import { PARA_ENVIRONMENT_KEY } from '@/para/config';
import { useAccountIdentity } from '@/para/account/useAccountIdentity';
import { useCreateChainWallet } from '@/para/wallets/useCreateChainWallet';
import { useWalletList } from '@/para/wallets/useWalletList';
import { formatPhone, initials, shortAddress } from '@/lib/format';
import { HomeView } from '@/ui/views/wallets/HomeView';

export function HomeScreen() {
  const router = useRouter();
  const identity = useAccountIdentity();
  const walletList = useWalletList();
  const createWallet = useCreateChainWallet();
  const accountLabel =
    identity.email ?? (identity.phone ? formatPhone(identity.phone) : null) ?? 'Para account';

  return (
    <HomeView
      initials={initials(accountLabel)}
      accountLabel={accountLabel}
      environment={PARA_ENVIRONMENT_KEY}
      isLoading={walletList.isLoading || identity.isLoading}
      isSignedIn={walletList.isSignedIn}
      rows={walletList.rows.map((row) => ({
        chain: row.chain,
        status: row.chain === createWallet.creatingChain ? 'creating' : row.status,
        shortAddress: row.wallet ? shortAddress(row.wallet.address) : null,
      }))}
      readyCount={walletList.rows.filter((row) => row.status === 'ready').length}
      createError={createWallet.error}
      onOpenAccount={() => router.push('/account')}
      onOpenWallet={(chain) =>
        router.push({ pathname: '/wallets/[type]', params: { type: chain } })
      }
      onCreateWallet={(chain) => {
        void createWallet.run(chain);
      }}
      onOpenSmartAccount={() => router.push('/wallets/smart-account')}
      onOpenRamps={() => router.push('/ramps')}
    />
  );
}
