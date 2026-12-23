import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { RowLayout } from '@/ui/primitives/RowLayout';
import { colors, radius, space, stroke, type TypeRole } from '@/ui/tokens';

type SummaryRow = { label: string; value: ReactNode; role?: TypeRole; stacked?: boolean };

type SummaryListProps = { accessibilityLabel: string; rows: SummaryRow[] };

export function SummaryList({ accessibilityLabel, rows }: SummaryListProps) {
  return (
    <View style={styles.list} accessibilityRole="summary" accessibilityLabel={accessibilityLabel}>
      {rows.map((row, index) => (
        <View key={row.label} style={index > 0 ? styles.divided : null}>
          <RowLayout
            label={row.label}
            value={row.value}
            valueRole={row.role}
            stacked={row.stacked}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: space.space1,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  divided: {
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
  },
});
