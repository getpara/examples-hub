import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, pressScale, radius, size, space, stroke } from '@/ui/tokens';

type ProviderId = 'google' | 'apple' | 'discord';

type ProviderGridProps = {
  providers: { id: ProviderId; label: string }[];
  onSelect: (id: ProviderId) => void;
  onMore?: () => void;
  disabled?: boolean;
};

const PROVIDER_MARKS: Record<ProviderId, IconName> = {
  google: 'google',
  apple: 'apple',
  discord: 'discord',
};

function Cell({
  icon,
  label,
  onPress,
  disabled,
  testID,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled: boolean;
  testID: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.cell,
        disabled ? styles.disabled : null,
        pressed && !disabled ? [styles.pressed, { transform: [{ scale: pressScale }] }] : null,
      ]}>
      <Icon name={icon} size={size.iconMd} />
      <Text role="label" numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function ProviderGrid({ providers, onSelect, onMore, disabled = false }: ProviderGridProps) {
  return (
    <View style={styles.grid} accessibilityLabel="Other ways to sign in">
      {providers.map((provider) => (
        <Cell
          key={provider.id}
          icon={PROVIDER_MARKS[provider.id]}
          label={provider.label}
          onPress={() => onSelect(provider.id)}
          disabled={disabled}
          testID={`oauth-${provider.id}`}
        />
      ))}
      {onMore ? (
        <Cell
          icon="dots-three"
          label="More options"
          onPress={onMore}
          disabled={disabled}
          testID="oauth-more"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.space2,
  },
  cell: {
    flexGrow: 1,
    flexBasis: '44%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    minHeight: size.controlLg,
    paddingHorizontal: space.controlX,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    backgroundColor: colors.surface,
  },
});
