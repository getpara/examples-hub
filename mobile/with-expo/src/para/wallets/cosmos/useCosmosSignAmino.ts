import { useQuery } from '@tanstack/react-query';
import { makeSignDoc } from '@cosmjs/amino';
import { cosmosNetwork } from '@/para/networks';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useCosmosAminoSigner } from '@/para/wallets/cosmos/useCosmosAminoSigner';
import { COSMOS_FEE, COSMOS_MEMO, getCosmosClient } from '@/para/wallets/cosmos/client';
import { DEMO_UATOM, demoTransferPreview } from '@/para/wallets/cosmos/demo';
import type { TransactionSigner } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

async function buildAminoSignDoc(address: string) {
  const client = await getCosmosClient();
  const account = await client.getAccount(address);
  const accountNumber = account?.accountNumber ?? 0;
  const sequence = account?.sequence ?? 0;
  const message = {
    type: 'cosmos-sdk/MsgSend',
    value: {
      from_address: address,
      to_address: address,
      amount: [{ denom: cosmosNetwork.denom, amount: DEMO_UATOM.toString() }],
    },
  };
  return makeSignDoc(
    [message],
    COSMOS_FEE,
    cosmosNetwork.chainId,
    COSMOS_MEMO,
    accountNumber,
    sequence
  );
}

export function useCosmosSignAmino(wallet: ChainWallet): TransactionSigner {
  const signer = useCosmosAminoSigner(wallet.walletId);
  const { data: signDoc, error } = useQuery({
    queryKey: ['cosmos-amino-draft', wallet.walletId],
    queryFn: () => buildAminoSignDoc(wallet.address),
    retry: false,
  });
  return {
    isReady: signer !== null && signDoc !== undefined,
    preview: signDoc
      ? demoTransferPreview('cosmos-sdk/MsgSend', wallet.address, {
          kind: 'stdsigndoc-json',
          value: JSON.stringify(signDoc),
        })
      : null,
    previewError: error ? errorMessage(error) : null,
    sign: async () => {
      if (!signer || !signDoc) {
        throw new Error('The demo transaction is not ready yet.');
      }
      const response = await signer.signAmino(wallet.address, signDoc);
      return { kind: 'signature', value: response.signature.signature, confirmed: true };
    },
  };
}
