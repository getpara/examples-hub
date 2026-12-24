import type { ComponentType } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AppleMark } from '@/ui/icons/glyphs/AppleMark';
import { CosmosMark } from '@/ui/icons/glyphs/CosmosMark';
import { DiscordMark } from '@/ui/icons/glyphs/DiscordMark';
import { EthereumMark } from '@/ui/icons/glyphs/EthereumMark';
import { FacebookMark } from '@/ui/icons/glyphs/FacebookMark';
import { GoogleMark } from '@/ui/icons/glyphs/GoogleMark';
import {
  INTERFACE_GLYPH_PATHS,
  INTERFACE_GLYPH_VIEW_BOX,
  type InterfaceGlyphName,
} from '@/ui/icons/glyphs/interfaceGlyphPaths';
import { ParaCheck } from '@/ui/icons/glyphs/ParaCheck';
import { ParaLock } from '@/ui/icons/glyphs/ParaLock';
import { ParaLogo } from '@/ui/icons/glyphs/ParaLogo';
import { ParaMark } from '@/ui/icons/glyphs/ParaMark';
import { ParaPasskey } from '@/ui/icons/glyphs/ParaPasskey';
import { PixelDot } from '@/ui/icons/glyphs/PixelDot';
import { SolanaMark } from '@/ui/icons/glyphs/SolanaMark';
import { StellarMark } from '@/ui/icons/glyphs/StellarMark';
import { SuiMark } from '@/ui/icons/glyphs/SuiMark';
import { XMark } from '@/ui/icons/glyphs/XMark';
import { colors, size as sizes, type ColorName } from '@/ui/tokens';

type GlyphComponent = ComponentType<{ size: number; color: string }>;

const MARK_GLYPHS = {
  'para-mark': ParaMark,
  'para-passkey': ParaPasskey,
  'para-lock': ParaLock,
  'para-check': ParaCheck,
  'pixel-dot': PixelDot,
  ethereum: EthereumMark,
  solana: SolanaMark,
  cosmos: CosmosMark,
  stellar: StellarMark,
  sui: SuiMark,
  google: GoogleMark,
  apple: AppleMark,
  discord: DiscordMark,
  'x-logo': XMark,
  facebook: FacebookMark,
} satisfies Record<string, GlyphComponent>;

type MarkGlyphName = keyof typeof MARK_GLYPHS;

export type IconName = InterfaceGlyphName | MarkGlyphName | 'para-logo';

const LOGO_ASPECT = 98 / 25;

type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorName;
  accessibilityLabel?: string;
};

function isMarkGlyph(name: IconName): name is MarkGlyphName {
  return name in MARK_GLYPHS;
}

function Glyph({ name, size, color }: { name: IconName; size: number; color: string }) {
  if (name === 'para-logo') {
    return (
      <ParaLogo width={size * LOGO_ASPECT} height={size} color={color} markColor={colors.accent} />
    );
  }
  if (isMarkGlyph(name)) {
    const Mark = MARK_GLYPHS[name];
    return <Mark size={size} color={color} />;
  }
  return (
    <Svg width={size} height={size} viewBox={INTERFACE_GLYPH_VIEW_BOX}>
      <Path d={INTERFACE_GLYPH_PATHS[name]} fill={color} />
    </Svg>
  );
}

export function Icon({
  name,
  size = sizes.iconMd,
  color = 'foreground',
  accessibilityLabel,
}: IconProps) {
  if (accessibilityLabel) {
    return (
      <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
        <Glyph name={name} size={size} color={colors[color]} />
      </View>
    );
  }
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants">
      <Glyph name={name} size={size} color={colors[color]} />
    </View>
  );
}
