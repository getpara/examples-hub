import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { space } from '@/ui/tokens';

type RampBodyProps = { fill?: boolean; children: ReactNode };

export function RampBody({ fill = false, children }: RampBodyProps) {
  return <View style={[styles.body, fill ? styles.fill : null]}>{children}</View>;
}

const styles = StyleSheet.create({
  body: {
    gap: space.space5,
  },
  fill: {
    flexGrow: 1,
  },
});
