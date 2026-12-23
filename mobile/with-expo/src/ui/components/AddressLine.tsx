import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import { setStringAsync } from 'expo-clipboard';
import { shortAddress } from '@/lib/format';
import { Icon } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space } from '@/ui/tokens';

const COPIED_MS = 1500;

type AddressLineProps = { address: string; testID?: string };

export function AddressLine({ address, testID }: AddressLineProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await setStringAsync(address);
    setCopied(true);
    AccessibilityInfo.announceForAccessibility('Address copied');
  };

  const label = copied ? 'Address copied' : 'Copy address';

  return (
    <View style={styles.line}>
      <Text role="code" numberOfLines={1}>
        {shortAddress(address)}
      </Text>
      <Pressable
        onPress={copy}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [styles.copy, pressed ? styles.pressed : null]}>
        <Icon
          name={copied ? 'check' : 'copy'}
          size={size.iconSm}
          color={copied ? 'success' : 'muted'}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: space.space1,
  },
  copy: {
    width: size.controlMd,
    height: size.controlMd,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
  },
  pressed: {
    backgroundColor: colors.pressedOnLight,
  },
});
