import { StyleSheet, View } from 'react-native';
import { LoadingMark } from '@/ui/primitives/LoadingMark';
import { Text } from '@/ui/primitives/Text';
import { size, space } from '@/ui/tokens';

type StatusLineProps = { label: string; testID?: string };

export function StatusLine({ label, testID }: StatusLineProps) {
  return (
    <View style={styles.status} testID={testID}>
      <LoadingMark accessibilityLabel={label} />
      <Text role="caption" color="muted">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    minHeight: size.controlMd,
  },
});
