import { CHAINS, type WalletChain } from '@/lib/chains';
import { errorMessage } from '@/lib/errors';
import type { ResultArtifactKind, ResultParams } from '@/lib/result';

export type FlowContext = {
  chain: WalletChain;
  wallet: string;
  network: string;
  retryPath: string;
};

function baseParams(context: FlowContext) {
  return {
    chain: context.chain,
    wallet: context.wallet,
    network: context.network,
    retryPath: context.retryPath,
  };
}

export function signedResult(context: FlowContext, signature: string): ResultParams {
  return {
    ...baseParams(context),
    outcome: 'signed',
    artifactKind: 'signature',
    artifact: signature,
    explorerUrl: '',
    confirmed: 'true',
    errorMessage: '',
  };
}

export function submittedResult(
  context: FlowContext,
  hash: string,
  confirmed: boolean,
  artifactKind: ResultArtifactKind = 'transaction',
  explorerUrl: string = CHAINS[context.chain].explorerTxUrl(hash)
): ResultParams {
  return {
    ...baseParams(context),
    outcome: 'submitted',
    artifactKind,
    artifact: hash,
    explorerUrl,
    confirmed: confirmed ? 'true' : 'false',
    errorMessage: '',
  };
}

export function revertedResult(
  context: FlowContext,
  hash: string,
  explorerUrl: string
): ResultParams {
  return {
    ...baseParams(context),
    outcome: 'reverted',
    artifactKind: 'transaction',
    artifact: hash,
    explorerUrl,
    confirmed: 'true',
    errorMessage: 'The transaction reverted on chain.',
  };
}

export function failedResult(
  context: FlowContext,
  error: Parameters<typeof errorMessage>[0],
  artifactKind: ResultArtifactKind
): ResultParams {
  return {
    ...baseParams(context),
    outcome: 'failed',
    artifactKind,
    artifact: '',
    explorerUrl: '',
    confirmed: 'true',
    errorMessage: errorMessage(error),
  };
}
