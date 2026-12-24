import { Address, Asset, hash, nativeToScVal, xdr } from '@stellar/stellar-sdk';
import { stellarNetwork } from '@/para/networks';
import { stellarClient } from '@/para/wallets/stellar/client';
import { DEMO_AUTH_STROOPS } from '@/para/wallets/stellar/demo';

const AUTH_ENTRY_LEDGER_WINDOW = 100;

export const nativeAssetContractId = Asset.native().contractId(stellarNetwork.networkPassphrase);

async function latestLedger(): Promise<number> {
  const page = await stellarClient.ledgers().order('desc').limit(1).call();
  const [ledger] = page.records;
  if (!ledger) {
    throw new Error('Horizon returned no ledger.');
  }
  return ledger.sequence;
}

function randomNonce(): xdr.Int64 {
  return xdr.Int64.fromString(String(Math.floor(Math.random() * Number.MAX_SAFE_INTEGER)));
}

export async function buildTransferAuthPreimage(address: string) {
  const validUntilLedger = (await latestLedger()) + AUTH_ENTRY_LEDGER_WINDOW;
  const invocation = new xdr.SorobanAuthorizedInvocation({
    function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(
      new xdr.InvokeContractArgs({
        contractAddress: new Address(nativeAssetContractId).toScAddress(),
        functionName: 'transfer',
        args: [
          nativeToScVal(address, { type: 'address' }),
          nativeToScVal(address, { type: 'address' }),
          nativeToScVal(DEMO_AUTH_STROOPS, { type: 'i128' }),
        ],
      })
    ),
    subInvocations: [],
  });
  const preimage = xdr.HashIdPreimage.envelopeTypeSorobanAuthorization(
    new xdr.HashIdPreimageSorobanAuthorization({
      networkId: hash(Buffer.from(stellarNetwork.networkPassphrase)),
      nonce: randomNonce(),
      signatureExpirationLedger: validUntilLedger,
      invocation,
    })
  );
  return { preimageXdr: preimage.toXDR('base64'), validUntilLedger };
}
