import { StyleSheet, View } from 'react-native';
import { InlineAlert } from '@/ui/primitives/InlineAlert';
import { space } from '@/ui/tokens';

export function NoRoutesNotice() {
  return (
    <View style={styles.inset}>
      <InlineAlert
        tone="info"
        title="No providers for this asset"
        message="The catalog lists no provider for this asset, network, and amount. Change the asset or the amount."
      />
    </View>
  );
}

const styles = StyleSheet.create({
  inset: {
    paddingHorizontal: space.gutter,
  },
});
