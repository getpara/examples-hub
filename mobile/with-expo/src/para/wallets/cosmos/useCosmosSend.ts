import { useQuery } from '@tanstack/react-query';
import { useParaCosmjsSignAndBroadcast } from '@getpara/react-native-wallet/cosmos';
import { GasPrice, SigningStargateClient } from '@cosmjs/stargate';
import { cosmosNetwork } from '@/para/networks';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useCosmosProtoSigner } from '@/para/wallets/cosmos/useCosmosProtoSigner';
import { COSMOS_FEE, COSMOS_FEE_AMOUNT, COSMOS_MEMO } from '@/para/wallets/cosmos/client';
import { buildCosmosTransfer } from '@/para/wallets/cosmos/transfer';
import { isCosmosAddress } from '@/para/wallets/cosmos/address';
import type { NativeSender } from '@/para/wallets/types';

function readDeliveredHash(response: object | null): string {
  if (!response) {
    throw new Error('The broadcast returned no response.');
  }
  if ('code' in response && typeof response.code === 'number' && response.code !== 0) {
    const log = 'rawLog' in response && typeof response.rawLog === 'string' ? response.rawLog : '';
    throw new Error(`Broadcast failed with code ${response.code}. ${log}`.trim());
  }
  if ('transactionHash' in response && typeof response.transactionHash === 'string') {
    return response.transactionHash;
  }
  throw new Error('The broadcast returned no transaction hash.');
}

export function useCosmosSend(wallet: ChainWallet): NativeSender {
  const signer = useCosmosProtoSigner(wallet.walletId);
  const { data: client } = useQuery({
    queryKey: ['cosmos-signing-client', wallet.walletId],
    queryFn: () => {
      if (!signer) {
        throw new Error('The Cosmos signer is not ready yet.');
      }
      return SigningStargateClient.connectWithSigner(cosmosNetwork.rpcUrl, signer, {
        gasPrice: GasPrice.fromString(cosmosNetwork.gasPrice),
      });
    },
    enabled: signer !== null,
    staleTime: Infinity,
  });
  const { signAndBroadcastAsync } = useParaCosmjsSignAndBroadcast(signer, client);
  return {
    isReady: signer !== null && client !== undefined,
    decimals: cosmosNetwork.decimals,
    fee: COSMOS_FEE_AMOUNT,
    memo: { kind: 'fixed', value: COSMOS_MEMO },
    isValidRecipient: isCosmosAddress,
    send: async ({ to, amount }) => {
      const response = await signAndBroadcastAsync({
        messages: [buildCosmosTransfer(wallet.address, to.trim(), amount)],
        fee: COSMOS_FEE,
        memo: COSMOS_MEMO,
      });
      const delivered: object | null = typeof response === 'object' ? response : null;
      return { hash: readDeliveredHash(delivered), confirmed: true };
    },
  };
}
