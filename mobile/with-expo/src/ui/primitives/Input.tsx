import { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { Text } from '@/ui/primitives/Text';
import {
  colors,
  inputTypography,
  radius,
  shadow,
  size,
  space,
  stroke,
  type TypeRole,
} from '@/ui/tokens';

type InputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  message?: string;
  invalid?: boolean;
  valueRole?: TypeRole;
  prefix?: string;
  trailing?: string;
  trailingStyle?: 'caption' | 'unit';
  trailingAction?: { label: string; onPress: () => void; testID?: string };
  disabled?: boolean;
  keyboardType?: TextInputProps['keyboardType'];
  textContentType?: TextInputProps['textContentType'];
  autoComplete?: TextInputProps['autoComplete'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  onSubmitEditing?: () => void;
  testID?: string;
};

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  message,
  invalid = false,
  valueRole = 'body',
  prefix,
  trailing,
  trailingStyle = 'caption',
  trailingAction,
  disabled = false,
  keyboardType,
  textContentType,
  autoComplete,
  autoCapitalize = 'none',
  onSubmitEditing,
  testID,
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const blurredSelection = Platform.OS === 'android' && !focused ? { start: 0 } : undefined;

  return (
    <View collapsable={false} style={[styles.field, disabled ? styles.disabled : null]}>
      <Text role="label">{label}</Text>
      <View
        style={[
          styles.control,
          focused ? styles.controlFocused : null,
          invalid ? styles.controlInvalid : null,
        ]}>
        {prefix ? (
          <View style={styles.prefix}>
            <Text role="bodyMedium">{prefix}</Text>
          </View>
        ) : null}
        <TextInput
          style={[styles.value, inputTypography(valueRole)]}
          value={value}
          selection={blurredSelection}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          editable={!disabled}
          keyboardType={keyboardType}
          textContentType={textContentType}
          autoComplete={autoComplete}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
          accessibilityHint={message}
          testID={testID}
        />
        {trailing ? (
          <View style={styles.trailing}>
            <Text
              role={trailingStyle === 'unit' ? 'label' : 'caption'}
              color={trailingStyle === 'unit' ? 'foreground' : 'muted'}>
              {trailing}
            </Text>
          </View>
        ) : null}
        {trailingAction ? (
          <Pressable
            onPress={trailingAction.onPress}
            disabled={disabled}
            testID={trailingAction.testID}
            accessibilityRole="button"
            accessibilityLabel={trailingAction.label}
            style={({ pressed }) => [styles.trailingAction, pressed ? styles.pressed : null]}>
            <Text role="label">{trailingAction.label}</Text>
          </Pressable>
        ) : null}
      </View>
      {message ? (
        <Text role="caption" color={invalid ? 'destructive' : 'muted'}>
          {message}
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
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: size.controlLg,
    borderWidth: stroke.width,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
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
  prefix: {
    alignSelf: 'stretch',
    justifyContent: 'center',
    paddingLeft: space.space4,
    paddingRight: space.space3,
    borderRightWidth: stroke.width,
    borderRightColor: colors.border,
  },
  value: {
    flex: 1,
    paddingHorizontal: space.space4,
    paddingVertical: space.space3,
    color: colors.foreground,
  },
  trailing: {
    paddingRight: space.space4,
  },
  trailingAction: {
    minWidth: size.controlMd,
    minHeight: size.controlMd,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.space4,
    borderTopRightRadius: radius.md,
    borderBottomRightRadius: radius.md,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
});
