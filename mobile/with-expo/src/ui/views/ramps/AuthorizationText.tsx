import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

type AuthorizationTextProps = {
  text?: string;
  children?: ReactNode;
  testID?: string;
};

export function AuthorizationText({ text, children, testID }: AuthorizationTextProps) {
  return (
    <View style={styles.box} testID={testID}>
      {text ? (
        <Text role="caption" color="muted" selectable>
          {text}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface2,
  },
});
