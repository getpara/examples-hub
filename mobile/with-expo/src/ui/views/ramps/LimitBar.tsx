import { StyleSheet, View } from 'react-native';
import { Button } from '@/ui/primitives/Button';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

type LimitBarProps = {
  text: string;
  canRaise: boolean;
  isRaising: boolean;
  onRaise: () => void;
};

export function LimitBar({ text, canRaise, isRaising, onRaise }: LimitBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.text}>
        <Text role="caption" color="muted">
          {text}
        </Text>
      </View>
      {canRaise ? (
        <Button
          label="Raise limit"
          variant="link"
          size="sm"
          loading={isRaising}
          loadingLabel="Opening"
          onPress={onRaise}
          testID="raise-limit-button"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space3,
    paddingHorizontal: space.space4,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface2,
  },
  text: {
    flex: 1,
  },
});
