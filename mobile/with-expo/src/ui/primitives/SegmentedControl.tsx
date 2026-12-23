import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, shadow, size, space, stroke } from '@/ui/tokens';

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
  testID?: string;
};

type SegmentedControlProps<T extends string> = {
  accessibilityLabel: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

export function SegmentedControl<T extends string>({
  accessibilityLabel,
  options,
  value,
  onChange,
  disabled = false,
}: SegmentedControlProps<T>) {
  return (
    <View
      collapsable={false}
      style={[styles.track, disabled ? styles.disabled : null]}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}>
      {options.map((option) => {
        const selected = option.value === value;
        const color = selected ? 'foreground' : 'muted';
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            disabled={disabled}
            testID={option.testID}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected, checked: selected, disabled }}
            style={({ pressed }) => [
              styles.option,
              selected ? styles.selected : null,
              pressed && !selected ? styles.pressed : null,
            ]}>
            {option.icon ? <Icon name={option.icon} size={size.iconSm} color={color} /> : null}
            <Text role={selected ? 'labelSemiBold' : 'label'} color={color} numberOfLines={1}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    gap: space.space1,
    padding: space.space1,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  disabled: {
    opacity: 0.5,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.space2,
    minHeight: size.controlMd,
    paddingHorizontal: space.space3,
    borderRadius: radius.sm,
  },
  selected: {
    backgroundColor: colors.background,
    boxShadow: shadow.sm,
  },
  pressed: {
    backgroundColor: colors.hoverOnLight,
  },
});
