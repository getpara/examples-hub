import { useEffect, useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import { setStringAsync } from 'expo-clipboard';
import { Button } from '@/ui/primitives/Button';
import { Text } from '@/ui/primitives/Text';
import { colors, radius, space, stroke } from '@/ui/tokens';

const COPIED_MS = 1500;

type CodeBlockProps = {
  title?: string;
  value: string;
  copyLabel?: string;
  variant?: 'well' | 'panel';
  testID?: string;
};

export function CodeBlock({ title, value, copyLabel, variant = 'well', testID }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await setStringAsync(value);
    setCopied(true);
    AccessibilityInfo.announceForAccessibility('Copied');
  };

  const copyButton = copyLabel ? (
    <Button
      label={copied ? 'Copied' : copyLabel}
      onPress={copy}
      variant="ghost"
      size={variant === 'panel' ? 'md' : 'sm'}
      icon={copied ? 'check' : 'copy'}
    />
  ) : null;

  if (variant === 'panel') {
    return (
      <View style={styles.panel}>
        <View style={styles.panelHead}>
          <Text role="caption" color="muted">
            {title}
          </Text>
          {copyButton}
        </View>
        <View style={styles.panelBody} testID={testID}>
          <Text role="code" selectable>
            {value}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      {title || copyLabel ? (
        <View style={styles.header}>
          <View style={styles.title}>
            {title ? (
              <Text role="label" color="muted">
                {title}
              </Text>
            ) : null}
          </View>
          {copyButton}
        </View>
      ) : null}
      <ScrollView style={styles.block} nestedScrollEnabled testID={testID}>
        <Text role="code" selectable>
          {value}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: space.space2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.space2,
  },
  title: {
    flex: 1,
  },
  panel: {
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  panelHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: space.space1,
    paddingRight: space.space1,
    paddingLeft: space.space4,
    borderBottomWidth: stroke.width,
    borderBottomColor: colors.border,
  },
  panelBody: {
    padding: space.space4,
  },
  block: {
    maxHeight: 120,
    padding: space.space3,
    borderWidth: stroke.width,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
});
