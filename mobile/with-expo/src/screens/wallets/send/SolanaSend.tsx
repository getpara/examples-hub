import { useSolanaBalance } from '@/para/wallets/solana/useSolanaBalance';
import { useSolanaSend } from '@/para/wallets/solana/useSolanaSend';
import { SendFlow, type SendProps } from '@/screens/wallets/send/SendFlow';

export function SolanaSend(props: SendProps) {
  const sender = useSolanaSend(props.wallet);
  const balance = useSolanaBalance(props.wallet.address);
  return <SendFlow {...props} sender={sender} balance={balance} />;
}
