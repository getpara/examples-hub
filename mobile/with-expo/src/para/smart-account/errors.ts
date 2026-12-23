import { errorMessage } from '@/lib/errors';

export type SmartAccountErrorCode =
  | 'review-denied'
  | 'review-timed-out'
  | 'fee-too-low'
  | 'provider-error';

export function smartAccountErrorCode(
  error: Parameters<typeof errorMessage>[0]
): SmartAccountErrorCode {
  const message = errorMessage(error);
  if (/transaction review has been denied by the user/i.test(message)) {
    return 'review-denied';
  }
  if (/transaction review has timed out/i.test(message)) {
    return 'review-timed-out';
  }
  if (/maxPriorityFeePerGas must be at least/i.test(message)) {
    return 'fee-too-low';
  }
  return 'provider-error';
}
