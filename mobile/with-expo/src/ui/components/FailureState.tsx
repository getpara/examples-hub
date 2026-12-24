import type { ReactNode } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import {
  ILLUSTRATION_ASPECT_RATIO,
  illustrations,
  type IllustrationName,
} from '@/ui/illustrations';
import { Badge } from '@/ui/primitives/Badge';
import { Text } from '@/ui/primitives/Text';
import { space } from '@/ui/tokens';

export type FailureVariant = 'transaction' | 'portal' | 'payment' | 'security';

type FailureStateProps = {
  variant: FailureVariant;
  tone?: 'destructive' | 'warning';
  size?: 'default' | 'compact';
  status: string;
  title: string;
  message?: string;
  detail?: ReactNode;
  testID?: string;
};

const VARIANT_ART: Record<FailureVariant, IllustrationName> = {
  transaction: 'txFailed',
  portal: 'portalError',
  payment: 'paymentFailed',
  security: 'authFailed',
};

const ART_WIDTH = {
  default: 210,
  compact: 136,
} as const;

export function FailureState({
  variant,
  tone = 'destructive',
  size = 'default',
  status,
  title,
  message,
  detail,
  testID,
}: FailureStateProps) {
  const isCompact = size === 'compact';
  const artWidth = ART_WIDTH[size];

  return (
    <View
      style={[styles.container, isCompact ? styles.compact : styles.regular]}
      testID={testID}
      accessibilityRole="alert">
      <Image
        source={illustrations[VARIANT_ART[variant]]}
        style={{ width: artWidth, height: artWidth / ILLUSTRATION_ASPECT_RATIO }}
        resizeMode="contain"
        accessible={false}
      />
      <Badge label={status} variant={tone} />
      <View style={styles.copy}>
        <Text role={isCompact ? 'heading' : 'title'} align="center" accessibilityRole="header">
          {title}
        </Text>
        {message ? (
          <Text role={isCompact ? 'caption' : 'body'} color="muted" align="center">
            {message}
          </Text>
        ) : null}
      </View>
      {detail ? <View style={styles.detail}>{detail}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regular: {
    gap: space.space3,
    paddingVertical: space.space5,
  },
  compact: {
    gap: space.space2,
    paddingTop: space.space2,
    paddingBottom: space.space3,
  },
  copy: {
    alignItems: 'center',
    gap: space.space2,
    maxWidth: 310,
  },
  detail: {
    width: '100%',
    marginTop: space.space2,
  },
});
