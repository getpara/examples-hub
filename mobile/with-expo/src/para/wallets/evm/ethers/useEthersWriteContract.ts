import { useParaEthersWriteContract } from '@getpara/react-native-wallet/evm/ethers';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useEthersSigner } from '@/para/wallets/evm/ethers/useEthersSigner';
import { DEMO_CONTRACT_CALL, demoContractArgs, demoContractPreview } from '@/para/wallets/evm/demo';
import type { TransactionSigner } from '@/para/wallets/types';

function readReceiptHash(receipt: object | null): string {
  if (receipt && 'hash' in receipt && typeof receipt.hash === 'string') {
    return receipt.hash;
  }
  throw new Error('The contract call returned no transaction hash.');
}

export function useEthersWriteContract(wallet: ChainWallet): TransactionSigner {
  const signer = useEthersSigner(wallet.walletId);
  const { writeContractAsync } = useParaEthersWriteContract(signer);
  return {
    isReady: signer !== null,
    preview: demoContractPreview(wallet.address),
    previewError: null,
    sign: async () => {
      const receipt: object | null = await writeContractAsync({
        address: DEMO_CONTRACT_CALL.address,
        abi: [...DEMO_CONTRACT_CALL.abi],
        functionName: DEMO_CONTRACT_CALL.functionName,
        args: [...demoContractArgs(wallet.address)],
      });
      return { kind: 'transaction', value: readReceiptHash(receipt), confirmed: true };
    },
  };
}
