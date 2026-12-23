import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { size, space, type TypeRole } from '@/ui/tokens';

type RowLayoutProps = {
  label: string;
  value: ReactNode;
  stacked?: boolean;
  valueRole?: TypeRole;
};

export function RowLayout({ label, value, stacked = false, valueRole = 'body' }: RowLayoutProps) {
  return (
    <View style={[styles.row, stacked ? styles.stacked : null]}>
      <Text role="caption" color="muted">
        {label}
      </Text>
      <View style={stacked ? null : styles.value}>
        {typeof value === 'string' ? (
          <Text role={valueRole} align={stacked ? 'left' : 'right'} selectable>
            {value}
          </Text>
        ) : (
          value
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space4,
    minHeight: size.controlMd,
    paddingVertical: space.space3,
  },
  stacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: space.space2,
  },
  value: {
    flex: 1,
    alignItems: 'flex-end',
  },
});
