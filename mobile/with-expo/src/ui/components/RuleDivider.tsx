import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { colors, space, stroke } from '@/ui/tokens';

type RuleDividerProps = { label: string };

export function RuleDivider({ label }: RuleDividerProps) {
  return (
    <View style={styles.divider}>
      <View style={styles.rule} />
      <Text role="caption" color="muted">
        {label}
      </Text>
      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create({
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
  },
  rule: {
    flex: 1,
    height: stroke.width,
    backgroundColor: colors.border,
  },
});
