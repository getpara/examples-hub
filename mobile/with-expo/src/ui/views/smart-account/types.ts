import type { TransactionReviewProps } from '@/ui/components/TransactionReviewActions';
import type { SmartAccountProviderValue } from '@/ui/views/smart-account/providerLabels';

export type AccountType = '4337' | '7702';

export type SmartAccountSending = 'one' | 'batch' | null;

export type SmartAccountProviderRow = {
  id: SmartAccountProviderValue;
  network: string | null;
  state: 'idle' | 'preparing' | 'error';
  onPress: () => void;
};

export type SmartAccountFailure = {
  provider: SmartAccountProviderValue;
  reason: 'no-wallet' | 'no-account' | 'error';
  message: string | null;
  envNames: readonly string[];
  onRetry: () => void;
};

export type SmartAccountDetails = {
  accountType: AccountType;
  address: string;
  ownerAddress: string;
  delegatedTo: string | null;
  provider: SmartAccountProviderValue;
  network: string;
  balance: string | null;
  isBalanceLoading: boolean;
  onCopyAddress: () => void;
  onOpenExplorer?: () => void;
};

export type SmartAccountBatchCall = { kind: 'transfer' | 'wrap'; to: string; amount: string };

export type SmartAccountBatch = {
  calls: SmartAccountBatchCall[];
  visible: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSend: () => void;
};

export type SmartAccountReady = {
  account: SmartAccountDetails;
  sending: SmartAccountSending;
  review: TransactionReviewProps | null;
  onSendOne: () => void;
  batch: SmartAccountBatch;
};

export type SmartAccountViewProps = {
  onBack: () => void;
  accountType: AccountType;
  onAccountTypeChange: (accountType: AccountType) => void;
  providers: SmartAccountProviderRow[];
  failure: SmartAccountFailure | null;
  ready: SmartAccountReady | null;
};
