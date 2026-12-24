export type LinkErrorCode =
  | 'FACTOR_CONFLICT'
  | 'FACTOR_IN_USE'
  | 'FACTOR_LAST_REMAINING'
  | 'CANCELLED';

export type LinkOutcome = 'done' | 'failed' | LinkErrorCode;

const GUARDED_REJECTIONS = ['FACTOR_CONFLICT', 'FACTOR_IN_USE', 'FACTOR_LAST_REMAINING'] as const;

const CANCELLED_MESSAGE = 'Account link cancelled';

export function linkErrorCode(message: string): LinkErrorCode | null {
  const guarded = GUARDED_REJECTIONS.find((code) => message.includes(code));
  if (guarded) {
    return guarded;
  }
  return message.includes(CANCELLED_MESSAGE) ? 'CANCELLED' : null;
}
