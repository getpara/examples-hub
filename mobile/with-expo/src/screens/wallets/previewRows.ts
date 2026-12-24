import { shortAddress } from '@/lib/format';
import { formatAmount } from '@/para/wallets/amount';
import type {
  PreviewKey,
  PreviewValue,
  RawKind,
  TransactionPreview,
  TypedDataPreview,
} from '@/para/wallets/types';
import type { TransactionDetailRow } from '@/ui/views/wallets/SignTransactionView';

const FACT_LABELS: Record<PreviewKey, string> = {
  instruction: 'Instruction',
  operation: 'Operation',
  message: 'Message',
  command: 'Commands',
  contract: 'Contract',
  function: 'Function',
  arguments: 'Arguments',
  to: 'To',
  recipient: 'Recipient',
  destination: 'Destination',
  value: 'Value',
  amount: 'Amount',
  'max-fee': 'Max fee',
  fee: 'Fee',
  gas: 'Gas limit',
  'gas-budget': 'Gas budget',
  'fee-payer': 'Fee payer',
  nonce: 'Nonce',
  memo: 'Memo',
  'valid-until-ledger': 'Valid until ledger',
};

const RAW_LABELS: Record<RawKind, string> = {
  'serialized-transaction': 'Serialized transaction',
  calldata: 'Calldata',
  'message-base64': 'Transaction message, base64',
  'transaction-bytes-base64': 'Transaction bytes, base64',
  'envelope-xdr': 'Transaction envelope XDR',
  'auth-entry-xdr': 'Authorization entry XDR',
  'signdoc-body-base64': 'SignDoc body bytes, base64',
  'stdsigndoc-json': 'StdSignDoc JSON',
};

function formatValue(value: PreviewValue): string {
  switch (value.kind) {
    case 'text':
      return value.text;
    case 'address':
      return shortAddress(value.address);
    case 'amount':
      return formatAmount(value.amount);
    case 'count':
      return `${value.count.toLocaleString('en-US')} ${value.unit}`.trim();
    case 'time':
      return value.date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }
}

export type PreviewRows = { rows: TransactionDetailRow[]; rawLabel: string; raw: string };

export function previewRows(preview: TransactionPreview, network: string): PreviewRows {
  const rows = preview.facts.map((fact) => ({
    label: FACT_LABELS[fact.key],
    value: fact.value ? formatValue(fact.value) : '',
    isCode: fact.key !== 'memo',
    fields: fact.fields.map((field) => ({ name: field.name, value: formatValue(field.value) })),
  }));
  return {
    rows: [...rows, { label: 'Network', value: network, isCode: false, fields: [] }],
    rawLabel: RAW_LABELS[preview.raw.kind],
    raw: preview.raw.value,
  };
}

export function typedDataRows(typedData: TypedDataPreview) {
  return {
    title: `${typedData.domainName} · ${typedData.primaryType}`,
    fields: typedData.fields.map((field) => ({
      name: field.name,
      value: formatValue(field.value),
    })),
  };
}
