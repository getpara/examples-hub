import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke } from '@/ui/tokens';

type DisclosureProps = {
  title: string;
  preview?: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

export function Disclosure({ title, preview, defaultOpen = false, children }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View style={styles.disclosure}>
      <Pressable
        onPress={() => setOpen((current) => !current)}
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.header, pressed ? styles.pressed : null]}>
        <Text role="label" color="muted">
          {title}
        </Text>
        <View style={styles.preview}>
          {!open && preview ? (
            <Text role="code" align="right" numberOfLines={1}>
              {preview}
            </Text>
          ) : null}
        </View>
        <View style={open ? styles.caretOpen : null}>
          <Icon name="caret-down" size={size.iconSm} color="muted" />
        </View>
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  disclosure: {
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    minHeight: size.controlMd,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
  },
  preview: {
    flex: 1,
  },
  caretOpen: {
    transform: [{ rotate: '180deg' }],
  },
  body: {
    gap: space.space3,
    paddingHorizontal: space.space4,
    paddingBottom: space.space4,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
});
