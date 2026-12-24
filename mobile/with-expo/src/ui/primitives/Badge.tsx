import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke, type ColorName } from '@/ui/tokens';

export type BadgeVariant =
  | 'outline'
  | 'primary'
  | 'secondary'
  | 'destructive'
  | 'success'
  | 'warning'
  | 'accent';

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
  testID?: string;
};

const TEXT_COLORS: Record<BadgeVariant, ColorName> = {
  outline: 'foreground',
  primary: 'onPrimary',
  secondary: 'onSecondary',
  destructive: 'onDestructive',
  success: 'foreground',
  warning: 'foreground',
  accent: 'foreground',
};

const DOT_COLORS: Partial<Record<BadgeVariant, ColorName>> = {
  success: 'success',
  warning: 'warning',
  accent: 'accent',
};

export function Badge({ label, variant = 'outline', testID }: BadgeProps) {
  const dotColor = DOT_COLORS[variant];
  return (
    <View style={[styles.badge, styles[variant]]} testID={testID}>
      {dotColor ? <View style={[styles.dot, { backgroundColor: colors[dotColor] }]} /> : null}
      <Text role="label" color={TEXT_COLORS[variant]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space1 + 2,
    paddingVertical: 2,
    paddingHorizontal: space.space2 + 2,
    borderWidth: stroke.width,
    borderColor: colors.transparent,
    borderRadius: radius.full,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.full,
  },
  outline: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.transparent,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  destructive: {
    backgroundColor: colors.destructive,
  },
  success: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  warning: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  accent: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
