import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, shadow, space, stroke, typography } from '@/ui/tokens';

type TextareaProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  hint?: string;
  invalid?: boolean;
  disabled?: boolean;
  testID?: string;
};

export function Textarea({
  label,
  value,
  onChangeText,
  placeholder,
  hint,
  invalid = false,
  disabled = false,
  testID,
}: TextareaProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View collapsable={false} style={[styles.field, disabled ? styles.disabled : null]}>
      <Text role="label" color={invalid ? 'destructive' : 'foreground'}>
        {label}
      </Text>
      <TextInput
        style={[
          styles.control,
          focused ? styles.controlFocused : null,
          invalid ? styles.controlInvalid : null,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        selectionColor={colors.accent}
        cursorColor={colors.accent}
        editable={!disabled}
        multiline
        textAlignVertical="top"
        autoCorrect={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={label}
        accessibilityHint={hint}
        testID={testID}
      />
      {hint ? (
        <Text role="caption" color={invalid ? 'destructive' : 'muted'}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: space.space2,
  },
  disabled: {
    opacity: 0.5,
  },
  control: {
    ...typography.body,
    minHeight: 88,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.foreground,
  },
  controlFocused: {
    borderColor: colors.foreground,
    backgroundColor: colors.background,
    boxShadow: shadow.focus,
  },
  controlInvalid: {
    borderColor: colors.destructive,
    backgroundColor: colors.background,
    boxShadow: shadow.focusDestructive,
  },
});
