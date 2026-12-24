import { useParaViemSendTransaction } from '@getpara/react-native-wallet/evm/viem';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useViemClient } from '@/para/wallets/evm/viem/useViemClient';
import { useEvmTransferFee } from '@/para/wallets/evm/useEvmTransferFee';
import { isEvmAddress } from '@/para/wallets/evm/address';
import { evmChain } from '@/para/networks';
import type { NativeSender } from '@/para/wallets/types';

export function useViemSendTransaction(wallet: ChainWallet): NativeSender {
  const viemClient = useViemClient(wallet.walletId);
  const fee = useEvmTransferFee();
  const { sendTransactionAsync } = useParaViemSendTransaction(viemClient);
  return {
    isReady: viemClient !== null,
    decimals: evmChain.nativeCurrency.decimals,
    fee,
    memo: null,
    isValidRecipient: isEvmAddress,
    send: async ({ to, amount }) => {
      const hash = await sendTransactionAsync({
        to: to.trim() as `0x${string}`,
        value: amount,
        chain: evmChain,
      });
      return { hash, confirmed: false };
    },
  };
}
