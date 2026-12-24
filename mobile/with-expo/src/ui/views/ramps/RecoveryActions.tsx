import { StyleSheet, View } from 'react-native';
import { Button } from '@/ui/primitives/Button';
import { space } from '@/ui/tokens';

type RecoveryActionsProps = {
  primaryLabel?: string;
  primaryTestID?: string;
  onPrimary?: () => void;
  linkLabel: string;
  onLink: () => void;
};

export function RecoveryActions({
  primaryLabel,
  primaryTestID,
  onPrimary,
  linkLabel,
  onLink,
}: RecoveryActionsProps) {
  return (
    <View style={styles.actions}>
      {primaryLabel && onPrimary ? (
        <Button
          label={primaryLabel}
          variant="primary"
          size="lg"
          icon="arrows-clockwise"
          onPress={onPrimary}
          testID={primaryTestID}
        />
      ) : null}
      <Button label={linkLabel} variant="link" onPress={onLink} />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 'auto',
    gap: space.space3,
  },
});
