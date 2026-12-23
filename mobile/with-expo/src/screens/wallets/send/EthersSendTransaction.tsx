import { useEvmBalance } from '@/para/wallets/evm/useEvmBalance';
import { useEthersSendTransaction } from '@/para/wallets/evm/ethers/useEthersSendTransaction';
import { SendFlow, type SendProps } from '@/screens/wallets/send/SendFlow';

export function EthersSendTransaction(props: SendProps) {
  const sender = useEthersSendTransaction(props.wallet);
  const balance = useEvmBalance(props.wallet.address);
  return <SendFlow {...props} sender={sender} balance={balance} />;
}
