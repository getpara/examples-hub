import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';

type GroupHeadingProps = { label: string; inset?: boolean };

export function GroupHeading({ label, inset = false }: GroupHeadingProps) {
  return (
    <View style={[styles.heading, inset ? styles.inset : null]}>
      <View style={styles.label}>
        <Text role="label" color="muted" accessibilityRole="header">
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
    paddingBottom: space.space2,
  },
  inset: {
    paddingHorizontal: space.gutter,
  },
  label: {
    flex: 1,
  },
});
