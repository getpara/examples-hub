import { StyleSheet, View } from 'react-native';
import type { WalletChain } from '@/lib/chains';
import { CHAIN_MARKS } from '@/ui/icons/chainMarks';
import { Icon } from '@/ui/icons/Icon';
import { colors, radius, size } from '@/ui/tokens';

type ChainTileProps = { chain: WalletChain };

export function ChainTile({ chain }: ChainTileProps) {
  return (
    <View style={styles.tile}>
      <Icon name={CHAIN_MARKS[chain]} size={size.iconSm} color="onPrimary" />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: size.mark,
    height: size.mark,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
});
