import { StyleSheet, View } from 'react-native';
import { GroupHeading } from '@/ui/components/GroupHeading';
import { PressableRow, rowGroup } from '@/ui/primitives/PressableRow';
import { space } from '@/ui/tokens';
import type { RampRouteRow } from '@/ui/views/ramps/types';

type ProviderGroupProps = { heading: string; rows: RampRouteRow[] };

export function ProviderGroup({ heading, rows }: ProviderGroupProps) {
  if (rows.length === 0) {
    return null;
  }
  return (
    <View style={styles.group}>
      <GroupHeading label={heading} />
      {rows.map((row, index) => (
        <PressableRow
          key={row.id}
          title={row.title}
          subtitle={row.subtitle}
          trailingIcon="caret-right"
          group={rowGroup(index, rows.length)}
          compact
          plain
          onPress={row.onPress}
          testID={row.testID}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    paddingHorizontal: space.gutter,
  },
});
