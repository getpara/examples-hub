import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';

type DockProps = { note?: string; children: ReactNode };

export function Dock({ note, children }: DockProps) {
  return (
    <View style={styles.dock}>
      {children}
      {note ? (
        <Text role="caption" color="muted" align="center">
          {note}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    gap: space.space2,
    paddingTop: space.space4,
    paddingHorizontal: space.gutter,
  },
});
