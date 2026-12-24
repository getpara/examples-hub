import { ParaMobile } from '@getpara/react-native-wallet';
import { PARA_API_KEY, PARA_ENVIRONMENT, RELYING_PARTY_ID } from '@/para/config';
import { openTransactionReview } from '@/para/transactionReview';

export const para = new ParaMobile(PARA_ENVIRONMENT, PARA_API_KEY, RELYING_PARTY_ID, {
  disableWorkers: true,
  supportsAuthV2: true,
});

para.setTransactionReviewHandler(openTransactionReview);
