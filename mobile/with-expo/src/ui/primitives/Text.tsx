import type { ReactNode } from 'react';
import { StyleSheet, Text as NativeText, type AccessibilityRole } from 'react-native';
import { colors, typography, type ColorName, type TypeRole } from '@/ui/tokens';

type TextProps = {
  role?: TypeRole;
  color?: ColorName;
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
  ellipsizeMode?: 'head' | 'middle' | 'tail';
  selectable?: boolean;
  testID?: string;
  accessibilityRole?: AccessibilityRole;
  children: ReactNode;
};

export function Text({
  role = 'body',
  color = 'foreground',
  align = 'left',
  numberOfLines,
  ellipsizeMode,
  selectable,
  testID,
  accessibilityRole,
  children,
}: TextProps) {
  return (
    <NativeText
      style={[typography[role], styles[align], { color: colors[color] }]}
      numberOfLines={numberOfLines}
      ellipsizeMode={ellipsizeMode}
      selectable={selectable}
      testID={testID}
      accessibilityRole={accessibilityRole}>
      {children}
    </NativeText>
  );
}

const styles = StyleSheet.create({
  left: { textAlign: 'left' },
  center: { textAlign: 'center' },
  right: { textAlign: 'right' },
});
