import { isWalletChain, type WalletChain } from './chains';

const RESULT_OUTCOMES = ['signed', 'submitted', 'failed', 'reverted'] as const;

export type ResultOutcome = (typeof RESULT_OUTCOMES)[number];

const RESULT_ARTIFACT_KINDS = ['signature', 'transaction', 'order'] as const;

export type ResultArtifactKind = (typeof RESULT_ARTIFACT_KINDS)[number];

export type ResultParams = {
  outcome: ResultOutcome;
  chain: WalletChain;
  artifactKind: ResultArtifactKind;
  artifact: string;
  wallet: string;
  network: string;
  explorerUrl: string;
  confirmed: 'true' | 'false';
  errorMessage: string;
  retryPath: string;
};

export type ResultHref = { pathname: '/result'; params: ResultParams };

export type RawRouteParams = Record<string, string | string[] | undefined>;

export function resultHref(params: ResultParams): ResultHref {
  return { pathname: '/result', params };
}

function firstValue(raw: RawRouteParams, key: keyof ResultParams): string {
  const value = raw[key];
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}

function isOutcome(value: string): value is ResultOutcome {
  return RESULT_OUTCOMES.some((outcome) => outcome === value);
}

function isArtifactKind(value: string): value is ResultArtifactKind {
  return RESULT_ARTIFACT_KINDS.some((kind) => kind === value);
}

export function readResultParams(raw: RawRouteParams): ResultParams | null {
  const outcome = firstValue(raw, 'outcome');
  const chain = firstValue(raw, 'chain');
  const artifactKind = firstValue(raw, 'artifactKind');
  if (!isOutcome(outcome) || !isWalletChain(chain) || !isArtifactKind(artifactKind)) {
    return null;
  }
  return {
    outcome,
    chain,
    artifactKind,
    artifact: firstValue(raw, 'artifact'),
    wallet: firstValue(raw, 'wallet'),
    network: firstValue(raw, 'network'),
    explorerUrl: firstValue(raw, 'explorerUrl'),
    confirmed: firstValue(raw, 'confirmed') === 'true' ? 'true' : 'false',
    errorMessage: firstValue(raw, 'errorMessage'),
    retryPath: firstValue(raw, 'retryPath'),
  };
}
