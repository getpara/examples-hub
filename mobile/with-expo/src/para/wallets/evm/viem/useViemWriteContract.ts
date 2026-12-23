import { useParaViemWriteContract } from '@getpara/react-native-wallet/evm/viem';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useViemClient } from '@/para/wallets/evm/viem/useViemClient';
import { DEMO_CONTRACT_CALL, demoContractArgs, demoContractPreview } from '@/para/wallets/evm/demo';
import { evmChain } from '@/para/networks';
import type { TransactionSigner } from '@/para/wallets/types';

export function useViemWriteContract(wallet: ChainWallet): TransactionSigner {
  const viemClient = useViemClient(wallet.walletId);
  const { writeContractAsync } = useParaViemWriteContract(viemClient);
  return {
    isReady: viemClient !== null,
    preview: demoContractPreview(wallet.address),
    previewError: null,
    sign: async () => {
      const hash = await writeContractAsync({
        address: DEMO_CONTRACT_CALL.address,
        abi: DEMO_CONTRACT_CALL.abi,
        functionName: DEMO_CONTRACT_CALL.functionName,
        args: demoContractArgs(wallet.address),
        chain: evmChain,
      });
      return { kind: 'transaction', value: hash, confirmed: false };
    },
  };
}
