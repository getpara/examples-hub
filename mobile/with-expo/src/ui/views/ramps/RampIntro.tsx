import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';

type RampIntroProps = { title: string; lede: string; kicker?: ReactNode };

export function RampIntro({ title, lede, kicker }: RampIntroProps) {
  return (
    <View style={styles.intro}>
      {kicker}
      <Text role="title" accessibilityRole="header">
        {title}
      </Text>
      <Text role="body" color="muted">
        {lede}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: {
    gap: space.space3,
  },
});
