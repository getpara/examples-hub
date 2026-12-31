import { StyleSheet, View } from 'react-native';
import type {
  BankAccountHolderType,
  BankAccountType,
  BankAddressKind,
  BankAddressValues,
  BankWithdrawRail,
  DirectBankFormErrors,
  DirectBankFormValues,
} from '@/lib/bankWithdraw';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { PressableRow } from '@/ui/primitives/PressableRow';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';
import { PAYOUT_RAIL_COPY, PAYOUT_RAILS } from '@/ui/views/ramps/bankWithdrawCopy';
import { RampIntro } from '@/ui/views/ramps/RampIntro';

export type RampDirectBankFormProps = {
  values: DirectBankFormValues;
  errors: DirectBankFormErrors;
  isSubmitting: boolean;
  showsFedNowRetry: boolean;
  bankError: string | null;
  onValueChange: <Field extends keyof DirectBankFormValues>(
    field: Field,
    value: DirectBankFormValues[Field]
  ) => void;
  onAddressChange: (kind: BankAddressKind, field: keyof BankAddressValues, value: string) => void;
  onToggleRail: (rail: BankWithdrawRail) => void;
  onRetryWithoutFedNow: () => void;
  onSubmit: () => void;
};

const ADDRESS_FIELDS: { field: keyof BankAddressValues; label: string; testName: string }[] = [
  { field: 'streetLine1', label: 'Street address', testName: 'street1' },
  { field: 'streetLine2', label: 'Apartment or suite (optional)', testName: 'street2' },
  { field: 'city', label: 'City', testName: 'city' },
  { field: 'state', label: 'State', testName: 'state' },
  { field: 'zip', label: 'ZIP code', testName: 'zip' },
];

export function RampDirectBankForm(props: RampDirectBankFormProps) {
  const { values, errors, onValueChange } = props;

  const renderAddress = (kind: BankAddressKind, heading: string, prefix: string) => (
    <View style={styles.group}>
      <GroupHeading label={heading} />
      {ADDRESS_FIELDS.map(({ field, label, testName }) => (
        <Input
          key={field}
          label={label}
          value={values[kind][field]}
          onChangeText={(value) => props.onAddressChange(kind, field, value)}
          message={errors[kind]?.[field]}
          invalid={Boolean(errors[kind]?.[field])}
          autoCapitalize={field === 'state' ? 'characters' : 'words'}
          testID={`direct-bank-${prefix}-${testName}-input`}
        />
      ))}
    </View>
  );

  return (
    <View style={styles.form}>
      <RampIntro title="Enter bank details" lede="Add the U.S. bank account that gets paid." />
      <Input
        label="Account holder name"
        value={values.accountHolderName}
        onChangeText={(value) => onValueChange('accountHolderName', value)}
        message={errors.accountHolderName}
        invalid={Boolean(errors.accountHolderName)}
        autoCapitalize="words"
        autoComplete="name"
        testID="direct-bank-holder-name-input"
      />
      <SegmentedControl<BankAccountHolderType>
        accessibilityLabel="Account holder type"
        options={[
          { value: 'individual', label: 'Individual', testID: 'direct-bank-holder-individual' },
          { value: 'business', label: 'Business', testID: 'direct-bank-holder-business' },
        ]}
        value={values.accountHolderType}
        onChange={(value) => onValueChange('accountHolderType', value)}
      />
      {values.accountHolderType === 'individual' ? (
        <Input
          label="Date of birth (optional)"
          value={values.dateOfBirth}
          onChangeText={(value) => onValueChange('dateOfBirth', value)}
          placeholder="YYYY-MM-DD"
          message={errors.dateOfBirth}
          invalid={Boolean(errors.dateOfBirth)}
          keyboardType="numbers-and-punctuation"
          testID="direct-bank-dob-input"
        />
      ) : null}
      <SegmentedControl<BankAccountType>
        accessibilityLabel="Account type"
        options={[
          { value: 'checking', label: 'Checking', testID: 'direct-bank-type-checking' },
          { value: 'savings', label: 'Savings', testID: 'direct-bank-type-savings' },
        ]}
        value={values.accountType}
        onChange={(value) => onValueChange('accountType', value)}
      />
      <Input
        label="Bank name"
        value={values.bankName}
        onChangeText={(value) => onValueChange('bankName', value)}
        message={errors.bankName}
        invalid={Boolean(errors.bankName)}
        autoCapitalize="words"
        testID="direct-bank-name-input"
      />
      <Input
        label="Routing number"
        value={values.routingNumber}
        onChangeText={(value) => onValueChange('routingNumber', value)}
        message={errors.routingNumber}
        invalid={Boolean(errors.routingNumber)}
        keyboardType="number-pad"
        testID="direct-bank-routing-input"
      />
      <Input
        label="Account number"
        value={values.accountNumber}
        onChangeText={(value) => onValueChange('accountNumber', value)}
        message={errors.accountNumber}
        invalid={Boolean(errors.accountNumber)}
        keyboardType="number-pad"
        testID="direct-bank-account-input"
      />
      <View style={styles.rails}>
        <GroupHeading label="Payout methods" />
        {PAYOUT_RAILS.map((rail) => (
          <PressableRow
            key={rail}
            title={PAYOUT_RAIL_COPY[rail].label}
            compact
            selected={values.rails.includes(rail)}
            trailingIcon={values.rails.includes(rail) ? 'check' : undefined}
            onPress={() => props.onToggleRail(rail)}
            testID={`direct-bank-rail-${rail}`}
          />
        ))}
        {errors.rails ? (
          <Text role="caption" color="destructive" testID="direct-bank-rails-error">
            {errors.rails}
          </Text>
        ) : null}
      </View>
      {values.rails.includes('wire') ? (
        <>
          {renderAddress('bankAddress', 'Bank address', 'bank')}
          {renderAddress('beneficiaryAddress', 'Account holder address', 'beneficiary')}
        </>
      ) : null}
      {props.showsFedNowRetry ? (
        <View style={styles.rails}>
          <InlineAlert
            tone="warning"
            testID="brale-fednow-refused-alert"
            title="FedNow unavailable"
            message="This bank doesn't support instant FedNow payouts."
          />
          <Button
            label="Register without FedNow"
            variant="secondary"
            onPress={props.onRetryWithoutFedNow}
            testID="brale-retry-without-fednow-button"
          />
        </View>
      ) : props.bankError ? (
        <InlineAlert
          tone="destructive"
          title="Could not add bank"
          message={props.bankError}
          testID="brale-bank-error-alert"
        />
      ) : null}
      <Button
        label="Add bank account"
        variant="primary"
        size="lg"
        loading={props.isSubmitting}
        onPress={props.onSubmit}
        testID="direct-bank-submit-button"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: space.space4,
  },
  group: {
    gap: space.space3,
  },
  rails: {
    gap: space.space2,
  },
});
