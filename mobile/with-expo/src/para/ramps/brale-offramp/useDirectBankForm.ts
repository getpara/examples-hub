import { useState } from 'react';
import type {
  BankAddressKind,
  BankAddressValues,
  BankWithdrawRail,
  DirectBankFormErrors,
  DirectBankFormValues,
} from '@/lib/bankWithdraw';
import {
  digitsOnly,
  directBankErrors,
  directBankRequest,
  EMPTY_DIRECT_BANK,
  type DirectBankRequest,
} from '@/para/ramps/brale-offramp/directBank';

export function useDirectBankForm() {
  const [values, setValues] = useState<DirectBankFormValues>(EMPTY_DIRECT_BANK);
  const [isSubmitAttempted, setIsSubmitAttempted] = useState(false);
  const [submittedValues, setSubmittedValues] = useState<DirectBankFormValues | null>(null);

  const setValue = <Field extends keyof DirectBankFormValues>(
    field: Field,
    value: DirectBankFormValues[Field]
  ) => {
    const isNumeric = field === 'routingNumber' || field === 'accountNumber';
    const next = isNumeric && typeof value === 'string' ? digitsOnly(value) : value;
    setValues((current) => ({ ...current, [field]: next }));
  };

  const setAddressValue = (kind: BankAddressKind, field: keyof BankAddressValues, value: string) =>
    setValues((current) => ({ ...current, [kind]: { ...current[kind], [field]: value } }));

  const toggleRail = (rail: BankWithdrawRail) =>
    setValues((current) => ({
      ...current,
      rails: current.rails.includes(rail)
        ? current.rails.filter((other) => other !== rail)
        : [...current.rails, rail],
    }));

  const takeRequest = (): DirectBankRequest | null => {
    setIsSubmitAttempted(true);
    setSubmittedValues(values);
    return Object.keys(directBankErrors(values)).length ? null : directBankRequest(values);
  };

  const reset = () => {
    setValues(EMPTY_DIRECT_BANK);
    setIsSubmitAttempted(false);
    setSubmittedValues(null);
  };

  const errors: DirectBankFormErrors = isSubmitAttempted ? directBankErrors(values) : {};

  return {
    values,
    errors,
    setValue,
    setAddressValue,
    toggleRail,
    isUnchangedSinceSubmit: submittedValues === values,
    forgetSubmission: () => setSubmittedValues(null),
    takeRequest,
    reset,
  };
}
