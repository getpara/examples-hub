export type SmartAccountErrorCodeValue =
  | 'review-denied'
  | 'review-timed-out'
  | 'fee-too-low'
  | 'provider-error';

export function smartAccountErrorMessage(
  code: SmartAccountErrorCodeValue,
  step: 'setup' | 'send'
): string {
  if (code === 'review-denied') {
    return 'You declined the transaction review.';
  }
  if (code === 'review-timed-out') {
    return 'The transaction review timed out.';
  }
  if (code === 'fee-too-low') {
    return 'The priority fee was too low. Try again with a new fee estimate.';
  }
  return step === 'setup'
    ? 'The provider could not prepare this smart account.'
    : 'The provider could not confirm the transaction.';
}
