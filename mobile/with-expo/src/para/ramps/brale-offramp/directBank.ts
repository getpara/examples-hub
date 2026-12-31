import type { CoreMethodParams } from '@getpara/react-native-wallet';
import type {
  BankAddressErrors,
  BankAddressValues,
  DirectBankFormErrors,
  DirectBankFormValues,
} from '@/lib/bankWithdraw';
import { BRALE_PAYOUT_RAIL_ORDER } from '@/para/ramps/brale-offramp/authorizationText';

export type DirectBankRequest = Extract<
  CoreMethodParams<'createBraleBankAccount'>,
  { linkMethod: 'direct' }
>;

const EMPTY_ADDRESS: BankAddressValues = {
  streetLine1: '',
  streetLine2: '',
  city: '',
  state: '',
  zip: '',
};

export const EMPTY_DIRECT_BANK: DirectBankFormValues = {
  accountHolderName: '',
  accountHolderType: 'individual',
  accountType: 'checking',
  bankName: '',
  routingNumber: '',
  accountNumber: '',
  rails: ['same_day_ach_credit', 'ach_credit'],
  dateOfBirth: '',
  bankAddress: EMPTY_ADDRESS,
  beneficiaryAddress: EMPTY_ADDRESS,
};

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function isBirthDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }
  const [, year, month, day] = match.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getTime() <= Date.now()
  );
}

function addressErrors(address: BankAddressValues): BankAddressErrors | undefined {
  const errors: BankAddressErrors = {
    ...(address.streetLine1.trim() ? {} : { streetLine1: 'Enter the street address.' }),
    ...(address.city.trim() ? {} : { city: 'Enter the city.' }),
    ...(address.state.trim() ? {} : { state: 'Enter the state.' }),
    ...(address.zip.trim() ? {} : { zip: 'Enter the ZIP code.' }),
  };
  return Object.keys(errors).length ? errors : undefined;
}

export function directBankErrors(values: DirectBankFormValues): DirectBankFormErrors {
  const isWire = values.rails.includes('wire');
  const bankAddress = isWire ? addressErrors(values.bankAddress) : undefined;
  const beneficiaryAddress = isWire ? addressErrors(values.beneficiaryAddress) : undefined;
  const dateOfBirth = values.dateOfBirth.trim();
  const isBirthDateInvalid =
    values.accountHolderType === 'individual' && dateOfBirth !== '' && !isBirthDate(dateOfBirth);
  return {
    ...(values.accountHolderName.trim()
      ? {}
      : { accountHolderName: "Enter the account holder's name." }),
    ...(values.bankName.trim() ? {} : { bankName: 'Enter the bank name.' }),
    ...(/^\d{9}$/.test(values.routingNumber)
      ? {}
      : { routingNumber: 'Enter a 9-digit routing number.' }),
    ...(/^\d{5,17}$/.test(values.accountNumber)
      ? {}
      : { accountNumber: 'Enter an account number between 5 and 17 digits.' }),
    ...(isBirthDateInvalid ? { dateOfBirth: 'Enter a valid date as YYYY-MM-DD.' } : {}),
    ...(values.rails.length ? {} : { rails: 'Choose at least one payout method.' }),
    ...(bankAddress ? { bankAddress } : {}),
    ...(beneficiaryAddress ? { beneficiaryAddress } : {}),
  };
}

function postalAddress({ streetLine1, streetLine2, city, state, zip }: BankAddressValues) {
  return {
    streetLine1: streetLine1.trim(),
    ...(streetLine2.trim() ? { streetLine2: streetLine2.trim() } : {}),
    city: city.trim(),
    state: state.trim(),
    zip: zip.trim(),
  };
}

export function directBankRequest(values: DirectBankFormValues): DirectBankRequest {
  const dateOfBirth = values.dateOfBirth.trim();
  return {
    linkMethod: 'direct',
    accountHolderName: values.accountHolderName.trim(),
    accountHolderType: values.accountHolderType,
    accountType: values.accountType,
    routingNumber: values.routingNumber,
    accountNumber: values.accountNumber,
    bankName: values.bankName.trim(),
    rails: BRALE_PAYOUT_RAIL_ORDER.filter((rail) => values.rails.includes(rail)),
    ...(values.accountHolderType === 'individual' && dateOfBirth ? { dateOfBirth } : {}),
    ...(values.rails.includes('wire')
      ? {
          bankAddress: postalAddress(values.bankAddress),
          beneficiaryAddress: postalAddress(values.beneficiaryAddress),
        }
      : {}),
  };
}
