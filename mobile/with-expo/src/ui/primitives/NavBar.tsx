import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, shadow, size, space, stroke } from '@/ui/tokens';

export type NavBarAction = { icon: IconName; label: string; onPress: () => void; testID?: string };

export type NavBarProps = {
  title?: string;
  onBack?: () => void;
  right?: NavBarAction;
};

function NavButton({ icon, label, onPress, testID }: NavBarAction) {
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.action, pressed ? styles.pressed : null]}>
      <Icon name={icon} size={size.iconMd} />
    </Pressable>
  );
}

export function NavBar({ title, onBack, right }: NavBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {onBack ? (
          <NavButton icon="caret-left" label="Back" onPress={onBack} testID="back-button" />
        ) : null}
      </View>
      <View style={styles.title}>
        {title ? (
          <Text role="labelSemiBold" align="center" numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        ) : null}
      </View>
      <View style={styles.side}>{right ? <NavButton {...right} /> : null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    minHeight: size.controlMd + space.space3,
    paddingHorizontal: space.gutter,
  },
  side: {
    width: size.controlMd,
  },
  title: {
    flex: 1,
  },
  action: {
    width: size.controlMd,
    height: size.controlMd,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    boxShadow: shadow.sm,
  },
  pressed: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
});
