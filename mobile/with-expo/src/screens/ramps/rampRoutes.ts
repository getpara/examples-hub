import type { RampDirection } from '@/para/ramps/types';
import { firstParam, type RawRouteParams } from '@/screens/routeParams';

export type RampCheckoutParams = {
  assetImplementationId: string;
  amountUsd: string;
};

export type RampProviderParams = RampCheckoutParams & { provider: string };

export type RampPortalParams = RampProviderParams & { direction: RampDirection };

export function rampPortalHref(params: RampPortalParams) {
  return { pathname: '/ramps/portal' as const, params };
}

export function rampBankHref(params: RampCheckoutParams) {
  return { pathname: '/ramps/bank' as const, params };
}

export function rampBankWithdrawHref(params: RampCheckoutParams) {
  return { pathname: '/ramps/bank-withdraw' as const, params };
}

export function rampApplePayHref(params: RampCheckoutParams) {
  return { pathname: '/ramps/apple-pay' as const, params };
}

export function rampCardHref(params: RampProviderParams) {
  return { pathname: '/ramps/card' as const, params };
}

export function readCheckoutParams(raw: RawRouteParams): RampCheckoutParams {
  return {
    assetImplementationId: firstParam(raw.assetImplementationId),
    amountUsd: firstParam(raw.amountUsd),
  };
}

export function readProviderParams(raw: RawRouteParams): RampProviderParams {
  return { ...readCheckoutParams(raw), provider: firstParam(raw.provider) };
}

export function readPortalParams(raw: RawRouteParams): RampPortalParams {
  return {
    ...readProviderParams(raw),
    direction: firstParam(raw.direction) === 'sell' ? 'sell' : 'buy',
  };
}

export function isPortalCallbackRoute(raw: RawRouteParams): boolean {
  return (
    firstParam(raw.assetImplementationId) === '' &&
    (firstParam(raw.purchaseId) !== '' || firstParam(raw.status) !== '')
  );
}
