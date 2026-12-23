import { useQuery } from '@tanstack/react-query';
import { encodeSecp256k1Pubkey } from '@cosmjs/amino';
import { encodePubkey, makeAuthInfoBytes, makeSignDoc, Registry } from '@cosmjs/proto-signing';
import { defaultRegistryTypes } from '@cosmjs/stargate';
import { cosmosNetwork } from '@/para/networks';
import type { ChainWallet } from '@/para/wallets/useChainWallet';
import { useCosmosProtoSigner } from '@/para/wallets/cosmos/useCosmosProtoSigner';
import { COSMOS_FEE, COSMOS_MEMO, getCosmosClient } from '@/para/wallets/cosmos/client';
import { DEMO_UATOM, demoTransferPreview } from '@/para/wallets/cosmos/demo';
import { buildCosmosTransfer } from '@/para/wallets/cosmos/transfer';
import type { TransactionSigner } from '@/para/wallets/types';
import { errorMessage } from '@/lib/errors';

const registry = new Registry(defaultRegistryTypes);

async function buildSignDoc(address: string, publicKey: Uint8Array) {
  const client = await getCosmosClient();
  const account = await client.getAccount(address);
  const accountNumber = account?.accountNumber ?? 0;
  const sequence = account?.sequence ?? 0;
  const bodyBytes = registry.encodeTxBody({
    messages: [buildCosmosTransfer(address, address, DEMO_UATOM)],
    memo: COSMOS_MEMO,
  });
  const authInfoBytes = makeAuthInfoBytes(
    [{ pubkey: encodePubkey(encodeSecp256k1Pubkey(publicKey)), sequence }],
    COSMOS_FEE.amount,
    Number(COSMOS_FEE.gas),
    undefined,
    undefined
  );
  return makeSignDoc(bodyBytes, authInfoBytes, cosmosNetwork.chainId, accountNumber);
}

export function useCosmosSignDirect(wallet: ChainWallet): TransactionSigner {
  const signer = useCosmosProtoSigner(wallet.walletId);
  const { data: signDoc, error } = useQuery({
    queryKey: ['cosmos-direct-draft', wallet.walletId],
    queryFn: () => {
      if (!signer) {
        throw new Error('The Cosmos signer is not ready yet.');
      }
      return buildSignDoc(wallet.address, signer.publicKey);
    },
    enabled: signer !== null,
    retry: false,
  });
  return {
    isReady: signer !== null && signDoc !== undefined,
    preview: signDoc
      ? demoTransferPreview('/cosmos.bank.v1beta1.MsgSend', wallet.address, {
          kind: 'signdoc-body-base64',
          value: Buffer.from(signDoc.bodyBytes).toString('base64'),
        })
      : null,
    previewError: error ? errorMessage(error) : null,
    sign: async () => {
      if (!signer || !signDoc) {
        throw new Error('The demo transaction is not ready yet.');
      }
      const response = await signer.signDirect(wallet.address, signDoc);
      return { kind: 'signature', value: response.signature.signature, confirmed: true };
    },
  };
}
