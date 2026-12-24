import { StyleSheet, View } from 'react-native';
import { Icon, type IconName } from '@/ui/icons/Icon';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, size, space, stroke, type ColorName } from '@/ui/tokens';

type AlertTone = 'info' | 'success' | 'warning' | 'destructive';

type InlineAlertProps = {
  tone: AlertTone;
  title: string;
  message?: string;
  testID?: string;
};

const TONES: Record<AlertTone, { color: ColorName; border: ColorName; icon: IconName }> = {
  info: { color: 'foreground', border: 'border', icon: 'info' },
  success: { color: 'success', border: 'success', icon: 'check' },
  warning: { color: 'warning', border: 'warning', icon: 'warning' },
  destructive: { color: 'destructive', border: 'destructive', icon: 'warning' },
};

export function InlineAlert({ tone, title, message, testID }: InlineAlertProps) {
  const { color, border, icon } = TONES[tone];
  return (
    <View
      style={[styles.alert, { borderColor: colors[border] }]}
      testID={testID}
      accessible
      accessibilityRole={tone === 'destructive' ? 'alert' : 'summary'}
      accessibilityLabel={message ? `${title}. ${message}` : title}>
      <View style={styles.icon}>
        <Icon name={icon} size={size.iconMd} color={color} />
      </View>
      <View style={styles.body}>
        <Text role="bodyMedium">{title}</Text>
        {message ? (
          <Text role="caption" color="muted" selectable>
            {message}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  alert: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.space3,
    padding: space.space4,
    borderWidth: stroke.width,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  icon: {
    marginTop: 2,
  },
  body: {
    flex: 1,
    gap: space.space1,
  },
});
