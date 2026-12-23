export type EvmLibrary = 'viem' | 'ethers';

export type MessageKind = 'message' | 'typed-data';

export type SignTransactionMode =
  | 'evm'
  | 'evm-contract'
  | 'solana'
  | 'cosmos-direct'
  | 'cosmos-amino'
  | 'stellar'
  | 'stellar-auth-entry'
  | 'sui';

export type WalletAction =
  | 'sign-message'
  | 'sign-typed-data'
  | 'sign-transaction'
  | 'send'
  | 'call-contract'
  | 'sign-amino'
  | 'sign-auth-entry';

export type TokenAmount = { units: bigint; decimals: number; symbol: string };

export type PreviewValue =
  | { kind: 'text'; text: string }
  | { kind: 'address'; address: string }
  | { kind: 'amount'; amount: TokenAmount }
  | { kind: 'count'; count: bigint; unit: string }
  | { kind: 'time'; date: Date };

export type PreviewKey =
  | 'instruction'
  | 'operation'
  | 'message'
  | 'command'
  | 'contract'
  | 'function'
  | 'arguments'
  | 'to'
  | 'recipient'
  | 'destination'
  | 'value'
  | 'amount'
  | 'max-fee'
  | 'fee'
  | 'gas'
  | 'gas-budget'
  | 'fee-payer'
  | 'nonce'
  | 'memo'
  | 'valid-until-ledger';

export type PreviewField = { name: string; value: PreviewValue };

export type PreviewFact = { key: PreviewKey; value: PreviewValue | null; fields: PreviewField[] };

export type RawKind =
  | 'serialized-transaction'
  | 'calldata'
  | 'message-base64'
  | 'transaction-bytes-base64'
  | 'envelope-xdr'
  | 'auth-entry-xdr'
  | 'signdoc-body-base64'
  | 'stdsigndoc-json';

export type TransactionPreview = { facts: PreviewFact[]; raw: { kind: RawKind; value: string } };

export type TypedDataPreview = { domainName: string; primaryType: string; fields: PreviewField[] };

export type MessageSigner = {
  isReady: boolean;
  typedData: TypedDataPreview | null;
  sign: (message: string) => Promise<string>;
};

export type SignedTransaction = {
  kind: 'signature' | 'transaction';
  value: string;
  confirmed: boolean;
};

export type TransactionSigner = {
  isReady: boolean;
  preview: TransactionPreview | null;
  previewError: string | null;
  sign: () => Promise<SignedTransaction>;
};

export type TransferInput = { to: string; amount: bigint; memo: string };

export type SentTransfer = { hash: string; confirmed: boolean };

export type TransferMemo = { kind: 'input'; maxLength: number } | { kind: 'fixed'; value: string };

export type NativeSender = {
  isReady: boolean;
  decimals: number;
  fee: TokenAmount | null;
  memo: TransferMemo | null;
  isValidRecipient: (value: string) => boolean;
  send: (input: TransferInput) => Promise<SentTransfer>;
};

export type BalanceReader = {
  isLoading: boolean;
  error: string | null;
  balance: TokenAmount | null;
};

export type Confirmation = {
  status: 'waiting' | 'confirmed' | 'failed';
  error: string | null;
};
