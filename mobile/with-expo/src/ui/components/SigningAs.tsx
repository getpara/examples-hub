import { StyleSheet, View } from 'react-native';
import type { WalletChain } from '@/lib/chains';
import { AddressLine } from '@/ui/components/AddressLine';
import { ChainTile } from '@/ui/components/ChainTile';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

type SigningAsProps = { chain: WalletChain; address: string; label?: string };

export function SigningAs({ chain, address, label = 'Signing as' }: SigningAsProps) {
  return (
    <View style={styles.row}>
      <ChainTile chain={chain} />
      <View style={styles.label}>
        <Text role="caption" color="muted" numberOfLines={1}>
          {label}
        </Text>
      </View>
      <AddressLine address={address} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space3,
    paddingVertical: space.space2,
    paddingLeft: space.space3,
    paddingRight: space.space2,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  label: {
    flex: 1,
  },
});
