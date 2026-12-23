import { StyleSheet, Text as NativeText, View } from 'react-native';
import { fontFamilies } from '@/ui/fonts';
import { Icon } from '@/ui/icons/Icon';
import { colors, radius, size, stroke, typography } from '@/ui/tokens';

type AvatarProps = { initials: string; label: string; size?: 'sm' | 'md' | 'lg' };

const FALLBACK_ICON_SIZES: Record<'sm' | 'md' | 'lg', number> = {
  sm: size.iconSm,
  md: size.iconMd,
  lg: size.iconLg,
};

export function Avatar({ initials, label, size: avatarSize = 'md' }: AvatarProps) {
  const isFallback = initials.length === 0;
  return (
    <View
      style={[styles.avatar, styles[avatarSize], isFallback ? styles.fallback : null]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}>
      {isFallback ? (
        <Icon name="user-circle" size={FALLBACK_ICON_SIZES[avatarSize]} color="muted" />
      ) : (
        <NativeText style={[styles.initials, avatarSize === 'lg' ? styles.initialsLarge : null]}>
          {initials}
        </NativeText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.full,
  },
  fallback: {
    backgroundColor: colors.surfaceMuted,
  },
  sm: { width: size.controlSm, height: size.controlSm },
  md: { width: size.controlMd, height: size.controlMd },
  lg: { width: size.controlLg, height: size.controlLg },
  initials: {
    ...typography.labelSemiBold,
    color: colors.foreground,
  },
  initialsLarge: {
    ...typography.body,
    fontFamily: fontFamilies.sansSemiBold,
  },
});
