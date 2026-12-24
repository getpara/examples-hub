import { useCallback, useEffect, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { useKeyboardVisible } from '@/ui/primitives/useKeyboardVisible';
import { colors, motion, radius, shadow, size, space, stroke } from '@/ui/tokens';

const RISE_DISTANCE = space.space6;

type BottomSheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  busy?: boolean;
  testID: string;
  children: ReactNode;
};

export function BottomSheet({
  visible,
  title,
  onClose,
  busy = false,
  testID,
  children,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);

  const reveal = useCallback(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = withTiming(1, {
      duration: motion.sheet.duration,
      easing: motion.sheet.easing,
    });
  }, [reduceMotion, progress]);

  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    if (!visible) {
      progress.value = 0;
      return;
    }
    reveal();
  }, [visible, reduceMotion, progress, reveal]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * RISE_DISTANCE }],
  }));

  const close = () => {
    if (!busy) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onShow={reveal}
      onRequestClose={close}>
      <KeyboardAvoidingView
        style={[styles.frame, { paddingTop: insets.top + space.space2 }]}
        behavior="padding"
        enabled={Platform.OS === 'ios' || isKeyboardVisible}>
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.scrim, reduceMotion ? null : scrimStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close"
          />
        </Animated.View>
        <Animated.View
          style={[styles.sheet, { paddingBottom: insets.bottom }, reduceMotion ? null : sheetStyle]}
          testID={testID}
          accessibilityViewIsModal>
          <View style={[styles.handle, busy ? styles.handleBusy : null]} />
          <View style={styles.header}>
            <View style={styles.title}>
              <Text role="heading" accessibilityRole="header" numberOfLines={1}>
                {title}
              </Text>
            </View>
            <Pressable
              onPress={close}
              disabled={busy}
              testID="close-sheet-button"
              accessibilityRole="button"
              accessibilityLabel="Close"
              accessibilityState={{ disabled: busy }}
              style={({ pressed }) => [
                styles.close,
                busy ? styles.closeHidden : null,
                pressed && !busy ? styles.pressed : null,
              ]}>
              <Icon name="x" size={size.iconMd} color="muted" />
            </Pressable>
          </View>
          <View style={styles.body}>{children}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    backgroundColor: colors.scrim,
  },
  sheet: {
    flexShrink: 1,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: stroke.width,
    borderTopColor: colors.border,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    boxShadow: shadow.lg,
  },
  handle: {
    width: space.space10,
    height: space.space1,
    marginTop: space.space2,
    alignSelf: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.borderStrong,
  },
  handleBusy: {
    opacity: 0.4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space4,
    paddingHorizontal: space.gutter,
    borderBottomWidth: stroke.width,
    borderBottomColor: colors.border,
  },
  title: {
    flex: 1,
  },
  close: {
    width: size.controlMd,
    height: size.controlMd,
    marginRight: -space.space2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  closeHidden: {
    opacity: 0,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
  body: {
    flexShrink: 1,
    gap: space.space4,
    paddingVertical: space.space5,
    paddingHorizontal: space.gutter,
  },
});
