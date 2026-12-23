import { Text as NativeText, StyleSheet, View } from 'react-native';
import { ProviderGrid } from '@/ui/components/ProviderGrid';
import { RuleDivider } from '@/ui/components/RuleDivider';
import { Screen } from '@/ui/components/Screen';
import type { IconName } from '@/ui/icons/Icon';
import { BottomSheet } from '@/ui/primitives/BottomSheet';
import { Button } from '@/ui/primitives/Button';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { Input } from '@/ui/primitives/Input';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { SegmentedControl } from '@/ui/primitives/SegmentedControl';
import { Text } from '@/ui/primitives/Text';
import { useKeyboardVisible } from '@/ui/primitives/useKeyboardVisible';
import { space } from '@/ui/tokens';

export type IdentifierMode = 'email' | 'phone';

export type SignInProvider = 'google' | 'apple' | 'discord' | 'twitter' | 'facebook';

type GridProvider = 'google' | 'apple' | 'discord';

type SheetProvider = 'twitter' | 'facebook';

export type SignInViewProps = {
  mode: IdentifierMode;
  email: string;
  phone: string;
  isInvalid: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  providers: SignInProvider[];
  isMoreOptionsOpen: boolean;
  onBack: () => void;
  onModeChange: (mode: IdentifierMode) => void;
  onEmailChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onSubmit: () => void;
  onProvider: (provider: SignInProvider) => void;
  onOpenMoreOptions: () => void;
  onCloseMoreOptions: () => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
};

const GRID_PROVIDERS: { id: GridProvider; label: string }[] = [
  { id: 'google', label: 'Google' },
  { id: 'apple', label: 'Apple' },
  { id: 'discord', label: 'Discord' },
];

const SHEET_PROVIDERS: { id: SheetProvider; label: string; mark: IconName }[] = [
  { id: 'twitter', label: 'X', mark: 'x-logo' },
  { id: 'facebook', label: 'Facebook', mark: 'facebook' },
];

export function SignInView({
  mode,
  email,
  phone,
  isInvalid,
  isSubmitting,
  errorMessage,
  providers,
  isMoreOptionsOpen,
  onBack,
  onModeChange,
  onEmailChange,
  onPhoneChange,
  onSubmit,
  onProvider,
  onOpenMoreOptions,
  onCloseMoreOptions,
  onOpenTerms,
  onOpenPrivacy,
}: SignInViewProps) {
  const isKeyboardVisible = useKeyboardVisible();
  const gridProviders = GRID_PROVIDERS.filter((provider) => providers.includes(provider.id));
  const sheetProviders = SHEET_PROVIDERS.filter((provider) => providers.includes(provider.id));
  const showAlternatives =
    !isKeyboardVisible && !isSubmitting && (gridProviders.length > 0 || sheetProviders.length > 0);

  return (
    <Screen
      testID="sign-in-screen"
      nav={{ onBack }}
      scroll
      dock={
        isKeyboardVisible ? undefined : (
          <View style={styles.legal}>
            <Text role="caption" color="muted">
              By continuing you agree to the{' '}
              <NativeText accessibilityRole="link" style={styles.link} onPress={onOpenTerms}>
                Terms of Service
              </NativeText>{' '}
              and{' '}
              <NativeText accessibilityRole="link" style={styles.link} onPress={onOpenPrivacy}>
                Privacy Policy
              </NativeText>
              .
            </Text>
          </View>
        )
      }>
      <Text role="title" accessibilityRole="header">
        Sign in or create an account
      </Text>
      <View style={styles.stack}>
        <SegmentedControl
          accessibilityLabel="Sign-in method"
          value={mode}
          onChange={onModeChange}
          disabled={isSubmitting}
          options={[
            {
              value: 'email',
              label: 'Email',
              icon: 'envelope-simple',
              testID: 'identifier-email',
            },
            { value: 'phone', label: 'Phone', icon: 'device-mobile', testID: 'identifier-phone' },
          ]}
        />
        {mode === 'email' ? (
          <Input
            key="email"
            label="Email"
            value={email}
            onChangeText={onEmailChange}
            placeholder="you@example.com"
            message={
              isInvalid
                ? 'Enter a full email address, like name@example.com.'
                : isSubmitting
                  ? 'Opening Para Portal to verify your email.'
                  : "We'll email you a 6-digit code."
            }
            invalid={isInvalid}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            onSubmitEditing={onSubmit}
            disabled={isSubmitting}
            testID="email-input"
          />
        ) : (
          <Input
            key="phone"
            label="Phone number"
            value={phone}
            onChangeText={onPhoneChange}
            placeholder="(415) 555-0132"
            prefix="US +1"
            message={
              isInvalid
                ? 'Enter a 10-digit US phone number.'
                : isSubmitting
                  ? 'Opening Para Portal to verify your phone.'
                  : "We'll text you a 6-digit code. Carrier rates may apply."
            }
            invalid={isInvalid}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            onSubmitEditing={onSubmit}
            disabled={isSubmitting}
            testID="phone-input"
          />
        )}
        {errorMessage ? (
          <InlineAlert
            tone="destructive"
            title="Sign-in didn't finish"
            message={errorMessage}
            testID="sign-in-error"
          />
        ) : null}
        <Button
          label="Continue"
          loadingLabel="Sending code"
          size="lg"
          loading={isSubmitting}
          onPress={onSubmit}
          testID="continue-button"
        />
      </View>
      {showAlternatives ? (
        <View style={styles.stack}>
          <RuleDivider label="or continue with" />
          <ProviderGrid
            providers={gridProviders}
            onSelect={onProvider}
            onMore={sheetProviders.length > 0 ? onOpenMoreOptions : undefined}
          />
        </View>
      ) : null}
      <BottomSheet
        visible={isMoreOptionsOpen}
        title="More ways to sign in"
        onClose={onCloseMoreOptions}
        testID="more-options-sheet">
        <View style={styles.sheetRows}>
          {sheetProviders.map((provider, index) => (
            <PressableRow
              key={provider.id}
              title={provider.label}
              leading={provider.mark}
              leadingSize="md"
              trailingIcon="caret-right"
              group={rowGroup(index, sheetProviders.length)}
              onPress={() => onProvider(provider.id)}
              testID={`oauth-${provider.id}`}
            />
          ))}
        </View>
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.space4,
  },
  link: {
    textDecorationLine: 'underline',
  },
  legal: {
    paddingTop: space.space4,
    paddingHorizontal: space.gutter,
  },
  sheetRows: {
    paddingBottom: space.space2,
  },
});
