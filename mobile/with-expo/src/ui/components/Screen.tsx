import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavBar, type NavBarProps } from '@/ui/primitives/NavBar';
import { useHardwareBack } from '@/ui/primitives/useHardwareBack';
import { useKeyboardVisible } from '@/ui/primitives/useKeyboardVisible';
import { colors, space } from '@/ui/tokens';

export type ScreenBody = {
  gap?: number;
  paddingTop?: number;
  paddingBottom?: number;
};

type ScreenProps = {
  testID: string;
  nav?: NavBarProps;
  scroll?: boolean;
  flush?: boolean;
  edgeToEdge?: boolean;
  body?: ScreenBody;
  dock?: ReactNode;
  onHardwareBack?: () => void;
  children?: ReactNode;
};

export function Screen({
  testID,
  nav,
  scroll = false,
  flush = false,
  edgeToEdge = false,
  body,
  dock,
  onHardwareBack,
  children,
}: ScreenProps) {
  useHardwareBack(onHardwareBack);
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();
  const dockInset = { paddingBottom: space.space2 + insets.bottom };
  const bodyStyle = edgeToEdge ? null : [styles.body, flush ? styles.flush : null, body ?? null];

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]} testID={testID}>
      {nav ? <NavBar {...nav} /> : null}
      <KeyboardAvoidingView
        style={styles.fill}
        behavior="padding"
        enabled={Platform.OS === 'ios' || isKeyboardVisible}>
        {scroll ? (
          <ScrollView
            style={styles.fill}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled">
            <View style={[bodyStyle, styles.scrollContent]}>{children}</View>
          </ScrollView>
        ) : (
          <View style={[bodyStyle, styles.fill]}>{children}</View>
        )}
        {dock ? <View style={dockInset}>{dock}</View> : null}
      </KeyboardAvoidingView>
      {dock ? null : <View style={{ height: insets.bottom }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fill: {
    flex: 1,
  },
  body: {
    gap: space.section,
    paddingTop: space.space4,
    paddingHorizontal: space.gutter,
    paddingBottom: space.space6,
  },
  flush: {
    paddingHorizontal: 0,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
