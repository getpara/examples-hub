import { useEffect, useState } from 'react';
import { StyleSheet, Text as NativeText, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { fontFamilies } from '@/ui/fonts';
import { colors, radius, shadow, size, space, stroke, typography } from '@/ui/tokens';

const CODE_LENGTH = 6;
const SHAKE_STEP_MS = 320 / 4;

type OtpInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  onComplete: (code: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  testID?: string;
};

export function OtpInput({
  value,
  onChangeText,
  onComplete,
  invalid = false,
  disabled = false,
  testID,
}: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const reduceMotion = useReducedMotion();
  const shift = useSharedValue(0);

  useEffect(() => {
    if (!invalid || reduceMotion) {
      return;
    }
    shift.value = withSequence(
      withTiming(-6, { duration: SHAKE_STEP_MS }),
      withTiming(6, { duration: SHAKE_STEP_MS }),
      withTiming(-6, { duration: SHAKE_STEP_MS }),
      withTiming(0, { duration: SHAKE_STEP_MS })
    );
  }, [invalid, reduceMotion, shift]);

  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));

  const handleChange = (next: string) => {
    const digits = next.replace(/\D/g, '').slice(0, CODE_LENGTH);
    onChangeText(digits);
    if (digits.length === CODE_LENGTH) {
      onComplete(digits);
    }
  };

  const cells = Array.from({ length: CODE_LENGTH }, (_, index) => value.charAt(index));

  return (
    <View style={disabled ? styles.disabled : null}>
      <Animated.View style={[styles.row, shake]}>
        {cells.map((digit, index) => {
          const isNext = focused && index === value.length;
          return (
            <View
              key={index}
              style={[
                styles.cell,
                digit ? styles.cellFilled : null,
                isNext ? styles.cellFocused : null,
                invalid ? styles.cellInvalid : null,
              ]}>
              {isNext ? (
                <View style={styles.caret} />
              ) : (
                <NativeText style={[styles.digit, invalid ? styles.digitInvalid : null]}>
                  {digit}
                </NativeText>
              )}
            </View>
          );
        })}
      </Animated.View>
      <TextInput
        style={styles.hiddenInput}
        value={value}
        onChangeText={handleChange}
        maxLength={CODE_LENGTH}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        editable={!disabled}
        caretHidden
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="Verification code"
        testID={testID}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.5,
  },
  row: {
    flexDirection: 'row',
    gap: space.space2,
  },
  cell: {
    flex: 1,
    height: size.otpCell,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  cellFilled: {
    borderColor: colors.foreground,
  },
  cellFocused: {
    borderColor: colors.foreground,
    backgroundColor: colors.background,
    boxShadow: shadow.focus,
  },
  caret: {
    width: stroke.strong,
    height: size.iconLg,
    backgroundColor: colors.accent,
  },
  cellInvalid: {
    borderColor: colors.destructive,
    backgroundColor: colors.background,
    boxShadow: shadow.focusDestructive,
  },
  digit: {
    fontFamily: fontFamilies.monoRegular,
    fontSize: typography.heading.fontSize,
    fontVariant: ['tabular-nums'],
    color: colors.foreground,
  },
  digitInvalid: {
    color: colors.destructive,
  },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    color: colors.transparent,
    opacity: 0,
  },
});
