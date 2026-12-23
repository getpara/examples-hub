import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Spinner } from '@/ui/primitives/Spinner';
import { Text } from '@/ui/primitives/Text';
import { colors, pressScale, radius, size, space, stroke, type ColorName } from '@/ui/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  danger?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'icon';
  icon?: IconName;
  iconPosition?: 'start' | 'end';
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  testID?: string;
};

const LABEL_COLORS: Record<ButtonVariant, ColorName> = {
  primary: 'onPrimary',
  secondary: 'onSecondary',
  outline: 'foreground',
  ghost: 'foreground',
  destructive: 'onDestructive',
  link: 'foreground',
};

function labelColor(variant: ButtonVariant, danger: boolean, disabled: boolean): ColorName {
  if (disabled) {
    return 'muted';
  }
  if (danger && (variant === 'outline' || variant === 'ghost' || variant === 'link')) {
    return 'destructive';
  }
  return LABEL_COLORS[variant];
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  danger = false,
  size: buttonSize = 'md',
  icon,
  iconPosition = 'start',
  loading = false,
  loadingLabel,
  disabled = false,
  testID,
}: ButtonProps) {
  const inactive = disabled || loading;
  const isIconOnly = buttonSize === 'icon';
  const color = labelColor(variant, danger, disabled);
  const visibleLabel = loading && loadingLabel ? loadingLabel : label;
  const labelRole = variant === 'ghost' || variant === 'link' ? 'label' : 'labelSemiBold';
  const iconSize = buttonSize === 'sm' ? size.iconSm : size.iconMd;
  const iconElement = icon ? <Icon name={icon} size={iconSize} color={color} /> : null;
  const pressedOverlay =
    variant === 'primary' || variant === 'destructive'
      ? colors.pressedOnDark
      : colors.pressedOnLight;
  const spinnerColor: ColorName =
    variant === 'primary' || variant === 'destructive' ? 'onPrimary' : 'foreground';

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={visibleLabel}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        styles[buttonSize],
        styles[variant],
        disabled && variant !== 'link' ? styles.disabled : null,
        pressed && !inactive ? { transform: [{ scale: pressScale }] } : null,
      ]}>
      {({ pressed }) => (
        <>
          {pressed && variant !== 'link' ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: pressedOverlay }]} />
          ) : null}
          {loading ? (
            <Spinner color={spinnerColor} />
          ) : isIconOnly ? (
            iconElement
          ) : (
            <>
              {iconPosition === 'start' ? iconElement : null}
              <View collapsable={false} style={variant === 'link' ? styles.linkLabel : null}>
                <Text role={labelRole} color={color} numberOfLines={1}>
                  {visibleLabel}
                </Text>
              </View>
              {iconPosition === 'end' ? iconElement : null}
            </>
          )}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.space2,
    paddingHorizontal: space.controlX,
    borderWidth: stroke.width,
    borderColor: colors.transparent,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  sm: {
    minHeight: size.controlSm,
    paddingHorizontal: space.space3,
  },
  md: {
    minHeight: size.controlMd,
  },
  lg: {
    minHeight: size.controlLg,
  },
  icon: {
    width: size.controlMd,
    height: size.controlMd,
    paddingHorizontal: 0,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  outline: {
    backgroundColor: colors.background,
    borderColor: colors.borderStrong,
  },
  ghost: {
    backgroundColor: colors.transparent,
  },
  destructive: {
    backgroundColor: colors.destructive,
  },
  link: {
    minHeight: size.controlMd,
    paddingHorizontal: 0,
    borderWidth: 0,
    borderRadius: radius.none,
    backgroundColor: colors.transparent,
    alignSelf: 'center',
  },
  disabled: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.transparent,
  },
  linkLabel: {
    paddingBottom: 2,
    borderBottomWidth: stroke.width,
    borderBottomColor: colors.borderStrong,
  },
});
