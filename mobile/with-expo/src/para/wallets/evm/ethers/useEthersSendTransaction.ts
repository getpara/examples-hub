import { useParaEthersSendTransaction } from '@getpara/react-native-wallet/evm/ethers';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useEthersSigner } from '@/para/wallets/evm/ethers/useEthersSigner';
import { useEvmTransferFee } from '@/para/wallets/evm/useEvmTransferFee';
import { isEvmAddress } from '@/para/wallets/evm/address';
import { evmChain } from '@/para/networks';
import type { NativeSender } from '@/para/wallets/types';

export function useEthersSendTransaction(wallet: ChainWallet): NativeSender {
  const signer = useEthersSigner(wallet.walletId);
  const fee = useEvmTransferFee();
  const { sendTransactionAsync } = useParaEthersSendTransaction(signer);
  return {
    isReady: signer !== null,
    decimals: evmChain.nativeCurrency.decimals,
    fee,
    memo: null,
    isValidRecipient: isEvmAddress,
    send: async ({ to, amount }) => {
      const receipt = await sendTransactionAsync({ to: to.trim(), value: amount });
      return { hash: receipt.hash, confirmed: receipt.status === 1 };
    },
  };
}
