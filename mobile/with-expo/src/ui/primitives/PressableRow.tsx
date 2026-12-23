import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { LoadingMark } from '@/ui/primitives/LoadingMark';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke, type ColorName, type TypeRole } from '@/ui/tokens';

export type RowGroup = 'standalone' | 'first' | 'middle' | 'last';

export function rowGroup(index: number, count: number): RowGroup {
  if (count === 1) {
    return 'standalone';
  }
  if (index === 0) {
    return 'first';
  }
  return index === count - 1 ? 'last' : 'middle';
}

type PressableRowProps = {
  title: string;
  subtitle?: string;
  subtitleStyle?: 'default' | 'code';
  leading?: IconName;
  leadingTone?: 'default' | 'accent' | 'primary';
  leadingSize?: 'sm' | 'md';
  trailing?: string;
  trailingIcon?: IconName;
  trailingTone?: 'muted' | 'foreground' | 'emphasis' | 'destructive';
  group?: RowGroup;
  selected?: boolean;
  compact?: boolean;
  plain?: boolean;
  muted?: boolean;
  busy?: boolean;
  onPress?: () => void;
  testID?: string;
};

const SUBTITLE_ROLES: Record<'default' | 'code', TypeRole> = {
  default: 'caption',
  code: 'code',
};

const TRAILING_STYLES: Record<
  'muted' | 'foreground' | 'emphasis' | 'destructive',
  { role: TypeRole; color: ColorName }
> = {
  muted: { role: 'caption', color: 'muted' },
  foreground: { role: 'caption', color: 'foreground' },
  emphasis: { role: 'label', color: 'foreground' },
  destructive: { role: 'caption', color: 'destructive' },
};

function leadingColor(tone: 'default' | 'accent' | 'primary', muted: boolean): ColorName {
  if (muted) {
    return 'muted';
  }
  if (tone === 'accent') {
    return 'accent';
  }
  if (tone === 'primary') {
    return 'onPrimary';
  }
  return 'foreground';
}

export function PressableRow({
  title,
  subtitle,
  subtitleStyle = 'default',
  leading,
  leadingTone = 'default',
  leadingSize = 'sm',
  trailing,
  trailingIcon,
  trailingTone = 'muted',
  group = 'standalone',
  selected = false,
  compact = false,
  plain = false,
  muted = false,
  busy = false,
  onPress,
  testID,
}: PressableRowProps) {
  const interactive = Boolean(onPress) && !muted && !busy;
  const drawInset = group === 'middle' || group === 'last';

  const content = (pressed: boolean): ReactNode => (
    <>
      {pressed ? <View style={[StyleSheet.absoluteFill, styles.pressed]} /> : null}
      {drawInset ? <View style={styles.insetRule} /> : null}
      {leading && !plain ? (
        <View style={[styles.leading, leadingTone === 'primary' ? styles.leadingPrimary : null]}>
          <Icon
            name={leading}
            size={leadingSize === 'md' ? size.iconMd : size.iconSm}
            color={leadingColor(leadingTone, muted)}
          />
        </View>
      ) : null}
      <View style={styles.body}>
        <Text role="bodyMedium" color={muted ? 'muted' : 'foreground'} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            role={SUBTITLE_ROLES[subtitleStyle]}
            color={subtitleStyle === 'code' ? 'foreground' : 'muted'}
            numberOfLines={1}
            ellipsizeMode={subtitleStyle === 'default' ? 'tail' : 'middle'}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {busy ? (
        <LoadingMark accessibilityLabel={title} />
      ) : (
        <View style={styles.trailing}>
          {trailing ? (
            <Text
              role={TRAILING_STYLES[trailingTone].role}
              color={TRAILING_STYLES[trailingTone].color}
              numberOfLines={1}>
              {trailing}
            </Text>
          ) : null}
          {trailingIcon ? (
            <Icon
              name={trailingIcon}
              size={size.iconSm}
              color={trailingTone === 'destructive' ? 'destructive' : 'muted'}
            />
          ) : null}
        </View>
      )}
    </>
  );

  const rowStyle = [
    styles.row,
    compact ? styles.compact : null,
    busy || selected ? styles.highlighted : null,
    styles[group],
  ];

  if (!interactive) {
    return (
      <View
        style={rowStyle}
        testID={testID}
        accessible
        accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
        accessibilityState={{ disabled: muted, busy, selected }}>
        {content(false)}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{ selected }}
      style={rowStyle}>
      {({ pressed }) => content(pressed)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space4,
    minHeight: space.space16,
    paddingVertical: space.row,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  compact: {
    minHeight: size.controlLg,
  },
  highlighted: {
    backgroundColor: colors.surface2,
  },
  standalone: {
    borderRadius: radius.lg,
  },
  first: {
    borderBottomWidth: 0,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  middle: {
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderRadius: radius.none,
  },
  last: {
    borderTopWidth: 0,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  insetRule: {
    position: 'absolute',
    top: 0,
    right: space.space4,
    left: space.space4,
    height: stroke.width,
    backgroundColor: colors.border,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
  leading: {
    width: size.mark,
    height: size.mark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  leadingPrimary: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  body: {
    flex: 1,
    gap: space.space1,
  },
  trailing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
    maxWidth: '45%',
  },
});
