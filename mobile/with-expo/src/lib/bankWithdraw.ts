export type BankWithdrawRail = 'fednow_credit' | 'same_day_ach_credit' | 'ach_credit' | 'wire';

export type BankAccountHolderType = 'individual' | 'business';

export type BankAccountType = 'checking' | 'savings';

export type BankWithdrawPhase =
  | 'loading'
  | 'banks'
  | 'direct-form'
  | 'review'
  | 'sending'
  | 'processing'
  | 'completed'
  | 'failed';

export type BankWithdrawBankOption = {
  id: string;
  label: string;
  accountType: string | null;
  supportsFedNow: boolean;
};

export type BankWithdrawReconnectOption = {
  id: string;
  label: string;
};

export type BankWithdrawRailOption = {
  rail: BankWithdrawRail;
  isAvailable: boolean;
  unavailableReason: 'AMOUNT_OVER_FEDNOW_LIMIT' | null;
};

export type BankWithdrawResumeItem = {
  orderId: string;
  amountUsd: string;
  bankLabel: string;
  statusLabel: string;
};

export type BankWithdrawTrackerStepState = 'done' | 'active' | 'todo' | 'failed';

export type BankWithdrawPaymentReference = {
  label: string;
  value: string;
};

export type BankWithdrawTrackerStep = {
  label: string;
  detail: string;
  state: BankWithdrawTrackerStepState;
  references: BankWithdrawPaymentReference[];
};

export type BankAddressKind = 'bankAddress' | 'beneficiaryAddress';

export type BankAddressValues = {
  streetLine1: string;
  streetLine2: string;
  city: string;
  state: string;
  zip: string;
};

export type BankAddressErrors = Partial<Record<keyof BankAddressValues, string>>;

export type DirectBankFormValues = {
  accountHolderName: string;
  accountHolderType: BankAccountHolderType;
  accountType: BankAccountType;
  bankName: string;
  routingNumber: string;
  accountNumber: string;
  rails: BankWithdrawRail[];
  dateOfBirth: string;
  bankAddress: BankAddressValues;
  beneficiaryAddress: BankAddressValues;
};

export type DirectBankFormErrors = {
  accountHolderName?: string;
  bankName?: string;
  routingNumber?: string;
  accountNumber?: string;
  dateOfBirth?: string;
  rails?: string;
  bankAddress?: BankAddressErrors;
  beneficiaryAddress?: BankAddressErrors;
};

export type BankWithdrawSigningReview = {
  hasError: boolean;
  onReopen: () => void;
  onStop: () => void;
};
