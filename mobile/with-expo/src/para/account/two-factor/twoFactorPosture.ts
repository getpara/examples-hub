import { para } from '@/para/client';

export type LoginTwoFactorPosture = 'disabled' | 'optional' | 'required';

export function getTwoFactorPosture(): LoginTwoFactorPosture | null {
  return para.partnerRecord?.loginTwoFactor ?? null;
}
