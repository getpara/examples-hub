import type { ComponentProps } from 'react';
import { OperationProgress, type OperationProgressProps } from '@/ui/components/OperationProgress';
import {
  TransactionReviewActions,
  type TransactionReviewProps,
} from '@/ui/components/TransactionReviewActions';
import { BottomSheet } from '@/ui/primitives/BottomSheet';

type SigningSheetProps = ComponentProps<typeof BottomSheet> & {
  review: TransactionReviewProps | null;
  progress?: Omit<OperationProgressProps, 'variant'> | null;
  reviewTitle?: string;
  progressTitle?: string;
};

export function SigningSheet({
  review,
  progress,
  reviewTitle = 'Security review',
  progressTitle,
  title,
  busy,
  children,
  ...props
}: SigningSheetProps) {
  const activeTitle = review ? reviewTitle : progress && progressTitle ? progressTitle : title;
  const isSheetBusy = Boolean(busy || progress || review);

  return (
    <BottomSheet {...props} title={activeTitle} busy={isSheetBusy}>
      {review ? (
        <TransactionReviewActions {...review} />
      ) : progress ? (
        <OperationProgress {...progress} variant="sheet" />
      ) : (
        children
      )}
    </BottomSheet>
  );
}
